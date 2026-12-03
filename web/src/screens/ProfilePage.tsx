/* Goal: reach your account, set-up, tips, the look and the Sound check. */
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { copy } from '../core/copy';
import { setTips, tipsOn } from '../data/setup';
import { navigate, type Route } from '../shell/router';

const ENTRIES: Array<[string, Route]> = [
  [copy.profile.account, '/profile/account'],
  [copy.profile.setup, '/profile/setup'],
  [copy.profile.look, '/profile/look'],
  [copy.profile.soundCheck, '/profile/sound-check'],
];

export function ProfilePage() {
  const [tips, setT] = useState(tipsOn);
  return (
    <>
      <h1>{copy.tabs.profile}</h1>
      {ENTRIES.map(([label, to]) => (
        <button key={to} type="button" className="btn btn-quiet btn-row" id={'go-' + to.split('/').pop()}
          onClick={() => navigate(to, 'screen')}>
          <span>{label}</span>
          <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      ))}
      {/* the walkthrough's tips stay reachable here (Robert, 3 Dec) */}
      <button type="button" className="btn btn-quiet btn-row" id="tips" role="switch" aria-checked={tips}
        onClick={() => {
          setTips(!tips);
          setT(!tips);
        }}>
        <span>{tips ? copy.profile.tipsOn : copy.profile.tipsOff}</span>
      </button>
    </>
  );
}
