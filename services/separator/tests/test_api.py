"""The web endpoint, in-process, with the store and files in memory and a
real voice recording for the audio. test_live.py repeats the important ones
against the real service."""
import hashlib
import os
import subprocess
import time

import pytest
from fastapi.testclient import TestClient

import jobs as J
import sep_core as S
from api import make_api
from auth import Verifier
from conftest import ffmpeg
from test_auth import JWK, token


def clip(voice_path, tmp_path, seconds, name, extra=()):
    out = tmp_path / name
    subprocess.run([ffmpeg(), '-v', 'error', '-y', '-stream_loop', '-1', '-i', voice_path, '-t', str(seconds),
                    *extra, str(out)], check=True)
    return out.read_bytes()


@pytest.fixture(scope='module')
def songs(voice_path, tmp_path_factory):
    t = tmp_path_factory.mktemp('songs')
    return {
        'short': clip(voice_path, t, 20, 'short.mp3'),
        'other': clip(voice_path, t, 15, 'other.mp3'),
        # eleven minutes of real voice, small enough to pass the size limit
        'long': clip(voice_path, t, 960, 'long.mp3', ('-ac', '1', '-b:a', '32k')),
        # over 30 MB of real voice (uncompressed)
        'big': clip(voice_path, t, 240, 'big.wav', ('-ac', '2', '-ar', '44100')),
    }


@pytest.fixture
def world(store, files):
    spawned = []
    api = make_api(store, files, Verifier(fetch=lambda: {'keys': [JWK]}), spawned.append,
                   lambda b: S.seconds_of(b, ffmpeg()))
    return TestClient(api), spawned


def auth(user='user-1', **over):
    return {'Authorization': 'Bearer ' + token(sub=user, **over)}


def kept(store, files, job):
    """The phone collects both whole results (Build 13: then the same file again is a new song)."""
    for n in J.RESULTS:
        J.claim_result(store, job, n)
        J.collected(store, files, job, n)


def up(client, data, headers):
    return client.post('/jobs', content=data, headers={**headers, 'Content-Type': 'audio/mpeg'})


def test_refuses_no_token_a_bad_token_and_an_expired_token(world, songs, files):
    c, spawned = world
    assert up(c, songs['short'], {}).status_code == 401
    assert up(c, songs['short'], {'Authorization': 'Bearer nonsense'}).status_code == 401
    old = int(time.time()) - 7200
    assert up(c, songs['short'], auth(iat=old, exp=old + 3600)).status_code == 401
    assert spawned == [] and files.f == {}


def test_accepts_a_signed_in_user_and_hands_only_the_job_id_on(world, songs, store, files):
    c, spawned = world
    r = up(c, songs['short'], auth())
    assert r.status_code == 202, r.text
    job = r.json()['job']
    assert spawned == [job]
    assert files.get(job, 'in') == songs['short']
    rec = store['job:' + job]
    assert rec['user'] == 'user-1' and rec['stage'] == 'waiting' and 19.5 < rec['seconds'] < 20.5
    s = c.get(f'/jobs/{job}', headers=auth()).json()
    assert s['stage'] == 'waiting' and s['progress'] == 0 and s['first30_ready'] is False


def test_fifteen_minutes_fit(world, songs):
    # Robert, 18 Dec: songs up to 15 minutes; a 15-minute mp3 at 320 kbps, with room for its tags, is under the size cap
    assert J.MAX_SECONDS == 900
    assert 900 * 320_000 // 8 + 2_000_000 <= J.MAX_BYTES
    assert J.STUCK_S > 15 * 60 and J.KEEP_S > J.STUCK_S


def test_refuses_files_over_the_limits(world, songs):
    c, spawned = world
    assert len(songs['big']) > J.MAX_BYTES
    r = up(c, songs['big'], auth())
    assert (r.status_code, r.json()['error']) == (413, 'too big')
    # and without saying its size up front (sent in pieces)
    def pieces(b=songs['big']):
        for i in range(0, len(b), 1 << 20):
            yield b[i:i + 1 << 20]
    r = c.post('/jobs', content=pieces(), headers={**auth(), 'Content-Type': 'audio/wav'})
    assert (r.status_code, r.json()['error']) == (413, 'too big')
    assert len(songs['long']) < J.MAX_BYTES
    r = up(c, songs['long'], auth())
    assert (r.status_code, r.json()['error']) == (413, 'too long')
    r = up(c, b'this is not a song' * 100, auth())
    assert r.status_code == 415
    assert spawned == []


def test_one_job_per_person_and_a_cap_on_everyone(world, songs, store, files):
    c, spawned = world
    first = up(c, songs['short'], auth('a')).json()['job']
    r = up(c, songs['short'], auth('a'))
    assert (r.status_code, r.json()['error']) == (429, 'one at a time')
    assert up(c, songs['short'], auth('b')).status_code == 202
    assert up(c, songs['short'], auth('c')).status_code == 202
    r = up(c, songs['short'], auth('d'))
    assert (r.status_code, r.json()['error']) == (503, 'busy')
    # when a's job ends, a and d can go again
    J.finish(store, files, first, 'done', made=list(J.RESULTS))
    assert up(c, songs['short'], auth('a')).status_code == 202
    J.finish(store, files, spawned[1], 'failed')
    assert up(c, songs['short'], auth('d')).status_code == 202


def test_results_are_deleted_once_collected_and_only_the_owner_sees_them(world, songs, store, files):
    c, _ = world
    job = up(c, songs['short'], auth()).json()['job']
    assert c.get(f'/jobs/{job}/voice', headers=auth()).status_code == 409          # not ready yet
    files.remove(job, 'in')
    for n in J.NAMES:
        files.put(job, n, b'mp3 of ' + n.encode())
    J.finish(store, files, job, 'done', made=list(J.NAMES))
    assert c.get(f'/jobs/{job}', headers=auth('someone-else')).status_code == 404
    assert c.get(f'/jobs/{job}/voice', headers=auth('someone-else')).status_code == 404
    r = c.get(f'/jobs/{job}/voice30', headers=auth())
    assert r.status_code == 200 and r.content == b'mp3 of voice30'
    assert files.get(job, 'voice30') is None
    assert c.get(f'/jobs/{job}/voice30', headers=auth()).status_code == 410
    assert c.get(f'/jobs/{job}/voice', headers=auth()).content == b'mp3 of voice'
    assert c.get(f'/jobs/{job}/music', headers=auth()).content == b'mp3 of music'
    # both whole results collected: nothing at all is left, not even the unclaimed 30 s file
    assert files.names(job) == []
    assert c.get(f'/jobs/{job}/music30', headers=auth()).status_code == 410


def test_cancel_deletes_everything_and_frees_the_turn(world, songs, store, files):
    c, _ = world
    job = up(c, songs['short'], auth()).json()['job']
    assert c.delete(f'/jobs/{job}', headers=auth('someone-else')).status_code == 404
    assert c.delete(f'/jobs/{job}', headers=auth()).status_code == 200
    assert files.names(job) == [] and store['cancel:' + job] is True
    assert up(c, songs['short'], auth()).status_code == 202


def test_a_stopped_split_splits_again_with_no_new_song(store, files, songs):
    """Build 14 (Robert, 11 Dec): Stop on a split ends the job through the app's cancel; the same file, split again
    later, uses no new song, even with the day's and the month's songs used up."""
    from split_limit import MonthlyLimit, SplitLimit
    c = TestClient(make_api(store, files, Verifier(fetch=lambda: {'keys': [JWK]}), lambda job: None,
                            lambda b: S.seconds_of(b, ffmpeg()), daily=SplitLimit(lambda tok: 1, fresh_s=0),
                            monthly=MonthlyLimit(lambda tok: 1, fresh_s=0)))
    job = up(c, songs['short'], auth('user-s')).json()['job']
    assert c.delete(f'/jobs/{job}', headers=auth('user-s')).status_code == 200      # Stop
    assert store['job:' + job]['stage'] == 'cancelled' and files.names(job) == []
    again = up(c, songs['short'], auth('user-s'))
    assert again.status_code == 202                                                  # split again: no new song
    now = time.time()
    assert J.used_today(store, 'user-s', now) == 1 and J.used_month(store, 'user-s', now) == 1


def test_the_sweep_deletes_anything_over_the_limit(world, songs, store, files):
    c, _ = world
    old = up(c, songs['short'], auth('a')).json()['job']
    J.finish(store, files, old, 'done', made=list(J.RESULTS))
    files.put(old, 'voice', b'x')
    stuck = up(c, songs['short'], auth('b')).json()['job']
    fresh = up(c, songs['short'], auth('c')).json()['job']
    J.update(store, old, created=time.time() - J.KEEP_S - 1)
    J.update(store, stuck, created=time.time() - J.STUCK_S - 1)
    gone = J.sweep(store, files, time.time())
    assert files.names(old) == [] and 'job:' + old not in store
    assert store['job:' + stuck]['stage'] == 'failed' and files.names(stuck) == []
    assert 'user:b' not in store
    assert files.names(fresh) == ['in'] and store['job:' + fresh]['stage'] == 'waiting'
    assert gone['files'] >= 1 and gone['stuck'] == 1
    # and an expired result is refused even before the sweep gets to it
    J.update(store, fresh, created=time.time() - J.KEEP_S - 1, stage='done', made=list(J.RESULTS))
    files.put(fresh, 'voice', b'x')
    assert c.get(f'/jobs/{fresh}/voice', headers=auth('c')).status_code == 410
    assert files.names(fresh) == []


def test_the_keep_limit_is_under_an_hour():
    assert J.KEEP_S + J.SWEEP_S < 3600


def test_two_collections_at_once_still_leave_nothing(world, songs, store, files):
    """voice and music collected at the same moment: each is handed over once,
    and when both have gone, so has everything else"""
    c, _ = world
    job = up(c, songs['short'], auth()).json()['job']
    files.remove(job, 'in')
    for n in J.NAMES:
        files.put(job, n, b'mp3 of ' + n.encode())
    J.finish(store, files, job, 'done', made=list(J.NAMES))
    assert J.claim_result(store, job, 'voice') and J.claim_result(store, job, 'music')
    assert not J.claim_result(store, job, 'voice')                 # a second asker gets nothing
    assert c.get(f'/jobs/{job}/music', headers=auth()).status_code == 410
    J.collected(store, files, job, 'music')
    J.collected(store, files, job, 'voice')
    assert files.names(job) == []
    assert c.get(f'/jobs/{job}', headers=auth()).json()['ready'] == ['voice30', 'music30']


def test_a_daily_limit_per_person_when_set_and_none_by_default(world, songs, store, files, monkeypatch):
    """3 Dec: the per-person daily limit is a setting; 7 Dec: it ships at 5 (here set to 0 first: no limit)."""
    assert J.DAILY_JOBS == 5
    monkeypatch.setattr(J, 'DAILY_JOBS', 0)
    c, spawned = world

    def one(user):
        r = up(c, songs['short'], auth(user))
        if r.status_code == 202:
            J.finish(store, files, r.json()['job'], 'done')      # ended: the person's turn is free again
            kept(store, files, r.json()['job'])
        return r

    for _ in range(5):                                           # no limit: five in a day all start
        assert one('user-1').status_code == 202
    monkeypatch.setattr(J, 'DAILY_JOBS', 2)
    assert one('user-2').status_code == 202
    assert one('user-2').status_code == 202
    r = one('user-2')
    assert (r.status_code, r.json()['error']) == (429, 'daily limit')
    assert store.get('user:user-2') is None                      # the refused try holds no turn
    assert one('user-3').status_code == 202                      # someone else is not held back
    assert J.used_today(store, 'user-2', time.time()) == 2
    assert J.total_today(store, time.time()) == 8
    # the next day (UTC) starts afresh
    assert J.claim(store, 'user-2', 'later', time.time() + 86400) is None


def test_the_sweep_reports_the_day_and_a_spike_and_drops_old_counts(store, files, monkeypatch):
    now = time.time()
    for _ in range(3):
        J.counted(store, 'user-1', now)
    J.counted(store, 'user-1', now - 3 * 86400)
    out = J.sweep(store, files, now)
    assert out['today'] == 3 and 'spike' not in out
    assert store.get(f'day:{J.today(now - 3 * 86400)}') is None   # older than two days: gone
    monkeypatch.setattr(J, 'SPIKE_JOBS', 3)
    assert J.sweep(store, files, now)['spike'] is True


def test_the_owners_daily_limit_the_sixth_split_is_refused_on_the_server(songs, store, files):
    """7 Dec (Robert): 5 songs per person per day, the owner's number from Team.
    The separator asks for it with the person's sign-in and counts the splits
    itself: the 6th of the day is refused here, whatever the phone does."""
    from split_limit import SplitLimit
    asked = []

    def fetch(tok):
        asked.append(tok)
        return 5

    c = TestClient(make_api(store, files, Verifier(fetch=lambda: {'keys': [JWK]}), lambda job: None,
                            lambda b: S.seconds_of(b, ffmpeg()), daily=SplitLimit(fetch)))

    def one(user):
        r = up(c, songs['short'], auth(user))
        if r.status_code == 202:
            J.finish(store, files, r.json()['job'], 'done')
            kept(store, files, r.json()['job'])
        return r

    for _ in range(5):
        assert one('user-1').status_code == 202
    r = one('user-1')
    assert (r.status_code, r.json()['error']) == (429, 'daily limit')     # the 6th: refused
    assert one('user-2').status_code == 202                               # someone else still can
    import jwt
    assert len(asked) == 1                                                # asked once, then kept for a minute
    assert jwt.decode(asked[0], options={'verify_signature': False})['sub'] == 'user-1'   # with the person's own sign-in


def test_the_limit_kept_when_the_database_cant_be_reached():
    from split_limit import SplitLimit
    t = [0.0]
    calls = []

    def fetch(token):
        calls.append(token)
        if len(calls) > 1:
            raise OSError('no database')
        return 3

    lim = SplitLimit(fetch, now=lambda: t[0])
    assert lim('a') == 3
    t[0] = 61
    assert lim('a') == 3                       # unreachable: the last number stands
    assert SplitLimit(lambda tok: (_ for _ in ()).throw(OSError()))('a') == 5   # never read: Robert's 5


def test_the_free_plans_monthly_limit_the_second_split_of_a_month_is_refused_on_the_server(songs, store, files):
    """Big build 10, Part 4 (only once the database's billing flag is on): a free
    singer may split 1 song a month. The separator is told with the person's own
    sign-in and counts the splits itself; someone with no monthly limit is not held."""
    from split_limit import MonthlyLimit
    c = TestClient(make_api(store, files, Verifier(fetch=lambda: {'keys': [JWK]}), lambda job: None,
                            lambda b: S.seconds_of(b, ffmpeg()), daily=lambda tok: 5,
                            monthly=MonthlyLimit(lambda tok: 1 if __import__('jwt').decode(tok, options={'verify_signature': False})['sub'] == 'free-1' else 0, fresh_s=0)))

    def one(user):
        r = up(c, songs['short'], auth(user))
        if r.status_code == 202:
            J.finish(store, files, r.json()['job'], 'done')
            kept(store, files, r.json()['job'])
        return r

    assert one('free-1').status_code == 202
    r = one('free-1')
    assert (r.status_code, r.json()['error']) == (429, 'monthly limit')    # the 2nd of the month: refused
    for _ in range(3):
        assert one('paid-1').status_code == 202                           # no monthly limit: only the daily one


def test_no_monthly_limit_when_the_database_cant_say():
    from split_limit import MonthlyLimit
    assert MonthlyLimit(lambda tok: (_ for _ in ()).throw(OSError()))('a') == 0


def test_the_monthly_number_is_each_persons_own_not_kept_for_everyone():
    from split_limit import MonthlyLimit
    m = MonthlyLimit(lambda tok: 1 if tok == 'free' else 0)
    assert (m('free'), m('paid'), m('free'), m('paid')) == (1, 0, 1, 0)


def test_the_same_song_started_over_uses_no_new_song(songs, store, files):
    """Build 13 (Robert, 10 Dec): a split that stopped is started over from the beginning
    without using a new song. The server knows it is the same song by the file's bytes
    (a fingerprint, never the audio), for the same person only."""
    from split_limit import MonthlyLimit, SplitLimit
    c = TestClient(make_api(store, files, Verifier(fetch=lambda: {'keys': [JWK]}), lambda job: None,
                            lambda b: S.seconds_of(b, ffmpeg()), daily=SplitLimit(lambda tok: 1, fresh_s=0),
                            monthly=MonthlyLimit(lambda tok: 1, fresh_s=0)))

    def one(user, song):
        r = up(c, songs[song], auth(user))
        if r.status_code == 202:
            J.finish(store, files, r.json()['job'], 'failed', error='stopped')   # it stopped partway
        return r

    assert one('user-1', 'short').status_code == 202                      # the day's one song, and the month's
    assert one('user-1', 'short').status_code == 202                      # started over: the same file, no new song
    assert one('user-1', 'short').status_code == 202
    r = one('user-1', 'other')
    assert (r.status_code, r.json()['error']) == (429, 'daily limit')     # a new song is still refused
    now = time.time()
    assert J.used_today(store, 'user-1', now) == 1 and J.used_month(store, 'user-1', now) == 1
    assert J.total_today(store, now) == 3                                 # everyone's count (the spike alert) has each run
    assert one('user-2', 'short').status_code == 202                      # someone else's same file is their own new song
    assert J.used_today(store, 'user-2', now) == 1
    assert all(set(v) == {'m', 'kept'} for k, v in store.items() if k.startswith('song:'))  # no audio kept, only a fingerprint
    # once a split's voice and music reach the phone, the same file again is a new song
    r = up(c, songs['short'], auth('user-3'))
    J.finish(store, files, r.json()['job'], 'done')
    kept(store, files, r.json()['job'])
    assert J.split_before(store, 'user-3', hashlib.sha256(songs['short']).hexdigest()[:32], now) is False
