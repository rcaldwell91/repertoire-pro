/* A new song's name from its file's name, cleaned up (Robert, 10 Dec, Build 13: songs added from his phone were named
   like "YTDown.com YouTube Media 009 128k (1).mp3"). Drops the downloader's name, video codes, bit rates, track
   numbers and copy marks; keeps the words. The singer can still change it before saving and rename it later. */

/** downloader and site names that end up in file names */
const SITES = /\b(ytdown(\.com)?|y2mate(\.com)?|savefrom(\.net)?|ssyoutube(\.com)?|yt1s(\.com)?|ytmp3(\.cc)?|mp3juices?|onlymp3|youtube\s*media|youtube|official\s*(music\s*)?(video|audio)|lyrics?\s*video|audio\s*only|hq|hd|4k)\b/gi;
/** bit rates and formats: 128k, 320kbps, 44.1khz, mp3, m4a */
const RATES = /\b\d{2,3}\s*k(bps)?\b|\b\d{2}(\.\d)?\s*khz\b|\b(mp3|m4a|aac|wav|flac|ogg|opus|webm|mp4)\b/gi;
/** a video code: one whole piece of the name (between spaces or underscores, brackets aside), 11 characters of letters,
    digits, - or _, with a digit, a capital and a small letter in it, as video sites make them (1XHXezdnL0A). Build 20:
    the old pattern took any 11-character run with a dash in it for a code, so "Daily-VOCAL" (5 + 1 + 5) was dropped
    from "10-Minute-Daily-VOCAL-WORKOUT"; a run of words is never a code now. */
export function isVideoCode(piece: string): boolean {
  const p = piece.replace(/^[[(]|[\])]$/g, '');
  if (!/^[A-Za-z0-9_-]{11}$/.test(p) || !/\d/.test(p) || !/[A-Z]/.test(p) || !/[a-z]/.test(p)) return false;
  /* words joined by dashes (Take-5-live), and a word with a number after it (Subtitles01), are words */
  if (/[-_]/.test(p) && p.split(/[-_]+/).every((w) => /^[A-Za-z][a-z]*$|^[A-Z]+$|^\d+$/.test(w))) return false;
  return !/^[A-Z]?[a-z]+\d+$/.test(p);
}
/** copy marks: (1), [2], " - Copy", "copy 3" */
const COPIES = /\(\d+\)|\[\d+\]|\s-\s*copy(\s*\d+)?\b|\bcopy\s*\d*$/gi;

export function cleanSongName(fileName: string): string {
  let t = fileName.replace(/\.[a-z0-9]{1,5}$/i, '');
  /* video codes first, as whole pieces, before anything else is split apart */
  t = t.split(/[\s_]+/).filter((p) => !isVideoCode(p)).join(' ');
  t = t.replace(COPIES, ' ');
  /* Build 20 (Robert, 18 Dec): dashes joining words are spaces ("10-Minute-Daily" is "10 Minute Daily"); a dash between
     spaces stays, as it parts a singer from a title ("Adele - Someone Like You") */
  t = t.replace(/(\S)-+(?=\S)/g, '$1 ').replace(/(\S)-+(?=\s|$)/g, '$1').replace(/(^|\s)-+(?=\S)/g, '$1');
  t = t.replace(SITES, ' ').replace(RATES, ' ');
  /* download and track numbers: zero-led ones like 009 or 01 anywhere, and a leading "3 - " or "12. "; a number that is
     part of a title (22, Take 5, 99 Luftballons) stays */
  t = t.replace(/(^|\s)0\d{1,3}(?=\s|$)/g, ' ').replace(/^\s*\d{1,2}\s*[-.]\s+/, '');
  /* brackets left empty, and dashes, dots or pipes left at the ends */
  t = t.replace(/[([]\s*[)\]]/g, ' ').replace(/\s+/g, ' ').trim();
  t = t.replace(/^[-–—|.:,\s]+|[-–—|.:,\s]+$/g, '').trim();
  return t || fileName.replace(/\.[a-z0-9]{1,5}$/i, '').trim() || fileName;
}

/* ---- Build 22 (Robert, 21 Dec): names added before Build 20 still show the raw file name ("10-Minute- -WORKOUT-Vocal-
   Exercise-subtitles"). Each stored name is cleaned again with today's rules, but only when it is exactly what an
   older version of the app made from the file by itself; a name the person typed is never touched. ---- */

/** Build 13 to Build 19's cleaning, kept only to recognize the names it made (its video-code pattern dropped words) */
const OLD_CODES = /[[(]?\b(?=[A-Za-z0-9_-]{11}\b)(?=[^\s]*[0-9_-])[A-Za-z0-9_-]{11}\b[\])]?/g;
function build13Name(fileName: string): string {
  let t = fileName.replace(/\.[a-z0-9]{1,5}$/i, '');
  t = t.replace(/[_]+/g, ' ');
  t = t.replace(SITES, ' ').replace(RATES, ' ').replace(OLD_CODES, ' ').replace(COPIES, ' ');
  t = t.replace(/(^|\s)0\d{1,3}(?=\s|$)/g, ' ').replace(/^\s*\d{1,2}\s*[-.]\s+/, '');
  t = t.replace(/[([]\s*[)\]]/g, ' ').replace(/\s+/g, ' ').trim();
  t = t.replace(/^[-–—|.:,\s]+|[-–—|.:,\s]+$/g, '').trim();
  return t || fileName.replace(/\.[a-z0-9]{1,5}$/i, '').trim() || fileName;
}
/** before Build 13: no extension, underscores as spaces */
function firstName(fileName: string): string {
  const t = fileName.replace(/\.[a-z0-9]{1,5}$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
  return t || fileName;
}

/** The name a stored song should have now: today's cleaning when its name is one an older app made by itself, else
    unchanged (null). Never for a name the person typed (named), or one that already matches. */
export function recleanName(s: { readonly title: string; readonly fileName: string; readonly named?: boolean }): string | null {
  if (s.named || !s.fileName) return null;
  const now = cleanSongName(s.fileName);
  if (s.title === now) return null;
  const made = [build13Name(s.fileName), firstName(s.fileName), s.fileName];
  return made.includes(s.title) ? now : null;
}
