import { useEffect, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { copy, fill } from '../core/copy';
import { FIX_EX, type Fix } from '../core/fixline';
import { dayIndex, programById, weekOfDay } from '../core/programs';
import { changeRun, keptRun, onProgram, runUnsent } from '../data/programs';
import { exRoute, navigate } from '../shell/router';

/* After a scored take (Big build 6, Part 6): the one line on what to fix
   (core/fixline picks it, by rules), and two choices: do the exercise for
   it now, or add it to this week's or next week's plan. Adding needs a
   program under way; without one it says so. Draft words. */
export function FixLine(props: { fix: Fix; from: string; again: (ev: SyntheticEvent) => void }) {
  const ex = FIX_EX[props.fix];
  const name = copy.ex[ex].name;
  const [run, setRun] = useState(keptRun);
  /* the plan change not yet on the account (Big build 7, Part 4): said until it is */
  const [unsent, setUnsent] = useState(runUnsent);
  useEffect(() => onProgram(() => {
    setRun(keptRun());
    setUnsent(runUnsent());
  }), []);
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const p = run ? programById(run.program) : undefined;
  const week = run ? weekOfDay(dayIndex(run.started_on)) : 0;
  /* next week only while the program still has one */
  const hasNext = !!p && week * 7 < p.days;

  const add = async (w: number) => {
    if (!run) return;
    const extras = { ...(run.baseline.extras ?? {}) };
    extras[String(w)] = [...new Set([...(extras[String(w)] ?? []), ex])];
    await changeRun({ baseline: { ...run.baseline, extras } });
    /* said only once it is in the plan kept on this phone */
    const now = keptRun()?.baseline.extras?.[String(w)] ?? [];
    setSaid(now.includes(ex) ? (w === week ? copy.train.fix.added : copy.train.fix.addedNext) : null);
    setOpen(false);
  };

  return (
    <div className="card ex-fix" id="ex-fix" data-fix={props.fix} data-ex={ex}>
      <p className="line" id="ex-fix-line">{copy.train.fix[props.fix]}</p>
      <button type="button" className="btn btn-quiet" id="fix-now"
        onClick={(ev) => (ex === props.from ? props.again(ev) : navigate(exRoute(ex), 'screen'))}>
        {fill(copy.train.fix.doNow, { name })}
      </button>
      {!run && <p className="hint" id="fix-no-plan">{copy.train.fix.noPlan}</p>}
      {run && p && !said && !open && (
        <button type="button" className="btn btn-quiet" id="fix-add" onClick={() => setOpen(true)}>{fill(copy.train.fix.add, { name })}</button>
      )}
      {run && p && !said && open && (
        <>
          <button type="button" className="btn btn-quiet" id="fix-this-week" onClick={() => void add(week)}>{copy.train.fix.thisWeek}</button>
          {hasNext && <button type="button" className="btn btn-quiet" id="fix-next-week" onClick={() => void add(week + 1)}>{copy.train.fix.nextWeek}</button>}
        </>
      )}
      {said && <p className="hint" id="fix-added" role="status">{said}</p>}
      {said && unsent && <p className="hint" id="fix-unsent">{copy.train.fix.notSent}</p>}
    </div>
  );
}
