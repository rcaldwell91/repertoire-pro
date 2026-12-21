import { StrictMode } from 'react';
import { startPicture } from './data/picture';
import { startCoach } from './data/coach';
import { createRoot } from 'react-dom/client';
import { Conductor } from './audio/conductor/conductor';
import { WebEngine } from './audio/engine-web/web-engine';
import { copy } from './core/copy';
import { browserEnv, localStore } from './shell/env';
import { App } from './shell/App';
import { noteFirstVisit, startRouter } from './shell/router';
import { startTheme } from './shell/theme';
import { startAuth } from './data/auth';
import { startBilling } from './data/billing';
import { resumeSplits, watchSignIns } from './data/split';
import { startRangeSync } from './data/range';
import { purgeRemoved, recleanNames } from './data/songs';
import { startTakeSync } from './data/takes';
import { startRatingSync } from './data/weeks';
import { startRunSync } from './data/programs';
import { startResultSync } from './data/results';
import { loadLevelNames, startLevels } from './data/levels';
import { startXp } from './data/xp';
/* plans the AI made, known before any screen asks for the program under way (Big build 5) */
import { startMadeSync } from './data/aiplans';
import { startStore } from './data/db';
import '@fontsource/quicksand/500.css';
import '@fontsource/quicksand/600.css';
import '@fontsource/quicksand/700.css';
import './ui/colors.css';
import './ui/tokens.css';

/* The one place the engine is made. Later the phone app swaps in a native
   engine here and nothing else changes (RULEBOOK 1). */
/* a brand-new visitor is known before anything is kept on the phone (Build 13: the first screen) */
noteFirstVisit();
const conductor = new Conductor(new WebEngine(), browserEnv(), localStore());
document.title = copy.app.name;
startTheme();

/* A magic link arrives with the sign-in in the address. Let the sign-in
   read it before the router does, then go to Account. */
const fromLink = /(^#|&)(access_token|error_description)=/.test(location.hash);
void startAuth().finally(() => {
  if (fromLink) history.replaceState(null, '', location.pathname + location.search + '#/profile/account');
  startRouter();
  createRoot(document.getElementById('root') as HTMLElement).render(
    <StrictMode>
      <App conductor={conductor} />
    </StrictMode>,
  );
  startStore();
  watchSignIns();
  startRangeSync();
  /* songs removed in a session that closed before its Undo ran out (Build 13) */
  void purgeRemoved();
  void recleanNames().catch(() => 0);
  void resumeSplits();
  startTakeSync();
  startPicture();
  startCoach();
  startRatingSync();
  startRunSync();
  startResultSync();
  startLevels();
  startXp();
  startBilling();
  void loadLevelNames();
  startMadeSync();
});
