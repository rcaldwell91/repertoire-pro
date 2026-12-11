"""The web endpoint the app talks to.

  POST   /jobs              the song file as the request body -> {"job": id}
  GET    /jobs/{id}         how far it has got (see jobs.status)
  GET    /jobs/{id}/{name}  a result: voice, music, voice30 or music30 (MP3).
                            Deleted as soon as it has been handed over.
  DELETE /jobs/{id}         cancel, and delete everything it has

Every request needs "Authorization: Bearer <the person's sign-in token>".
A person only ever sees their own jobs. Nothing about the audio is logged.
"""
from __future__ import annotations

import hashlib
import logging
import time
from typing import Callable, Optional

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from starlette.background import BackgroundTask
from starlette.concurrency import run_in_threadpool

import jobs as J
from auth import Refused, Verifier, bearer

log = logging.getLogger('separator')
APP_ORIGINS = ['https://rcaldwell91.github.io']
# the app's own tests run the built app from this machine; a sign-in is still needed
TEST_ORIGINS = r'http://(127\.0\.0\.1|localhost)(:[0-9]+)?'


def no(status: int, why: str) -> JSONResponse:
    return JSONResponse({'error': why}, status_code=status, headers={'Cache-Control': 'no-store'})


def make_api(store: J.Store, files: J.Files, verifier: Verifier, spawn: Callable[[str], None],
             seconds_of: Callable[[bytes], float], now: Callable[[], float] = time.time,
             daily: Optional[Callable[[str], int]] = None,
             monthly: Optional[Callable[[str], int]] = None) -> FastAPI:
    """daily: the songs a person may split today, asked with their own sign-in
    (split_limit.SplitLimit, the owner's number from Team); None: jobs.DAILY_JOBS.
    monthly: the songs a person may split this month (the free plan's one, only
    when the database's billing flag is on; 0 or None: no monthly limit)."""
    api = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
    api.add_middleware(CORSMiddleware, allow_origins=APP_ORIGINS, allow_origin_regex=TEST_ORIGINS, allow_methods=['GET', 'POST', 'DELETE'],
                       allow_headers=['Authorization', 'Content-Type'], max_age=600)

    def who(request: Request) -> str:
        claims = verifier.verify(bearer(request.headers.get('authorization')))
        return claims['sub']

    def mine(user: str, job: str):
        rec = J.record(store, job)
        if not rec or rec.get('user') != user:
            return None                    # someone else's job looks exactly like no job
        return rec

    @api.post('/jobs')
    async def create(request: Request):
        try:
            user = await run_in_threadpool(who, request)
        except Refused as e:
            log.info('refused: %s', e)
            return no(401, 'sign in')
        size = request.headers.get('content-length')
        if size is not None and (not size.isdigit() or int(size) > J.MAX_BYTES):
            return no(413, 'too big')
        body = bytearray()
        async for part in request.stream():
            body += part
            if len(body) > J.MAX_BYTES:
                return no(413, 'too big')
        if not body:
            return no(400, 'no file')
        data = bytes(body)
        try:
            secs = await run_in_threadpool(seconds_of, data)
        except ValueError:
            return no(415, 'not audio')
        if secs > J.MAX_SECONDS:
            return no(413, 'too long')
        if secs < 1:
            return no(415, 'too short')
        limit = None
        if daily is not None:
            limit = await run_in_threadpool(daily, bearer(request.headers.get('authorization')))
        month = None
        if monthly is not None:
            month = await run_in_threadpool(monthly, bearer(request.headers.get('authorization')))
        return await run_in_threadpool(start, user, data, secs, limit, month)

    def start(user: str, data: bytes, secs: float, limit: Optional[int] = None, month: Optional[int] = None):
        job = J.new_id()
        t = now()
        # the same file this person was already counted for: started over, it uses no new song (Build 13)
        fp = hashlib.sha256(data).hexdigest()[:32]
        again = J.split_before(store, user, fp, t)
        why = J.claim(store, user, job, t, 0 if again else limit, None if again else month)
        if why == 'yours':
            return no(429, 'one at a time')
        if why == 'today':
            return no(429, 'daily limit')
        if why == 'month':
            return no(429, 'monthly limit')
        if why == 'full':
            return no(503, 'busy')
        try:
            J.save(store, job, {'user': user, 'created': t, 'stage': 'waiting', 'seconds': round(secs, 2), 'fp': fp})
            files.put(job, 'in', data)
            spawn(job)
            J.counted(store, user, t, fp, again)
        except Exception:
            log.exception('could not start %s', job)
            J.finish(store, files, job, 'failed', error='could not start')
            return no(500, 'could not start')
        log.info('job %s started, %.0f s of audio', job, secs)
        return JSONResponse({'job': job, 'expires_in': J.KEEP_S}, status_code=202, headers={'Cache-Control': 'no-store'})

    @api.get('/jobs/{job}')
    def progress(job: str, request: Request):
        try:
            user = who(request)
        except Refused:
            return no(401, 'sign in')
        rec = mine(user, job)
        if not rec:
            return no(404, 'no such job')
        return JSONResponse(J.status(rec, now(), J.taken(store, job)), headers={'Cache-Control': 'no-store'})

    @api.get('/jobs/{job}/{name}')
    def result(job: str, name: str, request: Request):
        try:
            user = who(request)
        except Refused:
            return no(401, 'sign in')
        if name not in J.NAMES:
            return no(404, 'no such file')
        rec = mine(user, job)
        if not rec:
            return no(404, 'no such job')
        if now() - rec.get('created', 0) > J.KEEP_S:
            files.remove_job(job)
            return no(410, 'expired')
        if name not in rec.get('made', []):
            return no(409, 'not ready')
        if not J.claim_result(store, job, name):
            return no(410, 'already collected')
        data = files.get(job, name)
        if data is None:
            files.remove(job, name)
            return no(410, 'gone')
        log.info('job %s: %s collected', job, name)
        return Response(data, media_type='audio/mpeg', headers={'Cache-Control': 'no-store'},
                        background=BackgroundTask(J.collected, store, files, job, name))

    @api.delete('/jobs/{job}')
    def cancel(job: str, request: Request):
        try:
            user = who(request)
        except Refused:
            return no(401, 'sign in')
        rec = mine(user, job)
        if not rec:
            return no(404, 'no such job')
        store.put('cancel:' + job, True)          # a running worker stops within one chunk
        if rec.get('stage') in J.ACTIVE:
            J.finish(store, files, job, 'cancelled')
        files.remove_job(job)
        log.info('job %s cancelled', job)
        return JSONResponse({'cancelled': True}, headers={'Cache-Control': 'no-store'})

    return api
