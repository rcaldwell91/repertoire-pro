/* Goal: show the tab is here, until it is built. */
import { copy } from '../core/copy';
import type { Tab } from '../shell/router';

/* Each tab shows its name. The Coach tab, which has nothing else yet, says
   coaches are coming (Big build 9, draft words). */
export function TabPage(props: { tab: Tab }) {
  return (
    <>
      <h1>{copy.tabs[props.tab]}</h1>
      {props.tab === 'coach' && <p className="hint" id="coach-soon">{copy.coachTab.soon}</p>}
    </>
  );
}
