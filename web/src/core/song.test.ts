import { describe, expect, it } from 'vitest';
import { copy } from './copy';
import { gainOf, listLine, repeatPart, songLine, titleFrom, type SongHas, countBeat, monitorOf, songLevel, MAX_LIFT, MONITOR_DEFAULT, SONG_PEAK, SONG_TOP } from './song';
import { clock } from './time';

const has = (over: Partial<SongHas> = {}): SongHas => ({ state: 'new', full: false, first30: false, ...over });

describe('the song screen line', () => {
  it('shows real progress: the upload, then how far into the song is ready', () => {
    expect(songLine(has(), { phase: 'sending', fraction: 0.42 }).text).toBe('Sending the song… 42%');
    expect(songLine(has(), { phase: 'splitting', readyS: 30.4, totalS: 279.2 }).text).toBe('Splitting: ready to 0:30 of 4:39');
    expect(songLine(has(), { phase: 'waiting' }).text).toBe(copy.song.waiting);
  });
  it('says what to do about each problem, and offers the one button that helps', () => {
    expect(songLine(has(), { phase: 'problem', problem: 'signed-out' })).toEqual({ text: copy.song.signIn, action: 'sign-in' });
    expect(songLine(has(), { phase: 'problem', problem: 'offline' })).toEqual({ text: copy.song.offline, action: 'try-again' });
    expect(songLine(has(), { phase: 'problem', problem: 'too-big' })).toEqual({ text: copy.song.tooBig, action: null });
    expect(songLine(has(), { phase: 'problem', problem: 'too-long' })).toEqual({ text: copy.song.tooLong, action: null });
    expect(songLine(has({ state: 'problem', problem: 'offline' }), null).action).toBe('try-again');
  });
  it('never says it failed before it has started', () => {
    expect(songLine(has({ state: 'new' }), null)).toEqual({ text: copy.songs.needsSplit, action: 'split' });
    expect(songLine(has({ state: 'splitting' }), null).action).toBeNull();
  });
  it('says nothing once the parts are on the phone: Start says it (Robert, 23 Nov)', () => {
    expect(songLine(has({ state: 'ready', full: true }), null)).toEqual({ text: '', action: null });
    expect(songLine(has({ state: 'first30', first30: true }), null).text).toBe(copy.song.first30);
    /* Build 13 (Robert, 10 Dec): half split and nothing running, there is always a way to finish */
    expect(songLine(has({ state: 'first30', first30: true }), null).action).toBe('finish');
    expect(songLine(has({ state: 'first30', first30: true }), { phase: 'splitting', readyS: 40, totalS: 200 }).action).toBe(null);
    expect(listLine(has({ full: true }), null)).toBe(copy.songs.ready);
    expect(listLine(has(), { phase: 'waiting' })).toBe(copy.songs.splitting);
  });
});

describe('the controls', () => {
  it('slider 100 is the song\'s own level, 0 is silent', () => {
    expect(gainOf(100)).toBe(1);
    expect(gainOf(0)).toBe(0);
    expect(gainOf(50)).toBeCloseTo(0.25);
  });
  it('Voice and Music go on past 100, to twice the song\'s level at 200, and stop there (Robert, 17 Nov)', () => {
    expect(SONG_TOP).toBe(200);
    expect(gainOf(150)).toBeCloseTo(1.5);
    expect(gainOf(200)).toBe(2);
    expect(gainOf(260)).toBe(2);
    expect(gainOf(101)).toBeGreaterThan(gainOf(100));
    expect(gainOf(-5)).toBe(0);
  });
  it('Hear yourself stays at its own top past 100', () => {
    expect(monitorOf(150)).toBe(monitorOf(100));
  });
  it('repeats the ten seconds just heard', () => {
    expect(repeatPart(42, 270)).toEqual({ start: 32, end: 42 });
    expect(repeatPart(3, 270)).toEqual({ start: 0, end: 10 });
    expect(repeatPart(3, 6)).toEqual({ start: 0, end: 6 });
  });
  it('makes a title from the file name', () => {
    expect(titleFrom('All_of_Me.mp3')).toBe('All of Me');
    expect(titleFrom('Ride (live).m4a')).toBe('Ride (live)');
  });
  it('counts in at the song\'s own tempo when it is known, else once a second', () => {
    expect(countBeat(undefined)).toBe(1);
    expect(countBeat(120)).toBeCloseTo(0.5);
    expect(countBeat(60)).toBeCloseTo(1);
    expect(countBeat(0)).toBe(1);
    expect(countBeat(900)).toBe(1);               /* not believable */
  });
  it('writes times as minutes and seconds', () => {
    expect(clock(0)).toBe('0:00');
    expect(clock(30)).toBe('0:30');
    expect(clock(279.9)).toBe('4:39');
    expect(clock(723)).toBe('12:03');
  });
});

/* Robert, 22 Oct: a raw mic with no auto gain is quiet; the Hear yourself
   slider, 0 to 100, lifts it at 100. Default 70. 23 Oct: four times was a
   little too loud, three; then, with the songs made louder, enough to stay
   about 3 dB over the music at 100: measured, six (about +15.6 dB). */
describe('the Hear yourself volume', () => {
  it('is off at 0, six times the mic (about +15.6 dB) at 100, by ear in between', () => {
    expect(monitorOf(0)).toBe(0);
    expect(monitorOf(100)).toBeCloseTo(6, 6);
    expect(20 * Math.log10(monitorOf(100))).toBeCloseTo(15.56, 2);
    expect(monitorOf(50)).toBeCloseTo(monitorOf(100) / 4);
    expect(monitorOf(150)).toBe(monitorOf(100));
    expect(monitorOf(-5)).toBe(0);
  });
  it('starts at 70', () => {
    expect(MONITOR_DEFAULT).toBe(70);
  });
});

/* Robert, 22 Oct: each song brought up to a proper level once, its loudest
   moment at -1 dBFS, voice and music by the same amount. */
describe('a song\'s level', () => {
  it('puts the loudest moment of the song at -1 dBFS', () => {
    expect(20 * Math.log10(SONG_PEAK)).toBeCloseTo(-1, 5);
    expect(songLevel(0.2) * 0.2).toBeCloseTo(SONG_PEAK);
    expect(songLevel(SONG_PEAK)).toBeCloseTo(1);
  });
  it('brings a song up, never down: one already at full volume is left as it is (the limiter holds its peaks)', () => {
    expect(songLevel(1.6)).toBe(1);
    expect(songLevel(0.95)).toBe(1);
    expect(songLevel(SONG_PEAK)).toBe(1);
  });
  it('never lifts silence or a near-silent file without end', () => {
    expect(songLevel(0)).toBe(1);
    expect(songLevel(NaN)).toBe(1);
    expect(songLevel(1e-6)).toBe(MAX_LIFT);
  });
});

describe('the daily song-split limit (Big build 7, Part 1)', () => {
  it('says the splits are used and come back tomorrow, and offers Try again, so the song is split another day', () => {
    const has = { full: false, first30: false, state: 'problem', problem: 'today' } as unknown as Parameters<typeof songLine>[0];
    expect(songLine(has, null)).toEqual({ text: copy.song.today, action: 'try-again' });
    expect(songLine(has, { phase: 'problem', problem: 'today' } as Parameters<typeof songLine>[1])).toEqual({ text: copy.song.today, action: 'try-again' });
  });
});
