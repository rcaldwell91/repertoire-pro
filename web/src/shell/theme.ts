/* Dark or light (RULEBOOK 1b), chosen in Profile → Look and remembered on
   this phone. "Same as my phone" follows the phone's own setting. Until a
   choice is made it is dark: Robert's look (15 Dec, Build 17) is dark. */
export type ThemeChoice = 'dark' | 'light' | 'phone';
const KEY = 'rp.theme';
const listeners = new Set<() => void>();
const media = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;

export function themeChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'dark' || v === 'light' || v === 'phone') return v;
  } catch {
    /* no storage: the default */
  }
  return 'dark';
}

function apply(): void {
  const c = themeChoice();
  const dark = c === 'dark' || (c === 'phone' && !!media?.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  /* the phone's top bar takes the background from the colors file */
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  if (bg) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
  listeners.forEach((f) => f());
}

export function setTheme(c: ThemeChoice): void {
  try {
    localStorage.setItem(KEY, c);
  } catch {
    /* kept for this visit only */
  }
  apply();
}

export function startTheme(): void {
  media?.addEventListener('change', apply);
  apply();
}

export function onTheme(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
