/* Goal: pick what today's session is: a program, a ready-made session, or Canta's pick. */
import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { copy, fill } from '../core/copy';
import { dayIndex, programById } from '../core/programs';
import { cantaToday, onStart, setCantaToday } from '../data/start';
import { back, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { useRun } from './Programs';

/* Change today's session (Robert, 13 Dec, Build 15, Part 4), under Today's session on Home: start, swap or drop a
   program (Programs: its own page, where a program under way shows its progress and how to end it); let Canta pick
   (while in a program: today's session is built by Canta, and the program's day waits until tomorrow); and the
   ready-made sessions, which were Train's "More sessions". Prepare for a performance is not built: nothing is
   shown for it. */
export function ChangeSession() {
  const run = useRun();
  const on = run ? programById(run.program) : null;
  const [, bump] = useState(0);
  useEffect(() => onStart(() => bump((n) => n + 1)), []);
  const canta = cantaToday();
  const row = (id: string, label: string, to: () => void, sub?: string) => (
    <button type="button" className="btn btn-quiet btn-row" id={id} onClick={to}>
      <span>
        <strong>{label}</strong>
        {sub && <span className="hint">{sub}</span>}
      </span>
      <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
    </button>
  );
  return (
    <section id="change-session">
      <BackButton label={copy.tabs.home} onBack={() => back('/home')} />
      <h1>{copy.home.change}</h1>
      {run && on && !canta && row('change-canta', copy.home.cantaPick, () => {
        setCantaToday(true);
        navigate('/home', 'screen');
      })}
      {run && on && canta && row('change-program', fill(copy.home.useProgram, { name: on.name }), () => {
        setCantaToday(false);
        navigate('/home', 'screen');
      })}
      {row('change-programs', copy.home.programs, () => navigate('/profile/programs', 'screen'),
        run && on ? on.name + ' · ' + fill(copy.program.dayOf, { n: Math.min(dayIndex(run.started_on) + 1, on.days), all: on.days }) : undefined)}
      {row('change-sessions', copy.home.sessions, () => navigate('/home/sessions', 'screen'))}
    </section>
  );
}
