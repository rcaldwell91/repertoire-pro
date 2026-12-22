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
  /* a text link (Build 18: "More about this" and Skip are small links, not buttons) is drawn as words on the page:
     its words are held to the contrast line against the page, and it needs no fill of its own */
  for (const b of document.querySelectorAll('button.text-link')) {
    if (!shown(b)) continue;
    pairs.push({ what: b.textContent.trim(), ratio: ratio(parse(getComputedStyle(b).color), parse(getComputedStyle(document.body).backgroundColor)) });
  }
  const unsetButtons = [...document.querySelectorAll('button')]
    .filter((b) => {
      if (!shown(b) || b.classList.contains('text-link')) return false;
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
      /* large words (bold at 18.66 px or more, or 24 px or more) are held to 3 to 1, the large-text line (Build 21) */
      const fs = parseFloat(getComputedStyle(el).fontSize), fw = Number(getComputedStyle(el).fontWeight) || 400;
      const large = fs >= 24 || (fw >= 700 && fs >= 18.66);
      const need = ownText ? (large ? 3 : 4.5) : 3;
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
    return r.width > 0 && r.height > 0 && !['checkbox', 'radio', 'range', 'hidden', 'file'].includes(el.type) &&
      /* a see-through picker laid over the app's own box (the date box, Build 18): the box is what shows */
      !(+getComputedStyle(el).opacity < 0.05 && el.parentElement?.classList.contains('input'));
  }).filter((el) => { const cs = getComputedStyle(el); return el.getBoundingClientRect().height < 43.5 || parseFloat(cs.borderTopWidth) < 1 || parseFloat(cs.borderTopLeftRadius) < 4; })
    .map((el) => say(el) + ' ' + Math.round(el.getBoundingClientRect().height) + ' tall');
  /* a button still in the browser's own look (Build 20, 19 Dec: the edit screen's parts were plain grey chips) */
  const plain = [...document.querySelectorAll('main button, #assistant button')].filter((el) => {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && (cs.borderTopStyle === 'outset' || /^rgb\((239|240), (239|240), (239|240)\)$/.test(cs.backgroundColor));
  }).map((el) => say(el));
  /* Build 21, Part 4, item 1: every main button's words, measured at the gradient's darkest point */
  const mainWords = [...document.querySelectorAll('.btn:not(.btn-quiet):not(.btn-danger):not(.btn-coach), .play')].filter((el) => shown(el) && getComputedStyle(el).backgroundImage.includes('gradient') && (el.textContent || '').trim())
    .map((el) => { const cs = getComputedStyle(el); return { what: say(el), ratio: +Math.min(...behind(el).map((b) => ratio(parse(cs.color), b))).toFixed(2), px: +parseFloat(cs.fontSize).toFixed(1), weight: Number(cs.fontWeight) }; });
  return { grads, switches, edges, low, boxes, plain, mainWords, screen: document.querySelector('main')?.dataset.screen ?? location.hash };
}
export const LOOK = '(' + LOOK_SRC.toString() + ')()';

/* The stricter button count (Build 18, Part 3, item 4), run inside the page. Every button-shaped thing counts: anything
   tappable at least 36 tall with a fill, an outline or a gradient, list rows included. A screen fails when:
     - main: more than one thing looks like a main button (a gradient, or full width and filled). Build 19, Part 3:
       "filled" is a fill that shows against what is behind it (a colour, or at least 1.25 to 1 from the background
       behind it), not only a colour; and a list of choices may repeat: a full-width filled row is a choice, not a main
       button, when it sits in a marked list (ul, ol, or role list, listbox, radiogroup or menu) beside at least one
       alike row (the same kind of element, the same first class, the same width). Anything else full width and filled
       is a main button, and a gradient always is, in a list or not.
     - underCanta: anything tappable sits under Ask Canta at any scroll position: seen beside it in its strip (the strip
       is not solid), pinned (sticky or fixed) behind its strip, or still behind it at the bottom of the page (the room
       left at the bottom is too small)
     - firstScreen: the main button isn't on the first screen without scrolling (above Ask Canta and the tab bar)
     - Build 20: a big button beside the main button (44 tall, over half the width, filled or outlined) is a second main one
     - Build 21: pinnedUnder: anything tappable seen under a pinned bar at any scroll position
   It scrolls the page through and back to the top. */
async function BUTTONS_SRC() {
  const rgba = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const v = m[1].split(',').map((x) => parseFloat(x)); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
  const colourful = (c) => { const v = rgba(c); if (!v || v.a < 0.5) return false; const mx = Math.max(v.r, v.g, v.b) / 255, mn = Math.min(v.r, v.g, v.b) / 255;
    const l = (mx + mn) / 2; const s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1)); return s > 0.25 && l > 0.15 && l < 0.92; };
  const filled = (c) => { const v = rgba(c); return !!v && v.a > 0.04; };
  const shown = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
  const main = document.querySelector('main') || document.body;
  /* 19 Dec: inside a folded section that is closed, nothing can be seen or tapped but its title */
  const folded = (e) => { const d = e.closest('details'); return !!d && !d.open && !e.closest('summary'); };
  const off = (e) => !!e.closest('nav, #canta-dock, #assistant, #tour, [aria-hidden="true"], .tabs') || folded(e);
  const tappable = () => [...main.querySelectorAll('button, a[href], [role="button"], [role="switch"], [role="tab"], [role="radio"], summary, input[type="button"], input[type="submit"], select, label.btn, label.btn-row')]
    .filter((e) => shown(e) && !off(e));
  const shape = (e) => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
    const grad = /gradient/.test(cs.backgroundImage);
    const outline = ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(cs['border' + s + 'Width']) > 0 && filled(cs['border' + s + 'Color']));
    return { grad, fill: filled(cs.backgroundColor), colour: colourful(cs.backgroundColor), outline, h: r.height, w: r.width }; };
  const pinned = (e) => { for (let n = e; n && n !== main && n !== document.body; n = n.parentElement) { const p = getComputedStyle(n).position; if (p === 'sticky' || p === 'fixed') return true; } return false; };
  const width = main.getBoundingClientRect().width;
  const name = (e) => (e.id ? '#' + e.id : '') + ' "' + (e.textContent || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 30) + '"';
  const all = tappable();
  const shaped = all.filter((e) => { const s = shape(e); return s.h >= 36 && (s.grad || s.fill || s.outline); });
  /* what is behind a thing: the first fill under it, up to the page's own */
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = (v) => 0.2126 * lin(v.r) + 0.7152 * lin(v.g) + 0.0722 * lin(v.b);
  const behind = (e) => { for (let n = e.parentElement; n; n = n.parentElement) { const v = rgba(getComputedStyle(n).backgroundColor); if (v && v.a > 0.5) return v; }
    return rgba(getComputedStyle(document.documentElement).backgroundColor) || rgba(getComputedStyle(document.body).backgroundColor) || { r: 0, g: 0, b: 0, a: 1 }; };
  const shows = (e) => { const cs = getComputedStyle(e); if (colourful(cs.backgroundColor)) return true; const v = rgba(cs.backgroundColor); if (!v || v.a < 0.5) return false;
    const [x, y] = [lum(v), lum(behind(e))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) >= 1.25; };
  /* a list of choices (Build 19, Part 3): a marked list, and an alike row beside this one in it */
  const LIST = 'ul, ol, [role="list"], [role="listbox"], [role="radiogroup"], [role="menu"]';
  const choice = (e, among) => { const l = e.parentElement?.closest(LIST); if (!l || !main.contains(l)) return false; const w = e.getBoundingClientRect().width;
    /* Build 20: a list's own item is a choice even when the list holds just one (one song on the list) */
    if (e.getAttribute('role') === 'listitem' || e.parentElement?.tagName === 'LI') return true;
    return among.some((x) => x !== e && l.contains(x) && x.tagName === e.tagName && x.classList[0] === e.classList[0] && Math.abs(x.getBoundingClientRect().width - w) <= 2); };
  const firstMains = shaped.filter((e) => { const s = shape(e); return s.grad || (s.w >= 0.8 * width && shows(e) && !choice(e, shaped)); });
  /* Build 20, Part 2, item 2 (Robert, 18 Dec: "Edit the list" read as a second main button): beside the main button, any
     button at least 44 tall and over half the screen wide, filled or outlined, is a second main button too. Beside: above
     or below it, sharing its width, with at most 72 px between them. A list of choices is still allowed. */
  /* 19 Dec: or side by side on one row (the check-in's Not today as an outlined button beside Save was missed) */
  /* Build 21: what of a thing can be seen: a part of the page that scrolls on its own cuts off what's outside it */
  /* a pinned (fixed) thing is not cut off by the parts that scroll around it: only what lies inside it cuts it */
  const seenRect = (e) => { const r = e.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom;
    let free = getComputedStyle(e).position === 'fixed';
    for (let n = e.parentElement; n && n !== document.body && !free; n = n.parentElement) { const st = getComputedStyle(n), o = st.overflowY; if (o === 'auto' || o === 'scroll' || o === 'hidden') { const c = n.getBoundingClientRect(); L = Math.max(L, c.left); T = Math.max(T, c.top); R = Math.min(R, c.right); B = Math.min(B, c.bottom); } if (st.position === 'fixed') free = true; }
    return { L, T, R, B, left: L, top: T, right: R, bottom: B, width: Math.max(0, R - L), height: Math.max(0, B - T) }; };
  /* Build 21: measured on what can be seen (a page part scrolled out of sight behind a pinned bar is not beside it) */
  const near = (a, b) => { const p = seenRect(a), q = seenRect(b); if (!p.height || !q.height) return false;
    const gap = Math.max(q.top - p.bottom, p.top - q.bottom), across = Math.max(q.left - p.right, p.left - q.right);
    const sharesX = Math.min(p.right, q.right) - Math.max(p.left, q.left) > 0, sharesY = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 0;
    return (gap <= 72 && sharesX) || (across <= 72 && sharesY); };
  /* Robert's own find was "Edit the list" at 162 px under a 164 px "Add a song": under half of a 390 px screen, so as
     wide as the main button beside it counts too (at least 90% of its width) */
  /* 19 Dec (song-take-removed-out): what a pinned bar covers is not seen either; a sliver peeking out above the
     bottom bar is not a button beside it */
  const fixedBars = [...main.querySelectorAll('*')].filter((n) => getComputedStyle(n).position === 'fixed' && shown(n));
  const openH = (e) => { const r = seenRect(e); let h = r.height;
    for (const b of fixedBars) { if (b.contains(e) || e.contains(b)) continue; const q = b.getBoundingClientRect();
      if (Math.min(r.right, q.right) - Math.max(r.left, q.left) <= 0) continue; h -= Math.max(0, Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top)); }
    return h; };
  const big = (e, m) => { const s = shape(e); return s.h >= 44 && openH(e) >= 44 && (s.w > 0.5 * width || s.w >= 0.9 * m.getBoundingClientRect().width) && (s.outline || shows(e)); };
  /* a box to type in or pick from (a select) is a field, not a button (Build 20: the edit screen's length box under Save) */
  const field = (e) => /^(SELECT|INPUT|TEXTAREA)$/.test(e.tagName);
  const beside = firstMains.length ? shaped.filter((e) => !field(e) && !firstMains.includes(e) && !firstMains.some((m) => m.contains(e) || e.contains(m)) && !choice(e, shaped) && firstMains.some((m) => near(m, e) && big(e, m))) : [];
  const mains = [...firstMains, ...beside];
  /* Ask Canta: its button, and the strip it sits in */
  const canta = document.querySelector('#assistant-open');
  const tabs = document.querySelector('nav');
  const floor = Math.min(canta && shown(canta) ? (document.querySelector('#canta-dock') || canta).getBoundingClientRect().top : innerHeight,
    tabs && shown(tabs) ? tabs.getBoundingClientRect().top : innerHeight);
  const under = new Set();
  const root = document.scrollingElement || document.documentElement;
  const wait = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  /* Build 21: every part that scrolls, the page and any part of it that scrolls on its own (a pinned screen's page) */
  const canScroll = [root, ...[...main.querySelectorAll('*'), main].filter((n) => { const o = getComputedStyle(n).overflowY; return (o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 1; })];
  /* 19 Dec (song-headphones-out passed or failed by where the page sat): a main button pinned to the bottom has the
     page's last things come to rest just above it, so what is beside it is measured with every part scrolled to its
     end as well as where the screen opened */
  if (firstMains.some(pinned)) {
    const kept = canScroll.map((sc) => sc.scrollTop);
    for (const sc of canScroll) sc.scrollTop = sc.scrollHeight;
    await wait();
    for (const e of shaped) if (!mains.includes(e) && !field(e) && !firstMains.some((m) => m.contains(e) || e.contains(m)) && !choice(e, shaped) && firstMains.some((m) => near(m, e) && big(e, m))) mains.push(e);
    canScroll.forEach((sc, k) => { sc.scrollTop = kept[k]; });
    await wait();
  }
  for (const sc of canScroll) {
    const maxY = Math.max(0, sc === root ? root.scrollHeight - innerHeight : sc.scrollHeight - sc.clientHeight);
    const ys = [];
    for (let y = 0; y < maxY; y += Math.max(120, Math.round(innerHeight / 3))) ys.push(y);
    ys.push(maxY);
  for (const y of ys) {
    sc.scrollTop = y;
    await wait();
    if (!canta || !shown(canta)) break;
    const c = canta.getBoundingClientRect();
    const strip = (document.querySelector('#canta-dock') || canta).getBoundingClientRect();
    for (const e of tappable()) {
      const r = seenRect(e);
      if (r.width < 1 || r.height < 1) continue;
      /* pinned (sticky or fixed, so scrolling never frees it) and behind Ask Canta's strip */
      if (pinned(e) && r.bottom > strip.top + 1 && r.top < strip.bottom && r.right > strip.left && r.left < strip.right) { under.add(name(e)); continue; }
      const ix = Math.max(r.left, c.left), iy = Math.max(r.top, c.top), ax = Math.min(r.right, c.right), ay = Math.min(r.bottom, c.bottom);
      if (ax <= ix || ay <= iy) continue;
      /* behind it at the bottom of the page: the room at the bottom is too small */
      if (y === maxY) { under.add(name(e)); continue; }
      /* seen beside it in the strip: points of the thing beside Ask Canta, at Ask Canta's height, still show the thing */
      const ym = (iy + ay) / 2;
      const pts = [r.left + 4, (r.left + c.left) / 2, (c.right + r.right) / 2, r.right - 4].filter((x) => x > r.left && x < r.right && (x < c.left - 2 || x > c.right + 2));
      if (pts.some((x) => { const t = document.elementFromPoint(x, ym); return !!t && (t === e || e.contains(t)); })) under.add(name(e));
    }
  }
    sc.scrollTop = 0;
  }
  root.scrollTop = 0;
  await wait();
  /* Build 21, Part 1, item 3 (Robert, 19 Dec: the edit screen's Save bar covered Up, Down, Add a note and Remove note as
     the page scrolled): nothing tappable may be seen under a pinned bar (anything sticky or fixed in the page that holds
     something to tap) at any scroll position, of the page or of any part of it that scrolls on its own. What a part
     that scrolls cuts off is not seen; a bar's own buttons are its own. */
  const pinnedUnder = new Set();
  const isBar = (n) => { const p = getComputedStyle(n).position; return (p === 'sticky' || p === 'fixed') && !n.closest('nav, #canta-dock, #assistant, #tour, .tabs') && main.contains(n); };
  const cands = [...main.querySelectorAll('*')].filter((n) => isBar(n) && shown(n) && n.querySelector('button, a[href], input, select, [role="button"]'));
  const bars = cands.filter((n) => !cands.some((m) => m !== n && m.contains(n)));
  if (bars.length) {
    const scrollers = [root, ...[...main.querySelectorAll('*')].filter((n) => { const o = getComputedStyle(n).overflowY; return (o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 1; })];
    for (const sc of scrollers) {
      const max = Math.max(0, sc === root ? root.scrollHeight - innerHeight : sc.scrollHeight - sc.clientHeight);
      for (let y = 0; ; y = Math.min(max, y + 60)) {
        sc.scrollTop = y;
        await wait();
        const rs = bars.map((b) => b.getBoundingClientRect());
        for (const e of tappable()) {
          if (bars.some((b) => b.contains(e))) continue;
          const s = seenRect(e);
          if (s.R - s.L < 1 || s.B - s.T < 1) continue;
          /* under it: where they meet, what is on top there is the bar's, not this thing's */
          if (rs.some((b, k) => { const L = Math.max(s.L, b.left), R = Math.min(s.R, b.right), T = Math.max(s.T, b.top), B = Math.min(s.B, b.bottom);
            if (R - L < 1 || B - T < 1) return false;
            const top = document.elementFromPoint((L + R) / 2, (T + B) / 2);
            return !top || !(top === e || e.contains(top)) && bars[k].contains(top); })) pinnedUnder.add(name(e));
        }
        if (y >= max) break;
      }
      sc.scrollTop = 0;
    }
    await wait();
  }
  /* the main button on the first screen, whole, above Ask Canta and the tab bar */
  const first = mains.length ? mains[0].getBoundingClientRect() : null;
  const firstScreen = !first || (first.top >= 0 && first.bottom <= floor + 1);
  /* Build 21, Part 2, item 2: your picture top right on every screen but while singing (the page says when), one tap to
     the profile; the profile itself shows it large. Nothing to tap and no words under it. */
  const pic = document.querySelector('#go-profile');
  const singingNow = document.documentElement.dataset.singing === '1';
  const onProfile = /^#\/profile\/?$/.test(location.hash);
  const noPicture = !singingNow && !onProfile && !(pic && shown(pic));
  const picOver = [];
  if (pic && shown(pic)) {
    const a = pic.getBoundingClientRect();
    const hits = (r) => Math.min(r.right, a.right) - Math.max(r.left, a.left) > 1 && Math.min(r.bottom, a.bottom) - Math.max(r.top, a.top) > 1;
    for (const e of tappable()) if (!pic.contains(e) && !e.contains(pic) && hits(seenRect(e))) picOver.push(name(e));
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim() || pic.contains(n) || off(n.parentElement) || !shown(n.parentElement)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      /* Build 22: only words a person can see: text cut off by its box ("…") is clipped to that box */
      let clip = null;
      for (let up = n.parentElement; up && up !== document.body; up = up.parentElement) {
        const cs = getComputedStyle(up);
        if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
          const b = up.getBoundingClientRect(), px = (k) => parseFloat(cs[k]) || 0;
          clip = { left: b.left + px('paddingLeft'), right: b.right - px('paddingRight'), top: b.top, bottom: b.bottom }; break;
        }
      }
      const seenText = (r) => clip ? { left: Math.max(r.left, clip.left), right: Math.min(r.right, clip.right), top: Math.max(r.top, clip.top), bottom: Math.min(r.bottom, clip.bottom) } : r;
      if ([...rg.getClientRects()].map(seenText).some(hits)) picOver.push('"' + n.textContent.trim().slice(0, 30) + '"');
    }
  }
  /* Build 20: a screen's title squeezed to nothing (the song player's name, 19 Dec) */
  const h1 = document.querySelector('main h1');
  const hiddenTitle = !!h1 && !h1.closest('.visually-hidden') && (h1.textContent || '').trim() !== '' && getComputedStyle(h1).display !== 'none' && h1.getBoundingClientRect().height < 12;
  /* Build 21, Part 5, item 3 (the locks-on walk: a lock note under the note map, a lock chip over a door's icon): every
     lock and lock note is whole and on top. It fails when a part of the page cuts it off, when something else is on top
     of it, or when it overlaps an icon that isn't its own. */
  const lockClash = [];
  /* each lock is measured scrolled into view (one scrolled up behind the top bar is not a clash), then the scroll is put back */
  const scrolls = [[document.scrollingElement, document.scrollingElement.scrollTop], [main, main.scrollTop]];
  for (const el of document.querySelectorAll('.lock-price, .locked-note')) {
    if (!el.getClientRects().length || !main.contains(el) && !el.closest('#assistant')) continue;
    if (!el.closest('.map-head, .pin-main, .map-bar')) el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.top >= innerHeight || r.bottom <= 0) continue;
    const s = seenRect(el);
    const what = '#' + (el.id || el.className.split(' ')[0]);
    if (s.height < r.height - 1 || s.width < r.width - 1) { lockClash.push(what + ' cut off'); continue; }
    const pts = [[r.left + 6, (r.top + r.bottom) / 2], [(r.left + r.right) / 2, (r.top + r.bottom) / 2], [r.right - 6, (r.top + r.bottom) / 2]];
    if (pts.some(([x, y]) => { const top = document.elementFromPoint(x, y); return !top || !(el === top || el.contains(top)) && !top.contains(el); })) { lockClash.push(what + ' under something'); continue; }
    const icons = [...document.querySelectorAll('main svg')].filter((v) => !el.contains(v) && v.getClientRects().length);
    if (icons.some((v) => { const q = v.getBoundingClientRect(); return Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 1; })) lockClash.push(what + ' over an icon');
  }
  for (const [e, y] of scrolls) e.scrollTop = y;
  return { shaped: shaped.length, mains: mains.map(name), under: [...under], pinnedUnder: [...pinnedUnder], firstScreen, mainAt: first ? Math.round(first.bottom) : null, floor: Math.round(floor), hiddenTitle, noPicture, picOver: [...new Set(picOver)], lockClash };
}
export const BUTTONS = '(' + BUTTONS_SRC.toString() + ')()';
/** a screen's failures by the stricter count, in words */
export const buttonFails = (b) => [b.lockClash?.length && 'LOCK CLASH: ' + b.lockClash.join(', '), b.mains.length > 1 && 'TWO MAIN BUTTONS: ' + b.mains.join(', '), b.under.length && 'UNDER ASK CANTA: ' + b.under.join(', '),
  b.pinnedUnder?.length && 'UNDER A PINNED BAR: ' + b.pinnedUnder.join(', '),
  !b.firstScreen && 'MAIN BELOW THE FIRST SCREEN (' + b.mainAt + ' > ' + b.floor + ')', b.hiddenTitle && 'TITLE SQUEEZED TO NOTHING',
  b.noPicture && 'NO PICTURE BUTTON', b.picOver?.length && 'PICTURE OVER: ' + b.picOver.join(', ')].filter(Boolean);
