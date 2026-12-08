/* Big build 8, Part 10: the minimal-screens pass, report only. Opens every
   screen of the built app at phone size (390 wide), signed out, with a range
   kept, and counts what a person meets: the words shown and the things to
   tap. Also flags any choice group with more than four choices (the
   four-choices rule) and any line of more than eight words (the plain,
   short lines rule; lessons and the exercise "About" text are prose by
   design and counted apart). Prints the screens wordiest first, as JSON
   lines and a table. Changes nothing.
   Run: node scripts/screens-report.mjs */
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from '../tests/chrome.mjs';
import { serve } from '../tests/harness.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const { ROUTES } = await import('../src/shell/router.ts');
const EXTRA = ['/train/ex/mum', '/train/ex/match', '/train/ex/hiss', '/train/cat/tone', '/learn/voice', '/learn/lesson/onset', '/profile/level/2', '/sing/part/x'];
const routes = [...ROUTES.filter((r) => !r.includes('delete')), ...EXTRA];

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({});
const { page } = env;
let loads = 0;
const rows = [];
for (const r of routes) {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + r);
  await page.waitFor(`!!document.querySelector('main h1') || !!document.querySelector('main button')`, 8000);
  await sleep(700);
  const got = await page.eval(`(() => {
    const main = document.querySelector('main') || document.body;
    const visible = (el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    const prose = (el) => !!el.closest('.lesson-body, #ex-about, .ex-about, details, .ex-steps');
    const text = [...main.querySelectorAll('h1,h2,h3,p,li,button,label,span,legend,summary,a')].filter((el) => visible(el) && !el.querySelector('h1,h2,h3,p,li,button,label,span,legend,summary,a'))
      .map((el) => ({ t: (el.textContent || '').trim(), prose: prose(el) })).filter((x) => x.t);
    const words = (s) => s.split(/\\s+/).filter(Boolean).length;
    const taps = [...main.querySelectorAll('button,a,input,select,textarea,[role=radio],[role=switch]')].filter(visible).length;
    const groups = [...main.querySelectorAll('[role=radiogroup], .choices')].filter(visible).map((g) => g.querySelectorAll('button,[role=radio]').length);
    const long = text.filter((x) => !x.prose && words(x.t) > 8).map((x) => x.t.slice(0, 90));
    return { words: text.filter((x) => !x.prose).reduce((s, x) => s + words(x.t), 0), prose: text.filter((x) => x.prose).reduce((s, x) => s + words(x.t), 0), taps,
      overFour: groups.filter((n) => n > 4), long, h1: document.querySelector('main h1')?.textContent ?? '' };
  })()`);
  rows.push({ route: r, ...got });
}
await env.close();
server.close();
rows.sort((a, b) => b.words + b.prose - (a.words + a.prose));
for (const x of rows) console.log(JSON.stringify(x));
console.log('\nscreen | words (lines) | words (prose) | things to tap | choice groups over 4 | lines over 8 words');
for (const x of rows) console.log(`${x.route} | ${x.words} | ${x.prose} | ${x.taps} | ${x.overFour.join(',') || '-'} | ${x.long.length}`);
