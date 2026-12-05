import { useEffect, useState } from 'react';
import { copy } from '../core/copy';
import { dayIndex } from '../core/programs';
import { dayOf } from '../core/streak';
import type { Rating, Row, Span } from '../core/weeks';
import type { AiError } from '../data/ai';
import { applyWeek, myMade, proposeWeek, pullMade, type Made } from '../data/aiplans';
import { keptCheckins, pullCheckins, type Run } from '../data/programs';

/* The weekly change to a plan the app's AI made (Big build 5, Part E): from
   the week's check-ins, the singer's own rating and scores, after the
   rating is saved. "By itself": changed and said. "Ask me first": what would
   change, with Do it and Cancel. Every change passes the presets' rules and
   leaves the days already sung as they were; else the plan stays as it is.
   Once a week: what was decided is kept on this phone for the week. */

type Said = { kind: 'same' | 'changed' | 'kept' | 'failed' | 'asking'; summary?: string };
const KEY = (program: string, week: string) => 'rp.aiweek.' + program + '.' + week;
const read = (k: string): Said | null => {
  try {
    return JSON.parse(localStorage.getItem(k) || 'null');
  } catch {
    return null;
  }
};
const write = (k: string, v: Said) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* nowhere to keep it */
  }
};

/** the week in a few numbers, no notes or names: what the AI is told */
export function weekSigns(rows: readonly Row[], w: Span, rating: Rating, checkins: ReadonlyArray<{ day: string; felt: string; throat: string }>) {
  const inWeek = rows.filter((r) => dayOf(r.created_at) >= w.from && dayOf(r.created_at) <= w.to && r.app_ex_id !== 'take');
  const by = new Map<string, number[]>();
  for (const r of inWeek) if (typeof r.pct === 'number') by.set(r.app_ex_id + ':' + (r.level ?? 1), [...(by.get(r.app_ex_id + ':' + (r.level ?? 1)) ?? []), r.pct]);
  return {
    rating: { comfort: rating.comfort, confidence: rating.confidence },
    checkins: checkins.filter((c) => c.day >= w.from && c.day <= w.to).map((c) => ({ day: c.day, felt: c.felt, throat: c.throat })),
    scores: [...by.entries()].map(([k, v]) => ({ exercise: k.split(':')[0], level: Number(k.split(':')[1]), sessions: v.length, average_pct: Math.round(v.reduce((a, b) => a + b, 0) / v.length) })),
  };
}

export function AiWeek(props: { run: Run; w: Span; rows: readonly Row[]; rating: Rating }) {
  const { run, w } = props;
  const k = KEY(run.program, w.from);
  const [said, setSaid] = useState<Said | null>(() => read(k));
  const [offer, setOffer] = useState<Made | null>(null);
  const [why, setWhy] = useState<AiError | null>(null);
  const [busy, setBusy] = useState(false);
  const settle = (v: Said) => {
    write(k, v);
    setSaid(v);
  };
  useEffect(() => {
    if (read(k)) return;
    let live = true;
    const t = setTimeout(() => {
      setBusy(true);
      void pullCheckins().catch(() => keptCheckins()).then(async (checkins) => {
        /* the plan, from this phone, or from the account on a phone that hasn't seen it yet */
        const made = myMade().find((m) => m.program.id === run.program) ?? (await pullMade()).find((m) => m.program.id === run.program);
        if (!made || !live) {
          if (live) setBusy(false);
          return;
        }
        const r = await proposeWeek(made, dayIndex(run.started_on), weekSigns(props.rows, w, props.rating, checkins));
        if (!live) return;
        setBusy(false);
        if (r.kind === 'error') setWhy(r.why);
        else if (r.kind === 'failed') settle({ kind: 'failed' });
        else if (r.kind === 'same') settle({ kind: 'same', summary: r.summary });
        else if (run.adjust === 'auto') {
          await applyWeek(r.next);
          settle({ kind: 'changed', summary: r.summary });
        } else {
          setOffer(r.next);
          setSaid({ kind: 'asking', summary: r.summary });
        }
      });
    }, 0);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="card" id="ai-week" data-said={said?.kind ?? (busy ? 'busy' : '')}>
      <h2>{copy.ai.weekTitle}</h2>
      <p className="tag">{copy.ai.tag}</p>
      {busy && <p className="hint">{copy.ai.weekAsking}</p>}
      {why && <p className="line" role="status">{copy.ai.errors[why]}</p>}
      {said?.kind === 'same' && <p className="line" id="ai-week-same">{copy.ai.weekSame}</p>}
      {said?.kind === 'changed' && <p className="line" id="ai-week-changed">{copy.ai.weekChanged}</p>}
      {said?.kind === 'failed' && <><p className="line" id="ai-week-failed">{copy.ai.weekFailed}</p><p className="line">{copy.ai.weekKept}</p></>}
      {said?.kind === 'kept' && <p className="line" id="ai-week-kept">{copy.ai.weekKept}</p>}
      {said?.summary && said.kind !== 'kept' && <p className="line" id="ai-week-summary" data-user="ai">{said.summary}</p>}
      {said?.kind === 'asking' && offer && (
        <>
          <p className="line">{copy.ai.weekAsk}</p>
          <button type="button" className="btn" id="ai-week-do" onClick={() => void applyWeek(offer).then(() => settle({ kind: 'changed', summary: said.summary }))}>{copy.ai.doIt}</button>
          <div className="gap" />
          <button type="button" className="btn btn-quiet" id="ai-week-cancel" onClick={() => settle({ kind: 'kept' })}>{copy.ai.cancel}</button>
        </>
      )}
    </div>
  );
}
