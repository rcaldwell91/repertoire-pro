import { describe, expect, it } from 'vitest';
import { fileNameOf } from './download';

describe('a downloaded take is named plainly (3 Dec)', () => {
  const at = Date.UTC(2026, 11, 3, 18, 0);
  it('song and day, with the right ending', () => {
    expect(fileNameOf({ songTitle: 'All of Me', created: at }, 'audio/wav')).toBe('All of Me 2026-12-03.wav');
    expect(fileNameOf({ songTitle: 'All of Me', created: at }, 'audio/webm;codecs=opus')).toBe('All of Me 2026-12-03.webm');
  });
  it('no characters a phone cannot save', () => {
    expect(fileNameOf({ songTitle: 'A/B: "C"?', created: at }, 'audio/mp4')).toBe('A B C 2026-12-03.m4a');
    expect(fileNameOf({ songTitle: '', created: at }, '')).toBe('Take 2026-12-03.wav');
  });
});
