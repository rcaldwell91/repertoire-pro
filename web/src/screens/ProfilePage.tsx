/* Goal: reach your account, set-up, tips, the look and the Sound check. */
import { ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { copy } from '../core/copy';
import { setTips, tipsOn } from '../data/setup';
import { editsContent, showsTeam, type MyRole } from '../core/roles';
import { myRole } from '../data/roles';
import { back, navigate, type Route } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { fixLineOn, setFixLineOn } from '../shell/settings';
import { useSingerLevel, levelLabel } from '../data/levels';
import { loadPlan, usePlan } from '../data/billing';

const ENTRIES: Array<[string, Route]> = [
  [copy.profile.account, '/profile/account'],
  [copy.pages.library, '/library'],
  [copy.profile.setup, '/profile/setup'],
  [copy.profile.look, '/profile/look'],
  [copy.profile.soundCheck, '/profile/sound-check'],
  [copy.profile.help, '/profile/help'],
];

export function ProfilePage() {
  const [tips, setT] = useState(tipsOn);
  const [fix, setF] = useState(fixLineOn);
  /* Team only when the server says this account is the owner or an admin (3 Dec) */
  const [role, setRole] = useState<MyRole | null>(null);
  useEffect(() => {
    let live = true;
    void myRole().then((r) => live && setRole(r));
    void loadPlan();
    return () => {
      live = false;
    };
  }, []);
  const singer = useSingerLevel();
  /* the billing screen only for the owner and the test accounts: the server says (can_open) */
  const plan = usePlan();
  return (
    <>
      {/* no longer a tab (Build 15): opened from your picture, so it has a way back */}
      <BackButton label={copy.tabs.home} onBack={() => back('/home')} />
      <h1>{copy.pages.profile}</h1>
      {/* the singer level, apart from the experience answer (Big build 8, Part 3): any check, any time */}
      <button type="button" className="btn btn-quiet btn-row" id="go-levels" data-level={singer.level} onClick={() => navigate('/profile/levels', 'screen')}>
        <span>{levelLabel(singer.level)}</span>
        <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
      </button>
      {ENTRIES.map(([label, to]) => (
        <button key={to} type="button" className="btn btn-quiet btn-row" id={'go-' + to.split('/').pop()}
          onClick={() => navigate(to, 'screen')}>
          <span>{label}</span>
          <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      ))}
      {showsTeam(role) && (
        <button type="button" className="btn btn-quiet btn-row" id="go-team" onClick={() => navigate('/profile/team', 'screen')}>
          <span>{copy.profile.team}</span>
          <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
      {plan?.can_open && (
        <button type="button" className="btn btn-quiet btn-row" id="go-billing" onClick={() => navigate('/profile/billing', 'screen')}>
          <span>{copy.billing.go}</span>
          <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
      {(plan?.can_open || plan?.group) && (
        <button type="button" className="btn btn-quiet btn-row" id="go-group" onClick={() => navigate('/profile/group', 'screen')}>
          <span>{copy.billing.groupGo}</span>
          <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
      {editsContent(role) && (
        <button type="button" className="btn btn-quiet btn-row" id="go-content" onClick={() => navigate('/profile/content', 'screen')}>
          <span>{copy.media.go}</span>
          <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
      {/* the walkthrough's tips stay reachable here (Robert, 3 Dec) */}
      <button type="button" className="btn btn-quiet btn-row" id="tips" role="switch" aria-checked={tips}
        onClick={() => {
          setTips(!tips);
          setT(!tips);
        }}>
        <span>{tips ? copy.profile.tipsOn : copy.profile.tipsOff}</span>
      </button>
      {/* the line on what to fix after a take, one setting (Build 6, Part 6) */}
      <button type="button" className="btn btn-quiet btn-row" id="fix-setting" role="switch" aria-checked={fix}
        onClick={() => {
          setFixLineOn(!fix);
          setF(!fix);
        }}>
        <span>{fix ? copy.profile.fixOn : copy.profile.fixOff}</span>
      </button>
    </>
  );
}
