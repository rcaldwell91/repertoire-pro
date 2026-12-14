/* Goal: change how the app is set for you: your account, set-up, the look, the Sound check and two switches. */
import { ChevronRight } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { copy } from '../core/copy';
import { editsContent, type MyRole } from '../core/roles';
import { canPreviewCoachSide } from '../core/coachsample';
import { user } from '../data/auth';
import { loadPlan, usePlan } from '../data/billing';
import { myRole } from '../data/roles';
import { setTips, tipsOn } from '../data/setup';
import { cantaAdjust, onProgram, setCantaAdjust } from '../data/programs';
import { back, navigate, type Route } from '../shell/router';
import { fixLineOn, setFixLineOn } from '../shell/settings';
import { BackButton } from '../ui/BackButton';

const ENTRIES: Array<[string, Route]> = [
  [copy.profile.account, '/profile/account'],
  [copy.profile.setup, '/profile/setup'],
  [copy.profile.look, '/profile/look'],
  [copy.profile.soundCheck, '/profile/sound-check'],
];

/* Settings (Build 15, Part 8): what the profile's own list held until now, on its own page, a row down from the
   profile. Nothing here is new: the same rows and the same two switches. */
export function Settings() {
  const [tips, setT] = useState(tipsOn);
  const [fix, setF] = useState(fixLineOn);
  const [role, setRole] = useState<MyRole | null>(null);
  useEffect(() => {
    let live = true;
    void myRole().then((r) => live && setRole(r));
    void loadPlan();
    return () => {
      live = false;
    };
  }, []);
  const plan = usePlan();
  return (
    <>
      <BackButton label={copy.pages.profile} onBack={() => back('/profile')} />
      <h1>{copy.profile.settings}</h1>
      {ENTRIES.map(([label, to]) => (
        <button key={to} type="button" className="btn btn-quiet btn-row" id={'go-' + to.split('/').pop()} onClick={() => navigate(to, 'screen')}>
          <span>{label}</span>
          <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      ))}
      {/* a duo or family (test only, or for someone already in one) */}
      {(plan?.can_open || plan?.group) && (
        <button type="button" className="btn btn-quiet btn-row" id="go-group" onClick={() => navigate('/profile/group', 'screen')}>
          <span>{copy.billing.groupGo}</span>
          <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
      {/* the coach side, a preview on sample data, for the owner and the test accounts (Build 16, Part 8) */}
      {canPreviewCoachSide(user()?.email, role?.role) && (
        <button type="button" className="btn btn-quiet btn-row" id="go-coach-side" onClick={() => navigate('/profile/coach-side', 'screen')}>
          <span>{copy.coachSide.go}</span>
          <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
      {editsContent(role) && (
        <button type="button" className="btn btn-quiet btn-row" id="go-content" onClick={() => navigate('/profile/content', 'screen')}>
          <span>{copy.media.go}</span>
          <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
      <CantaSetting />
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

/* Settings > Canta (Build 16, Part 6): how Canta changes the singer's plan, changeable any time, mid-program too */
function CantaSetting() {
  const a = useSyncExternalStore(onProgram, cantaAdjust);
  return (
    <fieldset className="card" id="canta-setting">
      <legend>{copy.profile.canta}</legend>
      <div className="lesson-options" role="radiogroup" aria-label={copy.profile.canta}>
        {(['auto', 'ask'] as const).map((x) => (
          <button key={x} type="button" className="choice" role="radio" id={'canta-' + x} aria-checked={a === x} onClick={() => void setCantaAdjust(x)}>
            <span>{x === 'auto' ? copy.profile.cantaAuto : copy.profile.cantaAsk}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
