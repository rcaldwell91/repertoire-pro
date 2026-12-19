import { describe, expect, it } from 'vitest';
import { cleanSongName } from './songname';

/* Robert, 10 Dec (Build 13): a new song's name is its file name cleaned up */
describe('a new song\'s name', () => {
  it('drops the downloader, video codes, bit rates, numbers and copy marks', () => {
    expect(cleanSongName('YTDown.com YouTube Media Adele - Someone Like You dQw4w9WgXcQ 009 128k (1).mp3')).toBe('Adele - Someone Like You');
    expect(cleanSongName('YTDown.com_YouTube_Media_Jolene_009_128k (1).mp3')).toBe('Jolene');
    expect(cleanSongName('03 - Defying Gravity.mp3')).toBe('Defying Gravity');
    expect(cleanSongName('Hallelujah (Official Video) [dQw4w9WgXcQ].m4a')).toBe('Hallelujah');
    expect(cleanSongName('My Song - Copy (2).wav')).toBe('My Song');
    expect(cleanSongName('Jolene 320kbps.mp3')).toBe('Jolene');
  });
  it('keeps the words of a title, numbers inside it included', () => {
    expect(cleanSongName('22 Taylor Swift.mp3')).toBe('22 Taylor Swift');
    expect(cleanSongName('Seasons of Love.mp3')).toBe('Seasons of Love');
    expect(cleanSongName('Take 5 live.mp3')).toBe('Take 5 live');
    expect(cleanSongName('99 Luftballons.mp3')).toBe('99 Luftballons');
  });
  it('Robert\'s file keeps every word, its dashes as spaces (Build 20)', () => {
    expect(cleanSongName('YTDown.com_YouTube_Media_1XHXezdnL0A_10-Minute-Daily-VOCAL-WORKOUT-Vocal-Exercise-subtitles_008_128k.m4a'))
      .toBe('10 Minute Daily VOCAL WORKOUT Vocal Exercise subtitles');
    expect(cleanSongName('my_song-title_take-2.mp3')).toBe('my song title take 2');
  });
  it('takes only real video codes: a run of words of the same length never', async () => {
    const { isVideoCode } = await import('./songname');
    expect(['1XHXezdnL0A', 'dQw4w9WgXcQ', '[dQw4w9WgXcQ]'].map(isVideoCode)).toEqual([true, true, true]);
    expect(['Daily-VOCAL', 'Hello-World', 'Take-5-live', 'subtitles01', 'Subtitles01', 'Luftballons', 'Mamma-Mia-2'].map(isVideoCode)).toEqual([false, false, false, false, false, false, false]);
  });
  it('never leaves a song without a name', () => {
    expect(cleanSongName('(1).mp3')).toBe('(1)');
    expect(cleanSongName('YTDown.com YouTube Media 009 128k (1).mp3')).toBe('YTDown.com YouTube Media 009 128k (1)');
  });
});
