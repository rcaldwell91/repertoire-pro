/* Goal: see what earns XP, and what each level needs. */
import { copy, fill } from '../core/copy';
import { BAND_WORD } from '../core/levels';
import { xpTable } from '../core/xp';
import { useSingerLevel } from '../data/levels';
import { useBar, xpSettings } from '../data/xp';
import { back } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { LevelTag } from '../ui/LevelTag';

const num = (n: number) => n.toLocaleString('en-US');

/* How XP works (Robert, 13 Dec, Build 15): what each thing is worth and what each level needs. The numbers are the
   app's own settings (public/xp.json), so this page always says what is true now. Each level's plain line is
   behind a tap on its name. */
export function XpPage() {
  useBar();
  const { level } = useSingerLevel();
  const t = xpTable(xpSettings());
  const label: Record<string, string> = { warmup: copy.xp.warmup, exercise: copy.xp.exercise, exerciseBonus: fill(copy.xp.exerciseBonus, { pct: t.bonusAtPct }),
    lesson: copy.xp.lesson, lessonBonus: copy.xp.lessonBonus, session: copy.xp.session };
  return (
    <section className="xp-page" id="xp-page">
      <BackButton label={copy.pages.profile} onBack={() => back('/profile')} />
      <h1>{copy.xp.how}</h1>
      <div className="card" id="xp-earn">
        <h2>{copy.xp.earnTitle}</h2>
        {t.earn.map((e) => (
          <p key={e.what} className="xp-row" data-what={e.what} data-xp={e.xp}>
            <span>{label[e.what]}</span>
            <strong>{fill(e.what === 'exerciseBonus' || e.what === 'lessonBonus' ? copy.xp.plus : copy.xp.worth, { n: num(e.xp) })}</strong>
          </p>
        ))}
        <p className="line" id="xp-once">{copy.xp.once}</p>
      </div>
      <div className="card" id="xp-times">
        <h2>{copy.xp.timesTitle}</h2>
        {t.bands.map((b) => (
          <p key={b.band} className="xp-row" data-band={b.band}>
            <span>{fill(copy.xp.times, { band: BAND_WORD[b.band] })}</span>
            <strong>{fill(copy.xp.timesBy, { n: b.times })}</strong>
          </p>
        ))}
        <p className="xp-row" id="xp-harder">
          <span>{copy.xp.harder}</span>
          <strong>{fill(copy.xp.harderBy, { pct: t.harderPct })}</strong>
        </p>
      </div>
      <div className="card" id="xp-need">
        <h2>{copy.xp.needTitle}</h2>
        {t.bands.flatMap((b) => b.levels.map((n) => (
          <div key={n} className="xp-row xp-level" data-level={n} data-mine={n === level ? '1' : '0'}>
            <LevelTag n={n} id={'xp-level-' + n} />
            {/* the top level has nothing after it to fill */}
            {n < 16 && <strong>{fill(copy.xp.worth, { n: num(b.need) })}</strong>}
          </div>
        )))}
        <p className="line" id="xp-full">{copy.xp.fullLine}</p>
        <p className="line" id="xp-pass">{copy.xp.passLine}</p>
        <p className="line" id="xp-miss">{copy.xp.missLine}</p>
      </div>
    </section>
  );
}
