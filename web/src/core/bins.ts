/* Every exercise's bin and sub-group (Robert, Big build 6, Part 7), as his
   list gives them. Tags only: the groups on screen (core/exercises'
   categories) are unchanged. 61 of his names are the app's names exactly;
   two match only once punctuation is ignored, and are tagged as listed here
   for Robert to confirm: "Humming M N NG" (the app: "Humming: M, N, NG")
   and "Gee or Kee" (the app: "Gee (or Kee)"). */

export type Bin = 'Warm-ups' | 'Foundations' | 'Skills';
export interface BinTag {
  readonly bin: Bin;
  readonly sub: string;
}

const LIST: ReadonlyArray<readonly [Bin, string, readonly string[]]> = [
  ['Warm-ups', 'Warm-ups', ['posture', 'neckrelease', 'tensioncheck', 'restnote', 'liptrill', 'buzz', 'raspberry', 'tonguetrill', 'straw', 'cheekpuffs',
    'chewhum', 'hum', 'tonguefwd', 'siren']],
  ['Foundations', 'Breath', ['hiss', 'farinelli', 'pulses', 'sustain', 'vfe']],
  ['Foundations', 'Clean starts', ['mum', 'gee', 'staccato']],
  ['Foundations', 'Registers', ['noo', 'wah', 'descend', 'goo', 'guh']],
  ['Foundations', 'Pitch', ['match', 'holdnote', 'threestep']],
  ['Foundations', 'Ear', ['interval', 'matchtone']],
  ['Foundations', 'Tone', ['mee', 'tongueout', 'yawnsigh']],
  ['Foundations', 'Vowels', ['vowels']],
  ['Foundations', 'Words', ['loo', 'laga', 'blah', 'redleather', 'uniqueny', 'peterpiper', 'lipstongue', 'pops', 'tonguetip']],
  ['Foundations', 'Range', ['rangecheck']],
  ['Skills', 'Runs and riffs', ['threerun', 'run5', 'minor5', 'penta', 'chrom', 'turns', 'ninetone', 'bends']],
  ['Skills', 'Range extension', ['octleap', 'bwoop', 'octrep', 'arp19']],
  ['Skills', 'Dynamics', ['messa', 'tonguecresc']],
  ['Skills', 'Mix and safe belting', ['nay']],
  ['Skills', 'Twang and brightness', ['brighta']],
  ['Skills', 'Vibrato', ['vibrato']],
  /* drafts for Ja Ronn (Big build 8, Part 9) */
  ['Skills', 'Harmony', ['harm3', 'harm5']],
];

export const BINS: Readonly<Record<string, BinTag>> = Object.fromEntries(LIST.flatMap(([bin, sub, ids]) => ids.map((id) => [id, { bin, sub }])));

/** an exercise's bin and sub-group */
export const binOf = (id: string): BinTag | undefined => BINS[id];
