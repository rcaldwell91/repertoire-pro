import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { copy } from '../core/copy';
import { keptRange } from '../data/range';
import { onStart, setTour, tourAt } from '../data/start';
import { isTabRoot, type Route } from '../shell/router';
import { notDoubleTap } from './tap';

/* The short tour (Robert, 13 Dec, Build 15, Part 4): after the start's questions, it points at the four tabs, your
   picture and Canta, one at a time. Skip is on every step; Help replays it. The step is kept on the phone, so the
   app closed partway opens on the same step. Nothing under it can be tapped while it is up. */
export const TOUR_STEPS = [
  { key: 'home', at: '#tab-home' },
  { key: 'train', at: '#tab-train' },
  { key: 'learn', at: '#tab-learn' },
  { key: 'sing', at: '#tab-sing' },
  { key: 'you', at: '#go-profile' },
  { key: 'canta', at: '#assistant-open' },
] as const;

interface Box { top: number; left: number; width: number; height: number }

export function Tour(props: { route: Route }) {
  const [at, setAt] = useState(tourAt);
  useEffect(() => onStart(() => setAt(tourAt())), []);
  const on = at !== null && isTabRoot(props.route);
  const step = on ? TOUR_STEPS[at] : undefined;
  const [box, setBox] = useState<Box | null>(null);
  useLayoutEffect(() => {
    if (!on) return;
    /* past the last step, or pointing at something this screen does not have: on to the next, or over */
    const el = step ? document.querySelector(step.at) : null;
    if (!step) return setTour(null);
    if (!el) return setTour(at + 1 < TOUR_STEPS.length ? at + 1 : null);
    const measure = () => {
      const r = el.getBoundingClientRect();
      setBox({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [on, at, step, props.route]);
  /* a double tap on Next moves one step, not two */
  const movedAt = useRef(0);
  if (!on || !step || !box) return null;
  const last = at === TOUR_STEPS.length - 1;
  const go = (to: number | null) => {
    if (!notDoubleTap(movedAt)) return;
    setTour(to);
  };
  /* the words sit away from what they point at: above something low on the screen, below something high */
  const low = box.top > window.innerHeight / 2;
  /* the first step says what Home shows: a new person's Home is only Find your range (Build 18, Part 2, item 10) */
  const line = step.key === 'home' && !keptRange() ? copy.tour.homeFirst : copy.tour[step.key];
  return (
    <div className="tour" id="tour" role="dialog" aria-label={line} data-step={step.key}>
      <div className="tour-ring" id="tour-ring" style={{ top: box.top - 6, left: box.left - 6, width: box.width + 12, height: box.height + 12 }} />
      <div className="tour-card card" style={low ? { bottom: window.innerHeight - box.top + 18 } : { top: box.top + box.height + 18 }}>
        <p className="line" id="tour-line">{line}</p>
        <button type="button" className="btn" id="tour-next" onClick={() => go(last ? null : at + 1)}>{last ? copy.tour.done : copy.tour.next}</button>
        {!last && <button type="button" className="btn btn-quiet btn-link" id="tour-skip" onClick={() => setTour(null)}>{copy.tour.skip}</button>}
      </div>
    </div>
  );
}
