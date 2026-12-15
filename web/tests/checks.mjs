/* Checks shared by the browser tests, run inside the built app's page. */
import { allCopy } from '../src/core/copy.ts';

export const THEMES = ['dark', 'light'];

/** Lines on screen that do not come from core/copy (RULEBOOK 2.4). A line
    made from a template ("Ready to {at} of {of}") counts as from the copy;
    the singer's own words (a song title, marked data-user) are not checked. */
export async function strayWords(page) {
  const known = new Set();
  const templates = [];
  for (const { text } of allCopy()) {
    if (/\{\w+\}/.test(text)) {
      /* a line that is only blanks to fill ("{level}") would match any words at all: what fills it is checked as
         its own line of copy instead (Build 15: found when a stray line slipped through) */
      if (!text.replace(/\{\w+\}/g, '').trim()) continue;
      const esc = text.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
      templates.push(new RegExp('^' + esc.replace(/\\?\{\w+\\?\}/g, '.+') + '$'));
    } else known.add(text);
  }
  const lines = await page.eval(`(() => {
    const mine = [...document.querySelectorAll('[data-user]')];
    mine.forEach((e) => { e.dataset.was = e.style.display; e.style.display = 'none'; });
    const t = document.body.innerText;
    mine.forEach((e) => { e.style.display = e.dataset.was; });
    return t.split('\\n').map((s) => s.trim()).filter(Boolean);
  })()`);
  return lines.filter((l) => !known.has(l) && !templates.some((r) => r.test(l)));
}

/* Every visible word, icon and slider against what is behind it, and the
   voice bar against its track: at least 3:1 (RULEBOOK 3). Behind a
   gradient, the worst of its colours counts. Buttons must set their own
   background. */
function CONTRAST_SRC() {
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return [0, 0, 0, 0];
    const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1];
  };
  const lin = (x) => {
    x /= 255;
    return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const behind = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage.includes('gradient')) {
        return (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(parse);
      }
      const c = parse(cs.backgroundColor);
      if (c[3] > 0) return [c];
    }
    return [[255, 255, 255, 1]];
  };
  const worst = (fg, el) => Math.min(...behind(el).map((b) => ratio(fg, b)));
  const shown = (el) => {
    const s = getComputedStyle(el);
    return el.getClientRects().length > 0 && s.visibility === 'visible' && s.display !== 'none' && Number(s.opacity) > 0;
  };
  const name = (el) => el.closest('button')?.getAttribute('aria-label') || el.getAttribute('aria-label') || el.id || el.parentElement.textContent.trim().slice(0, 20);
  const pairs = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!shown(el)) continue;
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (ownText || el.tagName.toLowerCase() === 'svg') {
      const fg = parse(getComputedStyle(el).color);
      pairs.push({ what: ownText ? '"' + el.textContent.trim().slice(0, 30) + '"' : 'icon in ' + name(el), ratio: worst(fg, el) });
    }
    if (el.matches('input[role=switch]')) {
      /* a switch draws itself: its outline when off, its fill when on */
      const st = getComputedStyle(el);
      pairs.push({ what: 'switch ' + name(el), ratio: worst(parse(el.checked ? st.backgroundColor : st.borderTopColor), el.parentElement) });
    } else if (el.matches('input[type=range], input[type=checkbox]')) {
      pairs.push({ what: 'control ' + name(el), ratio: worst(parse(getComputedStyle(el).accentColor), el.parentElement) });
    }
  }
  const meter = document.querySelector('[role=meter]');
  if (meter && shown(meter)) {
    pairs.push({ what: 'voice bar on its track', ratio: ratio(parse(getComputedStyle(meter.firstElementChild).backgroundColor), parse(getComputedStyle(meter).backgroundColor)) });
  }
  const unsetButtons = [...document.querySelectorAll('button')]
    .filter((b) => {
      if (!shown(b)) return false;
      const cs = getComputedStyle(b);
      return parse(cs.backgroundColor)[3] < 1 && !cs.backgroundImage.includes('gradient');
    })
    .map((b) => b.getAttribute('aria-label') || b.textContent.trim());
  return { pairs, unsetButtons };
}

export const CONTRAST = '(' + CONTRAST_SRC.toString() + ')()';

/* The look (Robert, 15 Dec, Build 17; web/docs/screens.md "Look (15 Dec)"), measured on the screen in view:
   - grads: everything the gradient is drawn on (an element, or its ring drawn by ::after), each sorted into what
     the look allows: main (the one main button), xp (the XP bar's fill), tab (the active tab's icon), ring (your
     picture in the top corner), switch (a switch's chosen side, an outline only); anything else is "other"
   - switches: each switch's chosen side: its fill, whether it has a gradient fill, and the colour of its outline
   - edges: cards and rows whose edge is a colour (not the neutral --line or --line-strong)
   - low: words under 4.5 to 1 and icons or controls under 3 to 1 against what is behind them (the worst colour
     of a gradient counts) */
function LOOK_SRC() {
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return [0, 0, 0, 0];
    const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1];
  };
  const lin = (x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  /* what is behind: the first solid or gradient background going up; a gradient laid over with a veil is mixed */
  const behind = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage.includes('gradient')) {
        const cols = (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(parse);
        const veil = cols.filter((c) => c[3] < 1);
        const solid = cols.filter((c) => c[3] === 1);
        return solid.map((c) => veil.reduce((acc, v) => acc.map((x, i) => (i < 3 ? x * (1 - v[3]) + v[i] * v[3] : 1)), c));
      }
      const c = parse(cs.backgroundColor);
      if (c[3] > 0) return [c];
    }
    return [[255, 255, 255, 1]];
  };
  const shown = (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect();
    return el.getClientRects().length > 0 && s.visibility === 'visible' && s.display !== 'none' && Number(s.opacity) > 0.5 && r.bottom > 0 && r.top < innerHeight; };
  const say = (el) => (el.id ? '#' + el.id : '') + '.' + String(el.className || el.tagName).split(' ')[0] + ' "' + (el.textContent || '').trim().slice(0, 24) + '"';
  const grads = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!shown(el)) continue;
    const own = getComputedStyle(el).backgroundImage.includes('gradient');
    const ring = getComputedStyle(el, '::after').backgroundImage.includes('gradient') && getComputedStyle(el, '::after').content !== 'none';
    if (!own && !ring) continue;
    let kind = 'other';
    if (own && el.matches('.btn:not(.btn-quiet), .play') && !el.closest('nav')) kind = 'main';
    else if (own && el.matches('.xp-bar span')) kind = 'xp';
    else if (own && el.matches('.tab[aria-current="page"] .tab-icon')) kind = 'tab';
    else if (ring && !own && el.matches('#go-profile .avatar')) kind = 'ring';
    else if (ring && !own && el.matches('[role="tab"][aria-selected="true"]')) kind = 'switch';
    grads.push({ kind, what: say(el) });
  }
  const switches = [...document.querySelectorAll('[role="tab"][aria-selected="true"]')].filter(shown).map((el) => {
    const cs = getComputedStyle(el), after = getComputedStyle(el, '::after');
    return { what: say(el), fill: cs.backgroundColor, gradientFill: cs.backgroundImage.includes('gradient'), box: cs.boxShadow,
      outline: after.content !== 'none' ? after.backgroundImage.includes('gradient') ? 'gradient' : after.backgroundColor : 'none',
      card: getComputedStyle(document.documentElement).getPropertyValue('--card').trim() };
  });
  const root = getComputedStyle(document.documentElement);
  const tmp = document.createElement('i'); document.body.append(tmp);
  const asRgb = (v) => { tmp.style.color = root.getPropertyValue(v).trim(); return getComputedStyle(tmp).color; };
  const neutral = [asRgb('--line'), asRgb('--line-strong')];
  tmp.remove();
  const edges = [...document.querySelectorAll('.card, .cat-card, .ex-row, .lib-row, .cs-row, .parts-row, .song-row, .door, .take-hear, .drag-row, .talk-msg, .btn-row')]
    .filter(shown).flatMap((el) => {
      const cs = getComputedStyle(el);
      return ['Top', 'Right', 'Bottom', 'Left'].filter((s) => parseFloat(cs['border' + s + 'Width']) > 0 && parse(cs['border' + s + 'Color'])[3] > 0 && !neutral.includes(cs['border' + s + 'Color']))
        .map((s) => say(el) + ' ' + s.toLowerCase() + ' ' + cs['border' + s + 'Color']);
    });
  const low = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!shown(el)) continue;
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (ownText || el.tagName.toLowerCase() === 'svg') {
      const r = Math.min(...behind(el).map((b) => ratio(parse(getComputedStyle(el).color), b)));
      const need = ownText ? 4.5 : 3;
      if (r < need) low.push((ownText ? 'words ' : 'icon ') + say(el) + ' ' + r.toFixed(2));
    }
    if (el.matches('input[role=switch]')) {
      const st = getComputedStyle(el); const r = Math.min(...behind(el.parentElement).map((b) => ratio(parse(el.checked ? st.backgroundColor : st.borderTopColor), b)));
      if (r < 3) low.push('switch ' + say(el) + ' ' + r.toFixed(2));
    }
  }
  /* every box to type in or pick from: the app's own box, big enough to tap (Build 17, from the pictures: three on Duo
     or family and Demos were the browser's plain grey boxes, under 44 tall) */
  const boxes = [...document.querySelectorAll('main input, main select, main textarea')].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !['checkbox', 'radio', 'range', 'hidden', 'file'].includes(el.type);
  }).filter((el) => { const cs = getComputedStyle(el); return el.getBoundingClientRect().height < 43.5 || parseFloat(cs.borderTopWidth) < 1 || parseFloat(cs.borderTopLeftRadius) < 4; })
    .map((el) => say(el) + ' ' + Math.round(el.getBoundingClientRect().height) + ' tall');
  return { grads, switches, edges, low, boxes, screen: document.querySelector('main')?.dataset.screen ?? location.hash };
}
export const LOOK = '(' + LOOK_SRC.toString() + ')()';
