import { describe, expect, it } from 'vitest';
import { fitsCapsNow, MAX_BYTES } from './limits';
import { cleanSongName, recleanName } from './songname';
import { songLine } from './song';

/* Build 22 (Robert, 21 Dec), part 1: a song turned down under the old 10-minute cap, and names from before Build 20. */
const ROBERT = 'YTDown.com_YouTube_Media_1XHXezdnL0A_10-Minute-Daily-VOCAL-WORKOUT-Vocal-Exercise-subtitles_008_128k.m4a';

describe('a song marked too long under an older cap', () => {
  it('a 10:16 song fits today (15 minutes)', () => {
    expect(fitsCapsNow(12_000_000, 616)).toBe(true);
    expect(fitsCapsNow(12_000_000, 600)).toBe(true);
  });
  it('a song truly over today stays too long', () => {
    expect(fitsCapsNow(12_000_000, 901)).toBe(false);
    expect(fitsCapsNow(MAX_BYTES + 1, 300)).toBe(false);
  });
  it('an unknown length is measured, not guessed', () => {
    expect(fitsCapsNow(12_000_000, undefined)).toBeNull();
  });
  it('too-long itself still has no Try again (it needs a different file): only the recheck frees it', () => {
    expect(songLine({ state: 'problem', full: false, first30: false, problem: 'too-long' }, null).action).toBeNull();
    expect(songLine({ state: 'new', full: false, first30: false }, null).action).toBe('split');
  });
});

describe('names made by an older app are cleaned again; typed names never', () => {
  it("Robert's workout: the Build 13 name is cleaned with every word kept", () => {
    const now = cleanSongName(ROBERT);
    expect(now).toBe('10 Minute Daily VOCAL WORKOUT Vocal Exercise subtitles');
    expect(recleanName({ title: '10-Minute- -WORKOUT-Vocal-Exercise-subtitles', fileName: ROBERT })).toBe(now);
  });
  it('a name from before Build 13 (underscores as spaces) is cleaned too', () => {
    expect(recleanName({ title: 'YTDown.com YouTube Media 1XHXezdnL0A 10-Minute-Daily-VOCAL-WORKOUT-Vocal-Exercise-subtitles 008 128k', fileName: ROBERT }))
      .toBe('10 Minute Daily VOCAL WORKOUT Vocal Exercise subtitles');
  });
  it('a typed name is never touched, even one that looks raw', () => {
    expect(recleanName({ title: 'My workout', fileName: ROBERT })).toBeNull();
    expect(recleanName({ title: '10-Minute- -WORKOUT-Vocal-Exercise-subtitles', fileName: ROBERT, named: true })).toBeNull();
  });
  it('a name already clean is left, so running twice changes nothing', () => {
    expect(recleanName({ title: cleanSongName(ROBERT), fileName: ROBERT })).toBeNull();
    expect(recleanName({ title: 'Someone Like You', fileName: 'Someone_Like_You.mp3' })).toBeNull();
  });
});
