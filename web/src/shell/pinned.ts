import { useLayoutEffect, type RefObject } from 'react';

/* Build 21, Part 1, item 3 (Robert, 19 Dec: the Save bar covered Up, Down, Add a note and Remove note as the page
   scrolled): a screen with a bar pinned at the bottom (its main button, or the note map's row of controls) scrolls in
   its own area that ends where the bar starts, so nothing to tap ever sits under the bar at any scroll position. The
   screen marks itself "pinned" and holds the room the bar takes (--pin-room); the bar sits fixed above the tab bar. */
export function usePinned(main: RefObject<HTMLElement | null>, key: string): void {
  useLayoutEffect(() => {
    const m = main.current;
    if (!m) return;
    let raf = 0;
    const bars = () => [...m.querySelectorAll<HTMLElement>('.pin-main, .map-bar')].filter((b) => !b.closest('.pin-own, .sing') && b.getClientRects().length > 0 && getComputedStyle(b).visibility !== 'hidden');
    const fit = () => {
      raf = 0;
      const b = bars();
      if (!b.length) {
        m.classList.remove('pinned');
        m.style.removeProperty('--pin-room');
        return;
      }
      m.classList.add('pinned');
      const top = Math.min(...b.map((x) => x.getBoundingClientRect().top));
      const room = Math.max(0, Math.round(window.innerHeight - top));
      if (m.style.getPropertyValue('--pin-room') !== room + 'px') m.style.setProperty('--pin-room', room + 'px');
    };
    const soon = () => {
      if (!raf) raf = requestAnimationFrame(fit);
    };
    fit();
    const mo = new MutationObserver(soon);
    mo.observe(m, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    const ro = new ResizeObserver(soon);
    ro.observe(m);
    window.addEventListener('resize', soon);
    return () => {
      mo.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', soon);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [main, key]);
}

/** to the top of the screen, whichever scrolls: the page, or a pinned screen's own area */
export function toTop(): void {
  window.scrollTo(0, 0);
  document.querySelector('main')?.scrollTo(0, 0);
}
