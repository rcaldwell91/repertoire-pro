"""Jobs: who is running what, the limits, and throwing everything away.

Kept in a small key-value store (a modal.Dict in service; a plain dict in
tests). No audio is ever in it: only the job's owner (their user id), when
it started, how far it has got, and which files it has made.

  job:<id>     the job's record
  user:<uid>   the one job this person has running (one at a time)
  slot:<n>     the simultaneous-jobs cap: a job holds one slot while running
  cancel:<id>  set when the person cancels
  got:<id>:<name>  set (once, atomically) when a result is handed over
  day:<date>:<uid> how many songs this person has started that day (UTC)
  day:<date>       how many songs everyone has started that day
  month:<m>:<uid>  how many songs this person has started that month
  song:<uid>:<fp>  a song this person has already been counted for (Build 13): <fp> is a
                   fingerprint of the file's bytes (part of its SHA-256), never the audio;
                   the value is {m: the month it was counted, kept: whether its whole voice and
                   music reached the phone}. Until they have, splitting the same file again (a
                   split that stopped and is started over) uses no new song

The audio itself is in Files (a modal.Volume in service), under the job id:
  in            the upload, deleted as soon as the worker has read it
  voice, music  the results
  voice30, music30   the first 30 seconds, ready early
Each result is deleted as soon as it has been collected. Whatever is left is
deleted by the sweep once it is older than KEEP_S, and the sweep runs every
SWEEP_S, so nothing outlives KEEP_S + SWEEP_S, under an hour.
"""
from __future__ import annotations

import os
import secrets
import time
from typing import Iterable, Optional, Protocol

MAX_BYTES = 40_000_000          # 40 MB: a 15-minute mp3 at 320 kbps (36 MB) and its tags (Robert, 18 Dec)
MAX_SECONDS = 900               # 15 minutes (Robert, 18 Dec; was 10)
MAX_JOBS = 3                    # running at once, across everyone
KEEP_S = 45 * 60                # results are kept at most this long...
SWEEP_S = 10 * 60               # ...plus the sweep's interval: < 1 hour
STUCK_S = 30 * 60               # a job not finished by now has died (a 15-minute song: Build 20)
# Settings (3 Dec), read when the service starts; change them on Modal without
# touching the code. 0 means no limit. The daily one ships at 5 (Robert, 7 Dec).
DAILY_JOBS = int(os.environ.get('RP_DAILY_JOBS', '5') or 0)    # songs per person per day: 5 (Robert, 7 Dec); the live number is the owner's, from Team (split_limit.py)
SPIKE_JOBS = int(os.environ.get('RP_SPIKE_JOBS', '0') or 0)    # songs per day, everyone, that counts as a spike

RESULTS = ('voice', 'music')
FIRST = ('voice30', 'music30')
NAMES = RESULTS + FIRST
ACTIVE = ('waiting', 'reading', 'separating', 'saving')


class Store(Protocol):
    def get(self, key: str, default=None): ...
    def put(self, key: str, value, skip_if_exists: bool = False) -> bool: ...
    def pop(self, key: str, default=None): ...
    def keys(self) -> Iterable[str]: ...


class Files(Protocol):
    def put(self, job: str, name: str, data: bytes) -> None: ...
    def get(self, job: str, name: str) -> Optional[bytes]: ...
    def remove(self, job: str, name: str) -> None: ...
    def remove_job(self, job: str) -> None: ...
    def names(self, job: str) -> list[str]: ...
    def jobs(self) -> list[tuple[str, float]]: ...      # (job id, newest file time)


def new_id() -> str:
    return secrets.token_urlsafe(16)


def record(store: Store, job: str) -> Optional[dict]:
    return store.get('job:' + job)


def save(store: Store, job: str, rec: dict) -> None:
    store.put('job:' + job, rec)


def update(store: Store, job: str, **change) -> dict:
    rec = dict(record(store, job) or {})
    rec.update(change)
    save(store, job, rec)
    return rec


def active(rec: Optional[dict], now: float) -> bool:
    return bool(rec) and rec.get('stage') in ACTIVE and now - rec.get('created', 0) < STUCK_S


def today(now: float) -> str:
    return time.strftime('%Y-%m-%d', time.gmtime(now))


def month_of(now: float) -> str:
    return time.strftime('%Y-%m', time.gmtime(now))


def used_month(store: Store, user: str, now: float) -> int:
    return int(store.get(f'month:{month_of(now)}:{user}', 0) or 0)


def used_today(store: Store, user: str, now: float) -> int:
    return int(store.get(f'day:{today(now)}:{user}', 0) or 0)


def total_today(store: Store, now: float) -> int:
    return int(store.get(f'day:{today(now)}', 0) or 0)


def counted(store: Store, user: str, now: float, fp: Optional[str] = None, again: bool = False) -> None:
    """A job has started: add it to the person's count and everyone's.
    Safe without a lock for the person's own count: they hold their one turn.
    again: the same file this person was already counted for (Build 13): it adds
    to everyone's count for the day (the spike alert), not to theirs."""
    d = today(now)
    store.put(f'day:{d}', total_today(store, now) + 1)
    if again:
        return
    store.put(f'day:{d}:{user}', used_today(store, user, now) + 1)
    store.put(f'month:{month_of(now)}:{user}', used_month(store, user, now) + 1)
    if fp:
        store.put(f'song:{user}:{fp}', {'m': month_of(now), 'kept': False})


def _recent(v, now: float) -> bool:
    return isinstance(v, dict) and isinstance(v.get('m'), str) and v['m'] >= month_of(now - 31 * 86400)


def split_before(store: Store, user: str, fp: str, now: float) -> bool:
    """Whether this person was already counted, this month or last, for this very file and
    its whole voice and music never reached their phone (Build 13): a split that stopped is
    started over without using a new song. Once a split has reached the phone, the same file
    again is a new song."""
    v = store.get(f'song:{user}:{fp}')
    return _recent(v, now) and not v.get('kept')


def claim(store: Store, user: str, job: str, now: float, daily: Optional[int] = None, monthly: Optional[int] = None) -> Optional[str]:
    """Take this person's one turn and one of the shared slots for a new job.
    None if taken; otherwise why not: 'yours' (they already have one
    running), 'today' (they have used today's songs), 'month' (they have used
    this month's: the free plan, Big build 10 Part 4) or 'full' (every slot
    is busy). daily: songs per person per day (default DAILY_JOBS; 0 = no limit).
    monthly: songs per person per month (None or 0 = no limit)."""
    limit = DAILY_JOBS if daily is None else daily
    key = 'user:' + user
    if not store.put(key, job, skip_if_exists=True):
        held = store.get(key)
        if held and active(record(store, held), now):
            return 'yours'
        store.pop(key)                                   # left by a job that has ended
        if not store.put(key, job, skip_if_exists=True):
            return 'yours'
    if limit > 0 and used_today(store, user, now) >= limit:
        store.pop(key)
        return 'today'
    if monthly and monthly > 0 and used_month(store, user, now) >= monthly:
        store.pop(key)
        return 'month'
    for n in range(MAX_JOBS):
        s = f'slot:{n}'
        if store.put(s, job, skip_if_exists=True):
            return None
        held = store.get(s)
        if not (held and active(record(store, held), now)):
            store.pop(s)
            if store.put(s, job, skip_if_exists=True):
                return None
    store.pop(key)
    return 'full'


def let_go(store: Store, user: Optional[str], job: str) -> None:
    """Give back the person's turn and the slot, if this job holds them."""
    if user and store.get('user:' + user) == job:
        store.pop('user:' + user)
    for n in range(MAX_JOBS):
        if store.get(f'slot:{n}') == job:
            store.pop(f'slot:{n}')


def finish(store: Store, files: Files, job: str, stage: str, **change) -> None:
    """The job has ended (done, failed or cancelled): free its turn and slot.
    A failed or cancelled job leaves nothing behind."""
    rec = update(store, job, stage=stage, ended=time.time(), **change)
    let_go(store, rec.get('user'), job)
    if stage != 'done':
        files.remove_job(job)


def claim_result(store: Store, job: str, name: str) -> bool:
    """A result can be handed over once: True for the first asker only."""
    return store.put(f'got:{job}:{name}', True, skip_if_exists=True)


def taken(store: Store, job: str) -> list[str]:
    return [n for n in NAMES if store.get(f'got:{job}:{n}')]


def collected(store: Store, files: Files, job: str, name: str) -> None:
    """A result has been handed over: delete it. Once both whole results
    are gone, delete everything else the job has too. (Each result has its
    own marker, so two collections at once cannot undo each other.)"""
    files.remove(job, name)
    rec = record(store, job) or {}
    if rec.get('stage') == 'done' and all(store.get(f'got:{job}:{r}') for r in RESULTS):
        files.remove_job(job)
        key = f"song:{rec.get('user')}:{rec.get('fp')}"
        if rec.get('fp') and isinstance(store.get(key), dict):
            store.put(key, {**store.get(key), 'kept': True})   # reached the phone: the same file again is a new song


def sweep(store: Store, files: Files, now: float, keep_s: Optional[float] = None) -> dict:
    """Run every SWEEP_S: delete anything older than KEEP_S (or keep_s, for
    the tests), and end jobs that died without ending themselves."""
    keep = KEEP_S if keep_s is None else keep_s
    gone = {'files': 0, 'records': 0, 'stuck': 0, 'locks': 0}
    for job, newest in files.jobs():
        rec = record(store, job)
        born = rec.get('created', newest) if rec else newest
        if now - born > keep or rec is None:
            files.remove_job(job)
            gone['files'] += 1
    for key in list(store.keys()):
        if key.startswith('job:'):
            job, rec = key[4:], store.get(key) or {}
            age = now - rec.get('created', 0)
            if rec.get('stage') in ACTIVE and age >= STUCK_S:
                finish(store, files, job, 'failed', error='took too long')
                gone['stuck'] += 1
            if age > keep:
                files.remove_job(job)
                store.pop(key)
                store.pop('cancel:' + job)
                for n in NAMES:
                    store.pop(f'got:{job}:{n}')
                gone['records'] += 1
        elif key.startswith(('user:', 'slot:')):
            held = store.get(key)
            if not (held and active(record(store, held), now)):
                store.pop(key)
                gone['locks'] += 1
        elif key.startswith('cancel:') and record(store, key[7:]) is None:
            store.pop(key)
        elif key.startswith('got:') and record(store, key.split(':')[1]) is None:
            store.pop(key)
        elif key.startswith('day:') and key.split(':')[1] < today(now - 2 * 86400):
            store.pop(key)                               # counts older than two days
        elif key.startswith('song:') and not _recent(store.get(key), now):
            store.pop(key)                               # a song counted before last month
    gone['today'] = total_today(store, now)
    if SPIKE_JOBS > 0 and gone['today'] >= SPIKE_JOBS:
        gone['spike'] = True
    return gone


def status(rec: dict, now: float, taken: list[str] = ()) -> dict:
    """What the app is told about a job: real progress, never a guess."""
    out = {
        'stage': rec.get('stage'),
        'progress': rec.get('progress', 0.0),
        'chunks_done': rec.get('chunks_done', 0),
        'chunks': rec.get('chunks'),
        'ready_s': rec.get('ready_s', 0.0),
        'seconds': rec.get('seconds'),
        'first30_ready': bool(rec.get('first30')),
        'ready': [n for n in rec.get('made', []) if n not in taken],
        'expires_in': max(0, int(rec.get('created', now) + KEEP_S - now)),
    }
    if rec.get('error'):
        out['error'] = rec['error']
    return out
