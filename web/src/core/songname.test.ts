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
  it('never leaves a song without a name', () => {
    expect(cleanSongName('(1).mp3')).toBe('(1)');
    expect(cleanSongName('YTDown.com YouTube Media 009 128k (1).mp3')).toBe('YTDown.com YouTube Media 009 128k (1)');
  });
});
