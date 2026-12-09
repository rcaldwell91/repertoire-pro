"""How many songs a person may split in a day (Robert, Big build 7, 7 Dec).

The number is the owner's, set on the app's Team screen and kept in the
Repertoire database (split_settings, read with split_limit()). The separator
asks for it with the person's own sign-in, keeps it for a minute, and counts
each person's splits itself (jobs.claim): the limit is enforced here, on the
server, never only on the phone.

If the database can't be reached, the last number read stands; before any
has been read, DEFAULT (Robert's 5). 0 means no limit.
Only public values are used: the project's address and its publishable key.
"""
from __future__ import annotations

import json
import time
import urllib.request
from typing import Callable, Optional

from auth import PROJECT

URL = f'https://{PROJECT}.supabase.co/rest/v1/rpc/split_limit'
PUBLISHABLE_KEY = 'sb_publishable_WmDlaoUkUMerztbTXdMCuA_chfdxXsw'
DEFAULT = 5
FRESH_S = 60


def fetch_limit(token: str) -> int:
    req = urllib.request.Request(URL, data=b'{}', method='POST', headers={
        'apikey': PUBLISHABLE_KEY, 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=5) as r:
        v = json.loads(r.read())
    if not isinstance(v, int) or isinstance(v, bool) or v < 0:
        raise ValueError('not a limit')
    return v


class SplitLimit:
    def __init__(self, fetch: Callable[[str], int] = fetch_limit, now: Callable[[], float] = time.time,
                 default: int = DEFAULT, fresh_s: float = FRESH_S):
        self._fetch = fetch
        self._now = now
        self._value: Optional[int] = None
        self._at = -1e9
        self._default = default
        self._fresh_s = fresh_s

    def __call__(self, token: str) -> int:
        if self._value is not None and self._now() - self._at < self._fresh_s:
            return self._value
        try:
            self._value = self._fetch(token)
            self._at = self._now()
        except Exception:
            self._at = self._now()       # don't ask again for a minute
        return self._default if self._value is None else self._value


MONTHLY_URL = f'https://{PROJECT}.supabase.co/rest/v1/rpc/split_allowance'


def fetch_monthly(token: str) -> int:
    """The songs this person may split a month (Big build 10, Part 4): 0 for no limit.
    The database says 1 for a free singer only once its billing flag is on; before
    that (and if the function isn't there yet) the answer is 0."""
    req = urllib.request.Request(MONTHLY_URL, data=b'{}', method='POST', headers={
        'apikey': PUBLISHABLE_KEY, 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=5) as r:
        v = json.loads(r.read())
    m = v.get('monthly') if isinstance(v, dict) else None
    if not isinstance(m, int) or isinstance(m, bool) or m < 0:
        raise ValueError('not a limit')
    return m


class MonthlyLimit:
    """The same, for the monthly number. Unlike the daily number (the owner's, the same for
    everyone) this one is each person's own, so it is kept per sign-in, for a minute.
    Before any has been read, or if the database can't be reached: no limit (0)."""
    def __init__(self, fetch: Callable[[str], int] = fetch_monthly, now: Callable[[], float] = time.time, fresh_s: float = FRESH_S):
        self._fetch = fetch
        self._now = now
        self._fresh_s = fresh_s
        self._kept: dict[str, tuple[float, int]] = {}

    def __call__(self, token: str) -> int:
        hit = self._kept.get(token)
        if hit and self._now() - hit[0] < self._fresh_s:
            return hit[1]
        try:
            v = self._fetch(token)
        except Exception:
            v = hit[1] if hit else 0
        if len(self._kept) > 500:
            self._kept.clear()                      # a small cache, never a growing one
        self._kept[token] = (self._now(), v)
        return v
