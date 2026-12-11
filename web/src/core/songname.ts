/* A new song's name from its file's name, cleaned up (Robert, 10 Dec, Build 13: songs added from his phone were named
   like "YTDown.com YouTube Media 009 128k (1).mp3"). Drops the downloader's name, video codes, bit rates, track
   numbers and copy marks; keeps the words. The singer can still change it before saving and rename it later. */

/** downloader and site names that end up in file names */
const SITES = /\b(ytdown(\.com)?|y2mate(\.com)?|savefrom(\.net)?|ssyoutube(\.com)?|yt1s(\.com)?|ytmp3(\.cc)?|mp3juices?|onlymp3|youtube\s*media|youtube|official\s*(music\s*)?(video|audio)|lyrics?\s*video|audio\s*only|hq|hd|4k)\b/gi;
/** bit rates and formats: 128k, 320kbps, 44.1khz, mp3, m4a */
const RATES = /\b\d{2,3}\s*k(bps)?\b|\b\d{2}(\.\d)?\s*khz\b|\b(mp3|m4a|aac|wav|flac|ogg|opus|webm|mp4)\b/gi;
/** an 11-character video code (letters, digits, - or _ with at least one digit or capital mid-word), in brackets or alone */
const CODES = /[[(]?\b(?=[A-Za-z0-9_-]{11}\b)(?=[^\s]*[0-9_-])[A-Za-z0-9_-]{11}\b[\])]?/g;
/** copy marks: (1), [2], " - Copy", "copy 3" */
const COPIES = /\(\d+\)|\[\d+\]|\s-\s*copy(\s*\d+)?\b|\bcopy\s*\d*$/gi;

export function cleanSongName(fileName: string): string {
  let t = fileName.replace(/\.[a-z0-9]{1,5}$/i, '');
  t = t.replace(/[_]+/g, ' ');
  t = t.replace(SITES, ' ').replace(RATES, ' ').replace(CODES, ' ').replace(COPIES, ' ');
  /* download and track numbers: zero-led ones like 009 or 01 anywhere, and a leading "3 - " or "12. "; a number that is
     part of a title (22, Take 5, 99 Luftballons) stays */
  t = t.replace(/(^|\s)0\d{1,3}(?=\s|$)/g, ' ').replace(/^\s*\d{1,2}\s*[-.]\s+/, '');
  /* brackets left empty, and dashes, dots or pipes left at the ends */
  t = t.replace(/[([]\s*[)\]]/g, ' ').replace(/\s+/g, ' ').trim();
  t = t.replace(/^[-–—|.:,\s]+|[-–—|.:,\s]+$/g, '').trim();
  return t || fileName.replace(/\.[a-z0-9]{1,5}$/i, '').trim() || fileName;
}
