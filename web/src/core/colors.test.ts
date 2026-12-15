/* The look (Robert, 15 Dec, Build 17): "Put every color in the one shared colors file". Every colour the app draws is
   written in src/ui/colors.css and nowhere else: no hex, rgb(), hsl() or colour name in any other style, screen or
   part of the app. The page's and the home-screen icon's background (which can't name a colour) are the colors
   file's own background, checked here. The icons' artwork is a picture, not the app's colours. */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const WEB = join(__dirname, '../..');
const SRC = join(WEB, 'src');
const COLORS = join(SRC, 'ui/colors.css');
const files = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)]));
const NAMES = 'white|black|red|green|blue|purple|pink|orange|yellow|gray|grey|cyan|magenta|violet|indigo|gold|silver|navy|teal|maroon|lime|olive|aqua|fuchsia|lavender';
/* a colour in a style: hex, a colour function, or a colour name standing as a value */
const IN_CSS = new RegExp(`#[0-9a-fA-F]{3,8}\\b|\\b(?:rgba?|hsla?|hwb|lab|lch|oklch|oklab|color)\\(|:\\s*(?:${NAMES})\\s*[;}!]|[\\s,(](?:${NAMES})\\s*[;),]`);
/* in code: a colour written as a string */
const IN_CODE = new RegExp(`['"\`](?:#[0-9a-fA-F]{3,8}|(?:rgba?|hsla?)\\([^'"\`]*\\))['"\`]|(?:color|background|fill|stroke|fillStyle|strokeStyle)\\s*[:=]\\s*['"\`](?:${NAMES})['"\`]`);

export function strayColours(path: string, text: string): string[] {
  const css = path.endsWith('.css');
  /* comments say what a colour means; they draw nothing (kept line for line) */
  const lines = (css ? text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')) : text).split('\n');
  return lines.flatMap((l, i) => {
    const code = css ? l.replace(/\/\*.*?\*\//g, '') : l.replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//g, '');
    return (css ? IN_CSS : IN_CODE).test(code) ? [`${relative(WEB, path)}:${i + 1}: ${l.trim().slice(0, 90)}`] : [];
  });
}

describe('every colour in the one colors file', () => {
  it('no colour is written anywhere in the app but src/ui/colors.css', () => {
    const app = files(SRC).filter((f) => /\.(css|ts|tsx)$/.test(f) && f !== COLORS && !/\.test\.tsx?$/.test(f));
    const stray = app.flatMap((f) => strayColours(f, readFileSync(f, 'utf8')));
    expect(stray).toEqual([]);
  });
  it('the check finds a colour written outside the file (a broken build)', () => {
    expect(strayColours('a.css', '.x { color: #c4b5fd; }')).toHaveLength(1);
    expect(strayColours('a.css', '.x { background: rgba(0, 0, 0, 0.2); }')).toHaveLength(1);
    expect(strayColours('a.css', '.x { color: white; }')).toHaveLength(1);
    expect(strayColours('a.css', '.x { white-space: nowrap; color: var(--ink); }')).toHaveLength(0);
    expect(strayColours('a.tsx', "<i style={{ color: '#fff' }} />")).toHaveLength(1);
    expect(strayColours('a.tsx', "navigate('#/home')")).toHaveLength(0);
    expect(strayColours('a.tsx', "g.fillStyle = 'white';")).toHaveLength(1);
    expect(strayColours('a.ts', "syls: ['red', 'lea']")).toHaveLength(0);
  });
  it('the colors file holds the look Robert chose', () => {
    const c = readFileSync(COLORS, 'utf8');
    const dark = c.slice(0, c.indexOf("[data-theme='light']"));
    const v = (k: string) => dark.match(new RegExp(`--${k}:\\s*([^;]+);`))?.[1].trim();
    expect(v('bg')).toBe('#0c0b14');
    expect(v('card')).toBe('#16151f');
    expect(v('accent')).toBe('#c4b5fd');
    expect(v('accent-line')).toBe('#a78bfa');
    expect(v('ink')).toBe('#f4f2fb');
    expect(v('muted')).toBe('#a6a2bd');
    expect(v('brand')).toBe('linear-gradient(135deg, #8b5cf6, #6366f1 50%, #ec4899)');
    expect([v('you-a'), v('you-b'), v('you-c')]).toEqual(['#f0abfc', '#f0abfc', '#f0abfc']);
  });
  it("the page's and the home-screen icon's background are the colors file's", () => {
    const bg = readFileSync(COLORS, 'utf8').match(/--bg:\s*([^;]+);/)?.[1].trim();
    expect(readFileSync(join(WEB, 'index.html'), 'utf8')).toContain(`<meta name="theme-color" content="${bg}" />`);
    const m = JSON.parse(readFileSync(join(WEB, 'public/manifest.webmanifest'), 'utf8'));
    expect([m.background_color, m.theme_color]).toEqual([bg, bg]);
  });
});
