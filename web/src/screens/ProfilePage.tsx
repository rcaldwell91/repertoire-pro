/* Goal: see who you are here (your level, streak and range) and reach everything that is yours. */
import { ChevronRight } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { PLANS } from '../core/billing';
import { copy, fill } from '../core/copy';
import { keyName } from '../core/notemap';
import { showsTeam, type MyRole } from '../core/roles';
import { suggestVoice, VOICES } from '../core/setup';
import { accessNow, loadPlan, usePlan } from '../data/billing';
import { keptRange, onRange } from '../data/range';
import { myRole } from '../data/roles';
import { useUser } from '../shell/hooks';
import { back, exRoute, navigate, type Route } from '../shell/router';
import { Avatar } from '../ui/Avatar';
import { PictureMenu } from '../ui/PictureMenu';
import { BackButton } from '../ui/BackButton';
import { LevelCard } from '../ui/LevelCard';
import { Streak } from '../ui/Streak';

/** "G2 to A4 · Baritone": the notes found, and the voice type whose usual notes they cover most of */
export function rangeLine(r: { lo: number; hi: number }): string {
  const voice = VOICES.find((v) => v.id === suggestVoice(r))!.name;
  return fill(copy.train.rangeIs, { lo: keyName(r.lo), hi: keyName(r.hi) }) + ' · ' + voice;
}

const rangeKey = () => {
  const k = keptRange();
  return k ? k.lo + ':' + k.hi : '';
};

function Row(props: { id: string; label: string; to: Route }) {
  return (
    <button type="button" className="btn btn-quiet btn-row" id={props.id} onClick={() => navigate(props.to, 'screen')}>
      <span>{props.label}</span>
      <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

/* The profile (Robert, 13 Dec, Build 15, Part 8): opened from your picture. One page: who you are, your level
   with its numbers, your streak, your range with its closest voice type, then a row to each thing that is yours.
   The plan shows only where plans apply (billing is off for every singer: only the owner and the test accounts,
   previewing a plan, see one). */
export function ProfilePage() {
  const me = useUser();
  /* Team only when the server says this account is the owner or an admin (3 Dec) */
  const [role, setRole] = useState<MyRole | null>(null);
  useEffect(() => {
    let live = true;
    void myRole().then((r) => live && setRole(r));
    void loadPlan();
    return () => {
      live = false;
    };
  }, [me?.id]);
  /* the billing screen only for the owner and the test accounts: the server says (can_open) */
  const plan = usePlan();
  const access = plan ? accessNow() : null;
  const key = useSyncExternalStore(onRange, rangeKey);
  const range = key ? keptRange() : null;
  return (
    <>
      <BackButton label={copy.tabs.home} onBack={() => back('/home')} />
      <h1 className="visually-hidden">{copy.pages.profile}</h1>
      <div className="profile-head" id="profile-head">
        {me ? <PictureMenu /> : <Avatar size={72} />}
        <div className="profile-who">
          {me?.name && <p className="profile-name" id="profile-name" data-user="name">{me.name}</p>}
          {/* Robert, 14 Dec (Build 16): the profile shows the person's name. A name that is only the email's first part
              (or none) is not one they chose: one quiet way to add it */}
          {me && (!me.name || me.name === me.email.split('@')[0]) && (
            <button type="button" className="btn btn-quiet" id="profile-add-name" onClick={() => navigate('/profile/account', 'screen')}>{copy.profile.addName}</button>
          )}
          {me && access && <p className="tag" id="profile-plan">{access === 'free' ? copy.billing.previewFree : PLANS[access].name}</p>}
          {me?.username && <p className="hint" id="profile-username" data-user="username">{fill(copy.profile.username, { name: me.username })}</p>}
          {!me && <button type="button" className="btn" id="profile-sign-in" onClick={() => navigate('/profile/account', 'screen')}>{copy.account.signIn}</button>}
        </div>
      </div>
      {/* your level, its name, the XP bar with its numbers, and "How XP works" (Build 15, Part 9) */}
      <LevelCard where="profile" />
      <Streak showNone />
      <section className="card" id="profile-range">
        <p className="ex-label">{copy.train.range}</p>
        {range ? (
          <>
            <p className="profile-range" id="profile-range-line" data-user="range">{rangeLine(range)}</p>
            <p className="hint" id="profile-voice-label">{copy.profile.closestVoice}</p>
          </>
        ) : (
          <>
            <p className="line" id="profile-range-none">{copy.train.notMeasured}</p>
            {/* signed out, Sign in is the one main button; this one is quiet (Build 18, Part 2, item 6) */}
            <button type="button" className={me ? 'btn' : 'btn btn-quiet'} id="profile-find-range" onClick={() => navigate(exRoute('rangecheck'), 'screen')}>{copy.ex.rangecheck.name}</button>
          </>
        )}
      </section>
      <Row id="go-coaches" label={copy.profile.coaches} to="/profile/coaches" />
      <Row id="go-library" label={copy.pages.library} to="/library" />
      <Row id="go-progress" label={copy.profile.progress} to="/profile/progress" />
      <Row id="go-programs" label={copy.program.door} to="/profile/programs" />
      {plan?.can_open && <Row id="go-billing" label={copy.profile.plan} to="/profile/billing" />}
      <Row id="go-settings" label={copy.profile.settings} to="/profile/settings" />
      <Row id="go-help" label={copy.profile.help} to="/profile/help" />
      {showsTeam(role) && <Row id="go-team" label={copy.profile.team} to="/profile/team" />}
    </>
  );
}
