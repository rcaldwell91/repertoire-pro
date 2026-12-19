import { describe, expect, it, beforeEach } from 'vitest';
import { Conductor, MODE_KEY, OLD_RUNG_KEY, TOKEN_LIFE_MS, type LeaveReason, type Plan } from './conductor';
import { FakeEngine, FakeEnv, MemoryStore } from '../engine-fake/fake-engine';
import { SONG_PEAK } from '../../core/song';
import { BEEP_URL } from '../../core/beep';

/* Every rule of the conductor (RULEBOOK 2.1), on the fake engine.
   scripts/mutate-conductor.mjs breaks each rule in turn and checks that at
   least one of these tests then fails - a test that cannot fail proves
   nothing. */

const NOTE = 'piano/60.mp3';
const tap = { isTrusted: true, type: 'click' };
const soundCheck: Plan = { owner: 'sound-check', steps: [{ kind: 'note', url: NOTE }, { kind: 'listen' }] };
const noteOnly: Plan = { owner: 'note', steps: [{ kind: 'note', url: NOTE }] };
const flush = async () => {
  for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 0));
};

let engine: FakeEngine, env: FakeEnv, store: MemoryStore, c: Conductor;
beforeEach(() => {
  engine = new FakeEngine();
  env = new FakeEnv();
  store = new MemoryStore();
  c = new Conductor(engine, env, store);
});

/** silence and the mic closed */
const silentAndClosed = () => engine.sounding() === 0 && !engine.micOpen();

describe('nothing starts without a tap', () => {
  it('is idle, silent and not listening before anything is pressed', async () => {
    await flush();
    expect(c.snapshot().state).toBe('idle');
    expect(engine.log).toEqual([]);
    expect(silentAndClosed()).toBe(true);
  });

  it('refuses to start with no token, and touches nothing', async () => {
    expect(c.start(null, soundCheck)).toBe(false);
    await flush();
    expect(c.snapshot().state).toBe('idle');
    expect(engine.log).toEqual([]);
  });

  it('makes no token from a press the browser did not see a person make', () => {
    expect(c.tap({ isTrusted: false, type: 'click' })).toBeNull();
    expect(c.tap({ isTrusted: true, type: 'mousemove' })).toBeNull();
  });

  it('refuses a token that was not made by its own tap', async () => {
    const other = new Conductor(new FakeEngine(), new FakeEnv(), new MemoryStore());
    const foreign = other.tap(tap);
    expect(c.start(foreign, soundCheck)).toBe(false);
    expect(c.start({} as never, soundCheck)).toBe(false);
    await flush();
    expect(engine.log).toEqual([]);
  });

  it('uses a token once only', async () => {
    const t = c.tap(tap);
    expect(c.start(t, noteOnly)).toBe(true);
    await flush();
    engine.endNotes();
    await flush();
    expect(c.snapshot().state).toBe('finished');
    const plays = engine.log.filter((l) => l.startsWith('play:')).length;
    expect(c.start(t, noteOnly)).toBe(false);
    await flush();
    expect(engine.log.filter((l) => l.startsWith('play:')).length).toBe(plays);
  });

  it('will not start from a tap more than a second old', async () => {
    const t = c.tap(tap);
    env.ms += TOKEN_LIFE_MS + 1;
    expect(c.start(t, soundCheck)).toBe(false);
    await flush();
    expect(engine.log).toEqual([]);
  });

  it('will not start while the app is hidden', async () => {
    env.isHidden = true;
    expect(c.start(c.tap(tap), soundCheck)).toBe(false);
    await flush();
    expect(engine.log).toEqual([]);
  });
});

describe('a tap starts it, in order', () => {
  it('goes armed, then running: opens the mic, wakes the sound, plays the note, then listens', async () => {
    const seen: string[] = [];
    c.subscribe((s) => seen.push(s.state));
    expect(c.start(c.tap(tap), soundCheck)).toBe(true);
    expect(engine.log[0]).toBe('openMic:raw');       /* asked inside the tap, before anything else */
    expect(c.snapshot().state).toBe('armed');
    await flush();
    expect(engine.log.indexOf('wake')).toBeGreaterThan(engine.log.indexOf('openMic:raw'));
    expect(c.snapshot().state).toBe('running');
    expect(engine.sounding()).toBe(1);
    engine.endNotes();
    await flush();
    expect(engine.micOpen()).toBe(true);
    expect(c.snapshot().mic).toBe('open');
    expect(c.level()).toBe(engine.level);
    expect(seen[0]).toBe('armed');
    expect(seen).toContain('running');
  });

  it('counts in before running when the plan asks for it', async () => {
    c.start(c.tap(tap), { ...noteOnly, countIn: 2 });
    await flush();
    expect(c.snapshot().state).toBe('counting-in');
    expect(engine.sounding()).toBe(0);
    env.endWaits();
    await flush();
    expect(c.snapshot().state).toBe('running');
    expect(engine.sounding()).toBe(1);
  });
});

describe('a count-in (Learn a song, as the old app did)', () => {
  it('counts 3, 2, 1, a beat each, before the song, and only once the sound is proved', async () => {
    engine.holdWake = true;
    c.start(c.tap(tap), { ...noteOnly, countIn: 3, countBeats: 3 });
    await flush();
    expect(c.snapshot().count).toBeNull();          /* nothing counted before the clock has moved */
    engine.answerWake();
    await flush();
    expect(c.snapshot()).toMatchObject({ state: 'counting-in', count: 3 });
    /* Build 20: placed 0.1 s ahead on the sound clock; the screen's 3 shows until the 2's beep */
    expect(env.waited.map((x) => +x.toFixed(3))).toEqual([1.1]);
    env.endWaits();
    await flush();
    expect(c.snapshot().count).toBe(2);
    env.endWaits();
    await flush();
    expect(c.snapshot().count).toBe(1);
    expect(engine.sounding()).toBe(0);
    env.endWaits();
    await flush();
    expect(c.snapshot()).toMatchObject({ state: 'running', count: null });
    /* the fake clock stands still, so each wait runs to its place: the 2 at 1.1, the 1 at 2.1, and the last ends
       0.1 s before the first step, which is already placed at 3.1, one beat after the last beep at 2.1 */
    expect(env.waited.map((x) => +x.toFixed(3))).toEqual([1.1, 2.1, 3]);
    expect(c.snapshot().startedAt).toBeCloseTo(3.1, 6);
    expect(engine.ats.at(-1)).toBeCloseTo(3.1, 6);
    expect(engine.sounding()).toBe(1);
  });

  it('a stop during the count-in is a stop: nothing plays, the count goes', async () => {
    c.start(c.tap(tap), { ...noteOnly, countIn: 3, countBeats: 3 });
    await flush();
    c.stop();
    expect(c.snapshot()).toMatchObject({ state: 'stopped', count: null });
    env.endWaits();
    await flush();
    expect(engine.log).not.toContain('play:' + NOTE);
  });
});

describe('the count-in sound (Robert, 24 Oct)', () => {
  const beeps = () => engine.log.filter((l) => l === 'play:' + BEEP_URL).length;

  it('is on unless switched off, and remembered on the phone', () => {
    expect(c.countSound()).toBe(true);
    c.setCountSound(false);
    expect(c.countSound()).toBe(false);
    expect(new Conductor(new FakeEngine(), new FakeEnv(), store).countSound()).toBe(false);
    c.setCountSound(true);
    expect(new Conductor(new FakeEngine(), new FakeEnv(), store).countSound()).toBe(true);
  });

  it('beeps once on each of 3, 2, 1, through the engine, before the sound', async () => {
    c.start(c.tap(tap), { ...noteOnly, countIn: 3, countBeats: 3 });
    await flush();
    expect(c.snapshot().count).toBe(3);
    /* Build 20: all three placed at once on the sound clock, a beat apart, so the phone's timers can't move them */
    expect(beeps()).toBe(3);
    expect(engine.ats.slice(0, 3).map((x) => +(x as number).toFixed(6))).toEqual([0.1, 1.1, 2.1]);
    env.endWaits();
    await flush();
    expect(c.snapshot().count).toBe(2);
    env.endWaits();
    await flush();
    expect(c.snapshot().count).toBe(1);
    expect(beeps()).toBe(3);
    env.endWaits();
    await flush();
    expect(c.snapshot().state).toBe('running');
    expect(beeps()).toBe(3);                      /* none with the sound itself */
    expect(engine.log.indexOf('play:' + BEEP_URL)).toBeLessThan(engine.log.indexOf('play:' + NOTE));
    /* the first step lands exactly one beat after the last beep */
    expect((engine.ats.at(-1) as number) - (engine.ats[2] as number)).toBeCloseTo(1, 9);
  });

  it('beeps not at all when switched off, and the beep is never loaded', async () => {
    c.setCountSound(false);
    c.start(c.tap(tap), { ...noteOnly, countIn: 3, countBeats: 3 });
    await flush();
    env.endWaits();
    await flush();
    env.endWaits();
    await flush();
    env.endWaits();
    await flush();
    expect(c.snapshot().state).toBe('running');
    expect(beeps()).toBe(0);
    expect(engine.log).not.toContain('load:' + BEEP_URL);
  });

  it('never sounds after Close: no more beeps come, and nothing plays', async () => {
    c.start(c.tap(tap), { ...noteOnly, countIn: 3, countBeats: 3 });
    await flush();
    expect(beeps()).toBe(3);                      /* placed ahead on the clock (Build 20); Close releases them all */
    c.stop();
    expect(engine.sounding()).toBe(0);
    env.endWaits();
    await flush();
    env.endWaits();
    await flush();
    expect(beeps()).toBe(3);
    expect(engine.log).not.toContain('play:' + NOTE);
    expect(engine.sounding()).toBe(0);
  });

  it('a plan without a count-in never beeps', async () => {
    c.start(c.tap(tap), noteOnly);
    await flush();
    expect(beeps()).toBe(0);
  });
});

describe('the Sound check\'s two buttons', () => {
  it('"Test without mic": lets the mic go, waits, makes the sound anew, and plays, all from the one tap', async () => {
    c.start(c.tap(tap), soundCheck);
    await flush();
    expect(engine.micOpen()).toBe(true);
    engine.log.length = 0;
    c.start(c.tap(tap), { owner: 'sound-check:no-mic', quiet: 0.8, rebuild: true, steps: [{ kind: 'note', url: NOTE }] });
    expect(engine.micOpen()).toBe(false);            /* let go at once */
    await flush();
    expect(env.waited).toContain(0.8);
    expect(engine.log).not.toContain('wake:rebuild'); /* not before the wait is over */
    env.endWaits();
    await flush();
    expect(engine.log.filter((l) => l.startsWith('wake') || l.startsWith('openMic'))).toEqual(['wake:rebuild']);
    expect(c.snapshot().state).toBe('running');
    expect(engine.micOpen()).toBe(false);
  });

  it('"Use the phone\'s own mic" is a choice: it opens nothing by itself', () => {
    c.usePhoneMic();
    expect(engine.choice).toBe('phone');
    expect(engine.log).toEqual([]);
    expect(store.map.size).toBe(0);                  /* never kept on the phone */
  });
});

describe('one source at a time', () => {
  it('stops what was going before starting something else', async () => {
    c.start(c.tap(tap), noteOnly);
    await flush();
    expect(engine.sounding()).toBe(1);
    c.start(c.tap(tap), { owner: 'other', steps: [{ kind: 'note', url: NOTE }] });
    await flush();
    expect(engine.sounding()).toBe(1);
    expect(engine.peak).toBe(1);
    expect(c.snapshot().owner).toBe('other');
  });

  it('ignores a repeat press on what is already going', async () => {
    c.start(c.tap(tap), noteOnly);
    await flush();
    expect(c.start(c.tap(tap), noteOnly)).toBe(false);
    await flush();
    expect(engine.log.filter((l) => l.startsWith('play:')).length).toBe(1);
    expect(engine.peak).toBe(1);
  });

  it('a session replaced while its mic is asked never wakes, and its mic is closed', async () => {
    engine.holdMic = true;
    c.start(c.tap(tap), soundCheck);
    await flush();
    c.start(c.tap(tap), noteOnly);
    engine.answerMic();
    await flush();
    expect(engine.log.filter((l) => l === 'wake').length).toBe(1);   /* the note's own */
    expect(engine.micOpen()).toBe(false);
    expect(c.snapshot().owner).toBe('note');
  });
});

describe('leaving means silence and the mic closed', () => {
  const reasons: LeaveReason[] = ['screen', 'tab', 'back', 'hidden', 'interrupted'];
  for (const why of reasons) {
    it(`while the note plays: ${why}`, async () => {
      c.start(c.tap(tap), soundCheck);
      await flush();
      expect(engine.sounding()).toBe(1);
      c.leave(why);
      expect(silentAndClosed()).toBe(true);
      expect(c.snapshot().state).toBe('stopped');
      expect(c.snapshot().why).toBe(why);
    });
    it(`while listening: ${why}`, async () => {
      c.start(c.tap(tap), soundCheck);
      await flush();
      engine.endNotes();
      await flush();
      expect(engine.micOpen()).toBe(true);
      c.leave(why);
      expect(silentAndClosed()).toBe(true);
      expect(c.snapshot().state).toBe('stopped');
      expect(c.snapshot().mic).toBe('closed');
      expect(c.level()).toBe(0);
    });
  }

  it('hiding the app stops it by itself', async () => {
    c.start(c.tap(tap), soundCheck);
    await flush();
    engine.endNotes();
    await flush();
    env.hide();
    expect(silentAndClosed()).toBe(true);
    expect(c.snapshot().why).toBe('hidden');
  });

  it('a call or interruption stops it by itself', async () => {
    c.start(c.tap(tap), soundCheck);
    await flush();
    engine.interrupt();
    expect(silentAndClosed()).toBe(true);
    expect(c.snapshot().why).toBe('interrupted');
  });

  it('a stopped note never carries on to the next step', async () => {
    c.start(c.tap(tap), { owner: 'notes', steps: [{ kind: 'note', url: NOTE }, { kind: 'note', url: 'piano/62.mp3' }] });
    await flush();
    c.stop();
    await flush();
    expect(engine.log.filter((l) => l.startsWith('play:'))).toEqual(['play:' + NOTE]);
    expect(engine.sounding()).toBe(0);
    expect(c.snapshot().step).toBe(0);
  });

  it('Stop ends it the same way', async () => {
    c.start(c.tap(tap), soundCheck);
    await flush();
    engine.endNotes();
    await flush();
    c.stop();
    expect(silentAndClosed()).toBe(true);
    expect(c.snapshot().state).toBe('stopped');
  });
});

describe('nothing resumes by itself', () => {
  it('coming back, and everything that was waiting finishing, starts nothing', async () => {
    c.start(c.tap(tap), soundCheck);
    await flush();
    env.hide();
    const after = engine.log.length;
    env.show();
    engine.endNotes();
    env.endWaits();
    engine.finishLoads();
    await flush();
    expect(engine.log.slice(after).filter((l) => l.startsWith('play:') || l.startsWith('openMic'))).toEqual([]);
    expect(c.snapshot().state).toBe('stopped');
    expect(silentAndClosed()).toBe(true);
  });

  it('a sample that finishes loading after leaving is never played', async () => {
    engine.holdLoads = true;
    c.start(c.tap(tap), soundCheck);
    await flush();
    c.leave('tab');
    engine.finishLoads();
    await flush();
    expect(engine.log.some((l) => l.startsWith('play:'))).toBe(false);
    expect(silentAndClosed()).toBe(true);
  });

  it('a count-in that ends after leaving plays nothing', async () => {
    c.start(c.tap(tap), { ...noteOnly, countIn: 2 });
    await flush();
    c.leave('back');
    env.endWaits();
    await flush();
    expect(engine.log).not.toContain('play:' + NOTE);
  });

  it('a mic that opens after leaving is closed again at once', async () => {
    engine.holdMic = true;
    c.start(c.tap(tap), soundCheck);
    await flush();
    engine.endNotes();
    await flush();
    expect(c.snapshot().mic).toBe('opening');
    c.leave('hidden');
    engine.answerMic();
    await flush();
    expect(engine.micOpen()).toBe(false);
    expect(c.snapshot().state).toBe('stopped');
  });
});

describe('finished releases everything', () => {
  it('a plan that ends lets go of the sound and the mic', async () => {
    c.start(c.tap(tap), noteOnly);
    await flush();
    const before = engine.releases;
    engine.endNotes();
    await flush();
    expect(c.snapshot().state).toBe('finished');
    expect(engine.releases).toBeGreaterThan(before);
    expect(silentAndClosed()).toBe(true);
  });
});

describe('the mic: once, raw (RULEBOOK 4, Sound, Android 11)', () => {
  it('asks once on each Start, for the raw mic, and nothing more when it opens', async () => {
    c.start(c.tap(tap), soundCheck);
    await flush();
    engine.endNotes();
    await flush();
    expect(engine.log.filter((l) => l.startsWith('openMic'))).toEqual(['openMic:raw']);
    c.stop();
    c.start(c.tap(tap), soundCheck);
    await flush();
    expect(engine.log.filter((l) => l.startsWith('openMic'))).toEqual(['openMic:raw', 'openMic:raw']);
  });

  it('never moves to another mode by itself: a mic that fails is said, and asked for raw again next time', async () => {
    engine.micPlan = ['busy'];
    c.start(c.tap(tap), soundCheck);
    await flush();
    expect(c.snapshot().mic).toBe('failed');
    expect(engine.log.filter((l) => l.startsWith('openMic'))).toEqual(['openMic:raw']);
    c.stop();
    engine.micPlan = ['ok'];
    c.start(c.tap(tap), soundCheck);
    await flush();
    expect(engine.log.filter((l) => l.startsWith('openMic'))).toEqual(['openMic:raw', 'openMic:raw']);
    expect(store.map.size).toBe(0);                  /* nothing remembered */
  });

  it('a refusal says so, and the note still plays', async () => {
    engine.micPlan = ['refused'];
    c.start(c.tap(tap), soundCheck);
    await flush();
    expect(engine.sounding()).toBe(1);               /* the note */
    engine.endNotes();
    await flush();
    expect(c.snapshot().mic).toBe('refused');
    expect(c.snapshot().state).toBe('finished');
    expect(silentAndClosed()).toBe(true);
    expect(c.start(c.tap(tap), soundCheck)).toBe(true);
    await flush();
    expect(engine.sounding()).toBe(1);
  });

  it('another mode only by a hand tap, and only that choice is remembered', async () => {
    expect(c.tryAnotherMode()).toBe('phone');
    expect(store.get(MODE_KEY)).toBe('1');
    c.start(c.tap(tap), soundCheck);
    await flush();
    expect(engine.log.filter((l) => l.startsWith('openMic'))).toEqual(['openMic:phone']);
    /* the app opened again: the hand choice stands */
    const again = new Conductor(engine, env, store);
    expect(again.micMode()).toBe('phone');
    expect(again.tryAnotherMode()).toBe('processed');
    expect(again.tryAnotherMode()).toBe('basic');
    expect(again.tryAnotherMode()).toBe('raw');
  });

  it('forgets the rung the old ladder remembered', () => {
    const s2 = new MemoryStore();
    s2.set(OLD_RUNG_KEY, '2');
    const c2 = new Conductor(new FakeEngine(), new FakeEnv(), s2);
    expect(s2.get(OLD_RUNG_KEY)).toBeNull();
    expect(c2.micMode()).toBe('raw');
  });
});

describe('a song: voice and music together', () => {
  const song = (over: Partial<{ from: number; gains: number[]; loop: { start: number; end: number } }> = {}): Plan => ({
    owner: 'song:1',
    steps: [{ kind: 'song', urls: ['voice', 'music'], from: over.from ?? 0, gains: over.gains ?? [1, 1], loop: over.loop }],
  });

  it('plays nothing until a tap, then starts both parts together, from where it is told', async () => {
    expect(c.start(null, song())).toBe(false);
    await flush();
    expect(engine.log).toEqual([]);
    expect(c.start(c.tap(tap), song({ from: 42 }))).toBe(true);
    await flush();
    expect(engine.log).toContain('together:voice+music@42');
    expect(engine.log.filter((l) => l.startsWith('play:'))).toEqual([]);
    expect(c.snapshot().state).toBe('running');
  });

  it('changes each part on its own while it plays', async () => {
    c.start(c.tap(tap), song({ gains: [1, 1] }));
    await flush();
    c.setGain(0, 0.25);
    expect(engine.song?.gains).toEqual([0.25, 1]);
    c.setGain(1, 0.5);
    expect(engine.song?.gains).toEqual([0.25, 0.5]);
  });

  it('knows where the song is, on the one clock, and wraps a repeated part', async () => {
    c.start(c.tap(tap), song({ from: 10 }));
    await flush();
    engine.clock = 3.5;
    expect(c.position()).toBeCloseTo(13.5);
    c.stop();
    expect(c.position()).toBeNull();
    engine.clock = 0;
    c.start(c.tap(tap), song({ from: 20, loop: { start: 20, end: 30 } }));
    await flush();
    engine.clock = 12;
    expect(c.position()).toBeCloseTo(22);
  });

  it.each(['screen', 'tab', 'back', 'hidden', 'interrupted'] as LeaveReason[])('falls silent on leaving (%s)', async (why) => {
    c.start(c.tap(tap), song());
    await flush();
    expect(engine.sounding()).toBe(1);
    if (why === 'hidden') env.hide();
    else if (why === 'interrupted') engine.interrupt();
    else c.leave(why);
    expect(silentAndClosed()).toBe(true);
    expect(c.snapshot().state).toBe('stopped');
    expect(c.position()).toBeNull();
  });

  it('finishes, and lets everything go, when the song ends', async () => {
    c.start(c.tap(tap), song());
    await flush();
    engine.endNotes();
    await flush();
    expect(c.snapshot().state).toBe('finished');
    expect(silentAndClosed()).toBe(true);
  });

  it('is one source: a note started over it stops the song', async () => {
    c.start(c.tap(tap), song());
    await flush();
    c.start(c.tap(tap), noteOnly);
    await flush();
    expect(engine.peak).toBe(1);
  });

  it('gives a song\'s memory back when the screen is done with it', () => {
    c.forget(['voice', 'music']);
    expect(engine.forgotten).toEqual(['voice', 'music']);
  });
});

/* Robert, 22 Oct: every song at a proper level, once: its loudest moment
   (voice and music together) at -1 dBFS, the same gain on both so they
   still add up to the song, kept with the song and never measured again. */
describe('a song at its proper level', () => {
  const kept: number[] = [];
  const song = (level?: number, over: Partial<{ urls: string[]; gains: number[]; songParts: number }> = {}): Plan => ({
    owner: 'song:9',
    steps: [{ kind: 'song', urls: over.urls ?? ['voice', 'music'], from: 0, gains: over.gains ?? [1, 0.25], level, songParts: over.songParts,
      onLevel: (g: number) => kept.push(g) }],
  });
  beforeEach(() => {
    kept.length = 0;
  });

  it('measures a song with no level kept, lifts voice and music alike, and hands the level back to keep', async () => {
    engine.loudest = 0.2;
    c.start(c.tap(tap), song());
    await flush();
    const g = SONG_PEAK / 0.2;
    expect(engine.measured).toEqual([['voice', 'music']]);
    expect(engine.song?.gains[0]).toBeCloseTo(g);
    expect(engine.song?.gains[1]).toBeCloseTo(0.25 * g);
    expect(kept.length).toBe(1);
    expect(kept[0]).toBeCloseTo(g);
  });

  it('uses the level kept with the song, without measuring it again', async () => {
    engine.loudest = 0.2;
    c.start(c.tap(tap), song(3));
    await flush();
    expect(engine.measured).toEqual([]);
    expect(engine.song?.gains).toEqual([3, 0.75]);
    expect(kept).toEqual([]);
  });

  it('keeps the level when a volume changes while it plays', async () => {
    c.start(c.tap(tap), song(2));
    await flush();
    c.setGain(1, 0.5);
    expect(engine.song?.gains).toEqual([2, 1]);
  });

  it('a take over the song keeps its own level', async () => {
    engine.loudest = 0.5;
    c.start(c.tap(tap), song(undefined, { urls: ['voice', 'music', 'take'], gains: [1, 1, 1], songParts: 2 }));
    await flush();
    expect(engine.measured).toEqual([['voice', 'music']]);
    const g = SONG_PEAK / 0.5;
    expect(engine.song?.gains[2]).toBe(1);
    expect(engine.song?.gains[0]).toBeCloseTo(g);
    c.setGain(2, 0.5);
    expect(engine.song?.gains[2]).toBe(0.5);
  });
});

/* The Train tab: an exercise is the old app's ladder, its piano notes
   scheduled on the one clock, each retuned to its note and cut at its
   length; it ends when the last note does. */
describe('an exercise: piano notes on the one clock', () => {
  const ladder: Plan = {
    owner: 'ex:mum', countIn: 1.5, countBeats: 3,
    steps: [{ kind: 'song', urls: ['p60', 'p60', 'p64'], from: 0, gains: [0.8, 0.8, 0.8], starts: [0, 0.5, 1], rates: [1, 1.12, 1],
      lengths: [0.5, 0.5, 1], untilLast: true, listen: true, level: 1 }],
  };

  it('plays each note at its own rate and length, from when it begins, and listens', async () => {
    c.start(c.tap(tap), ladder);
    await flush();
    for (let i = 0; i < 3; i++) {
      env.endWaits();
      await flush();
    }
    expect(c.snapshot().state).toBe('running');
    expect(engine.song?.opts).toMatchObject({ starts: [0, 0.5, 1], rates: [1, 1.12, 1], lengths: [0.5, 0.5, 1], untilLast: true });
    expect(engine.song?.gains).toEqual([0.8, 0.8, 0.8]);
    expect(engine.measured).toEqual([]);           /* an exercise is not a song: no level measured */
    expect(c.snapshot().mic).toBe('open');
  });
});

describe('a song that loads after it was left', () => {
  it('never plays, and stops loading', async () => {
    engine.holdLoads = true;
    c.start(c.tap(tap), { owner: 'song:2', steps: [{ kind: 'song', urls: ['v', 'm'], from: 0, gains: [1, 1] }] });
    await flush();
    c.leave('screen');
    engine.finishLoads();
    await flush();
    engine.finishLoads();
    await flush();
    expect(engine.log.some((l) => l.startsWith('together:'))).toBe(false);
    expect(engine.log).toContain('load:v');
    expect(engine.log).not.toContain('load:m');      /* nothing more is fetched for it */
    expect(silentAndClosed()).toBe(true);
  });
});

describe('a song you sing along to', () => {
  const sing = (monitor = 0): Plan => ({
    owner: 'song:3',
    steps: [{ kind: 'song', urls: ['voice', 'music'], from: 5, gains: [1, 1], listen: true, monitor }],
  });
  const block = (end: number) => ({ samples: new Float32Array(4), end, sampleRate: 48000 });

  it('opens the mic first, then wakes the sound, then plays (RULEBOOK 4, Sound, Android 4)', async () => {
    engine.holdMic = true;
    c.start(c.tap(tap), sing());
    await flush();
    expect(c.snapshot().mic).toBe('opening');
    expect(engine.log).not.toContain('wake');
    expect(engine.sounding()).toBe(0);
    expect(c.snapshot().state).toBe('armed');        /* never said to play */
    engine.answerMic();
    await flush();
    const log = engine.log;
    expect(log.indexOf('opened')).toBeLessThan(log.indexOf('wake'));
    expect(log.indexOf('wake')).toBeLessThan(log.indexOf('together:voice+music@5'));
    expect(c.snapshot().mic).toBe('open');
    expect(engine.micOpen()).toBe(true);
    expect(c.snapshot().state).toBe('running');
  });

  it('a refused mic leaves the song playing, and says so', async () => {
    engine.micPlan = ['refused'];
    c.start(c.tap(tap), sing());
    await flush();
    expect(c.snapshot().mic).toBe('refused');
    expect(c.snapshot().state).toBe('running');
    expect(engine.sounding()).toBe(1);
  });

  it('hands on what the mic hears only while listening, and nothing after leaving', async () => {
    const heard: number[] = [];
    c.onMic((b) => heard.push(b.end));
    c.start(c.tap(tap), sing());
    await flush();
    engine.hear(block(1));
    c.leave('screen');
    engine.hear(block(2));
    expect(heard).toEqual([1]);
    expect(silentAndClosed()).toBe(true);
    engine.hear(block(3));                        /* even if the device still sends something */
    expect(heard).toEqual([1]);
  });

  it('dates what is heard in the song, taking the speaker\'s delay off the song', async () => {
    engine.latency = 0.12;
    c.start(c.tap(tap), sing());
    await flush();
    /* the song left at engine time 0 from 5 s in; heard 0.12 s later */
    expect(c.songTime(1.12)).toBeCloseTo(6);
    engine.clock = 2.12;
    expect(c.position()).toBeCloseTo(7);
  });

  it('a plain song does not ask for the mic', async () => {
    c.start(c.tap(tap), { owner: 'song:4', steps: [{ kind: 'song', urls: ['voice', 'music'], from: 0, gains: [1, 1] }] });
    await flush();
    expect(engine.log.some((l) => l.startsWith('openMic'))).toBe(false);
    expect(c.snapshot().mic).toBe('closed');
  });

  it('"Hear yourself" never sounds on a screen that only listens (the sound check)', async () => {
    c.start(c.tap(tap), soundCheck);
    await flush();
    engine.endNotes();
    await flush();
    expect(c.snapshot().mic).toBe('open');
    c.setMonitor(0.9);
    expect(engine.monitorGain).toBe(0);
  });

  it('"Hear yourself" switched on during the 3-2-1 sounds as the song starts (Robert, 22 Oct)', async () => {
    c.start(c.tap(tap), { ...sing(0), countIn: 3, countBeats: 3 });
    await flush();
    expect(c.snapshot().state).toBe('counting-in');
    c.setMonitor(0.7);
    for (let i = 0; i < 3; i++) {
      env.endWaits();
      await flush();
    }
    expect(c.snapshot().state).toBe('running');
    expect(engine.monitorGain).toBe(0.7);
  });

  it('"Hear yourself" switched on while the mic opens sounds as the song starts', async () => {
    engine.holdMic = true;
    c.start(c.tap(tap), sing(0));
    await flush();
    c.setMonitor(0.4);
    engine.answerMic();
    await flush();
    expect(c.snapshot().state).toBe('running');
    expect(engine.monitorGain).toBe(0.4);
  });

  it('"Hear yourself" changed while another app holds the mic still takes', async () => {
    engine.micPlan = ['held-open'];
    c.start(c.tap(tap), sing(0.2));
    await flush();
    expect(c.snapshot().mic).toBe('held');
    c.setMonitor(0.5);
    expect(engine.monitorGain).toBe(0.5);
  });

  it('"Hear yourself" sounds only while singing, and stops with everything else', async () => {
    c.setMonitor(0.5);
    expect(engine.monitorGain).toBe(0);
    c.start(c.tap(tap), sing(0.7));
    await flush();
    expect(engine.monitorGain).toBe(0.7);
    c.setMonitor(0.3);
    expect(engine.monitorGain).toBe(0.3);
    c.leave('hidden');
    expect(engine.monitorGain).toBe(0);
    c.setMonitor(0.9);
    expect(engine.monitorGain).toBe(0);
  });
});

describe('recording a take', () => {
  const sing = (over: Partial<{ record: boolean; loop: { start: number; end: number } }> = {}): Plan => ({
    owner: 'song:5',
    steps: [{ kind: 'song', urls: ['voice', 'music'], from: 10, gains: [1, 1], listen: true, record: over.record ?? true, loop: over.loop }],
  });
  /* a second of what the mic heard, ending at engine time `end` */
  const second = (end: number) => ({ samples: new Float32Array(48000).fill(0.1), end, sampleRate: 48000 });

  it('keeps what the mic hears, from where in the song it was heard, and ends with the session', async () => {
    engine.latency = 0.1;
    c.start(c.tap(tap), sing());
    await flush();
    engine.hear(second(1.6));             /* its first sample reached the mic at 0.6: the song at 10.5 */
    engine.hear(second(2.6));
    expect(c.take('song:5')).toBeNull();  /* still being made */
    c.leave('hidden');
    const t = c.take('song:5');
    expect(t).not.toBeNull();
    expect(t!.songAt).toBeCloseTo(10.5, 4);
    expect(t!.seconds).toBeGreaterThan(1.9);
    expect(t!.seconds).toBeLessThan(2.01);
    expect(c.snapshot().takes).toBe(1);
  });

  it('keeps nothing heard before the song, or after it ends', async () => {
    c.start(c.tap(tap), sing());
    await flush();
    engine.hear(second(-0.5));            /* before the song began */
    c.stop();
    engine.hear(second(3));
    expect(c.take('song:5')).toBeNull();
  });

  it('records only when asked, and not while a part repeats', async () => {
    c.start(c.tap(tap), sing({ record: false }));
    await flush();
    engine.hear(second(1.5));
    c.stop();
    expect(c.take('song:5')).toBeNull();
    c.start(c.tap(tap), sing({ loop: { start: 10, end: 20 } }));
    await flush();
    engine.hear(second(1.5));
    c.stop();
    expect(c.take('song:5')).toBeNull();
  });

  /* Free sing (1 Dec): no song, so a take is placed from when the session began */
  const free = (over: Partial<{ record: boolean; monitor: number }> = {}): Plan => ({
    owner: 'free', steps: [{ kind: 'listen', record: over.record ?? true, ...(over.monitor != null ? { monitor: over.monitor } : {}) }],
  });

  it('Free sing: a listening step keeps a take, placed from the moment it began running', async () => {
    engine.clock = 7;                     /* the sound's clock started long before Start */
    c.start(c.tap(tap), free());
    await flush();
    const s = c.snapshot().startedAt as number;
    expect(c.snapshot().state).toBe('running');
    engine.hear(second(s + 1.5));         /* its first sample reached the mic half a second in */
    engine.hear(second(s + 2.5));
    expect(c.take('free')).toBeNull();    /* still being made */
    c.stop();
    const t = c.take('free');
    expect(t).not.toBeNull();
    expect(t!.songAt).toBeCloseTo(0.5, 4);
    expect(t!.seconds).toBeGreaterThan(1.9);
    expect(t!.seconds).toBeLessThan(2.01);
  });

  it('Free sing: records only when asked, and keeps nothing heard before it began or after it ended', async () => {
    c.start(c.tap(tap), free({ record: false }));
    await flush();
    engine.hear(second((c.snapshot().startedAt as number) + 1.5));
    c.stop();
    expect(c.take('free')).toBeNull();
    c.start(c.tap(tap), free());
    await flush();
    const s = c.snapshot().startedAt as number;
    engine.hear(second(s - 0.5));          /* all of it before Start */
    c.stop();
    engine.hear(second(s + 3));
    expect(c.take('free')).toBeNull();
  });

  it('Free sing: Hear yourself plays the voice back while it listens, only when asked, and stops with it', async () => {
    c.start(c.tap(tap), free({ monitor: 0.7 }));
    await flush();
    expect(engine.monitorGain).toBe(0.7);
    c.setMonitor(0.3);
    expect(engine.monitorGain).toBe(0.3);
    c.stop();
    c.start(c.tap(tap), free());
    await flush();
    expect(engine.monitorGain).toBe(0);
    c.setMonitor(0.5);
    expect(engine.monitorGain).toBe(0);
  });

  it('gives a take only to its own screen, until it is dropped', async () => {
    c.start(c.tap(tap), sing());
    await flush();
    engine.hear(second(1.5));
    c.stop();
    expect(c.take('song:other')).toBeNull();
    expect(c.take('song:5')).not.toBeNull();
    c.dropTake();
    expect(c.take('song:5')).toBeNull();
  });
});

describe('sound is proved by its clock (RULEBOOK 4, Sound, Android)', () => {
  const song: Plan = { owner: 'song:7', steps: [{ kind: 'song', urls: ['voice', 'music'], from: 12, gains: [1, 1] }] };
  const sing: Plan = { owner: 'song:7', steps: [{ kind: 'song', urls: ['voice', 'music'], from: 12, gains: [1, 1], listen: true, monitor: 0.6 }] };

  it('wakes inside the tap when nothing listens', () => {
    c.start(c.tap(tap), song);
    expect(engine.log).toEqual(['wake']);
  });

  it('says nothing plays until the clock has proved it', async () => {
    engine.holdWake = true;
    c.start(c.tap(tap), song);
    await flush();
    expect(c.snapshot().state).toBe('armed');
    expect(engine.log.some((l) => l.startsWith('load:') || l.startsWith('together:'))).toBe(false);
    engine.answerWake();
    await flush();
    expect(c.snapshot().state).toBe('running');
  });

  it('sound that will not start: stops at once, says so, never claims to play', async () => {
    engine.wakePlan = [{ ok: false, why: 'blocked', tap: true }];
    const seen: string[] = [];
    c.subscribe((s) => seen.push(s.state));
    c.start(c.tap(tap), sing);
    await flush();
    expect(c.snapshot()).toMatchObject({ state: 'stopped', sound: 'blocked' });
    expect(seen).not.toContain('running');
    expect(silentAndClosed()).toBe(true);
    expect(engine.log.some((l) => l.startsWith('together:'))).toBe(false);
  });

  it('a tap that came too late for the phone asks for another tap', async () => {
    engine.wakePlan = [{ ok: false, why: 'blocked', tap: false }];
    c.start(c.tap(tap), song);
    await flush();
    expect(c.snapshot().sound).toBe('tap');
  });

  it('after a failed start, only the next tap rebuilds the sound; then it plays', async () => {
    engine.wakePlan = [{ ok: false, why: 'stalled', tap: true }];
    c.start(c.tap(tap), song);
    await flush();
    expect(c.snapshot().sound).toBe('stalled');
    expect(engine.wakes).toBe(1);                    /* nothing more by itself */
    c.start(c.tap(tap), song);
    await flush();
    expect(engine.log.filter((l) => l.startsWith('wake'))).toEqual(['wake', 'wake:rebuild']);
    expect(c.snapshot()).toMatchObject({ state: 'running', sound: null });
    c.stop();
    c.start(c.tap(tap), song);                       /* healthy again: no rebuild */
    await flush();
    expect(engine.log.filter((l) => l.startsWith('wake')).pop()).toBe('wake');
  });

  it('a clock that stops while playing is a stall: silence, said, and no rebuild until a tap', async () => {
    c.start(c.tap(tap), sing);
    await flush();
    engine.clock = 3.5;
    const at = c.position();
    engine.stall();
    expect(c.snapshot()).toMatchObject({ state: 'stopped', sound: 'stalled' });
    expect(silentAndClosed()).toBe(true);
    await flush();
    expect(engine.wakes).toBe(1);
    expect(at).toBeCloseTo(15.5);
    /* the tap: rebuilt, the mic opened again first, from where it froze */
    engine.log.length = 0;
    c.start(c.tap(tap), { ...sing, steps: [{ ...sing.steps[0], from: at as number } as Plan['steps'][number]] });
    await flush();
    expect(engine.log.slice(0, 3)).toEqual(['openMic:raw', 'opened', 'wake:rebuild']);
    expect(engine.song?.opts.from).toBeCloseTo(15.5);
    expect(engine.monitorGain).toBe(0.6);            /* Hear yourself, on the new sound */
  });

  it('a change of state while the sound wakes is left to the clock', async () => {
    engine.holdWake = true;
    c.start(c.tap(tap), song);
    await flush();
    engine.interrupt();
    expect(c.snapshot().state).toBe('armed');
    engine.answerWake();
    await flush();
    expect(c.snapshot().state).toBe('running');
    engine.interrupt();                              /* while playing: the phone took it */
    expect(c.snapshot()).toMatchObject({ state: 'stopped', why: 'interrupted' });
  });

  it('a song that will not load stops, and says so', async () => {
    engine.failLoads = true;
    const seen: string[] = [];
    c.subscribe((s) => seen.push(s.state));
    c.start(c.tap(tap), song);
    await flush();
    expect(c.snapshot()).toMatchObject({ state: 'stopped', sound: 'load' });
    expect(seen).not.toContain('running');
    expect(silentAndClosed()).toBe(true);
  });

  it('a stall when nothing plays is not this session\'s', async () => {
    c.start(c.tap(tap), song);
    c.stop();
    engine.stall();
    expect(c.snapshot().sound).toBe(null);
  });

  it('says plainly when another app has the mic, and records nothing then', async () => {
    engine.micPlan = ['held'];
    c.start(c.tap(tap), sing);
    await flush();
    expect(c.snapshot()).toMatchObject({ mic: 'held', state: 'running' });   /* the song still plays */
    c.stop();
    engine.micPlan = ['held-open'];
    c.start(c.tap(tap), sing);
    await flush();
    expect(c.snapshot().mic).toBe('held');
    c.stop();
    engine.micPlan = ['ok'];
    const heard: number[] = [];
    c.onMic((b) => heard.push(b.end));
    c.start(c.tap(tap), sing);
    await flush();
    engine.holdMicElsewhere(true);
    expect(c.snapshot().mic).toBe('held');
    engine.hear({ samples: new Float32Array(4), end: 1, sampleRate: 48000 });
    expect(heard).toEqual([]);
    engine.holdMicElsewhere(false);
    expect(c.snapshot().mic).toBe('open');
  });
});
