/* Goal: delete your own account, knowing exactly what goes, after saving your takes. */
import { useEffect, useState } from 'react';
import { copy, fill } from '../core/copy';
import { countWhatGoes, deleteMyAccount, type CountResult, type DeleteResult } from '../data/account';
import { useUser } from '../shell/hooks';
import { back, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { toTop } from '../shell/pinned';

/* Robert, 3 Dec (Part 5): a singer can delete their own account. It says
   plainly what will be deleted, offers to download takes first, and asks
   before anything goes. Nothing destructive sits next to the main action. */
export function DeleteAccount() {
  const me = useUser();
  const [count, setCount] = useState<CountResult | null>(null);
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<DeleteResult | null>(null);

  useEffect(() => {
    if (!me) return;
    let live = true;
    void countWhatGoes().then((c) => live && setCount(c));
    return () => {
      live = false;
    };
  }, [me]);

  async function go() {
    setBusy(true);
    setDone(await deleteMyAccount());
    setBusy(false);
    setSure(false);
  }

  if (done === 'deleted') {
    return (
      <>
        <h1>{copy.del.title}</h1>
        <p className="line" id="del-done">{copy.del.done}</p>
      </>
    );
  }

  return (
    <>
      <BackButton label={copy.del.back} onBack={() => back('/profile/account')} />
      <h1>{copy.del.title}</h1>
      {!me && <p className="line" id="del-signed-out">{copy.del.signedOut}</p>}
      {me && (
        <>
          {/* are you sure: on top, where the page goes back up to, with what goes listed under it (Build 20) */}
          {sure && (
            <div className="card" role="group" aria-label={copy.del.sure} id="del-sure">
              <p className="line">{copy.del.sure}</p>
              <button type="button" className="btn" id="del-keep" onClick={() => setSure(false)}>{copy.del.keep}</button>
              <div className="gap" />
              <button type="button" className="text-link" id="del-yes" disabled={busy} onClick={() => void go()}>
                {busy ? copy.del.deleting : copy.del.yes}
              </button>
            </div>
          )}
          <p className="line">{copy.del.what}</p>
          <ul className="del-list" id="del-list">
            <li>{copy.del.account}</li>
            <li>{count?.ok ? fill(copy.del.takes, { n: count.goes.files }) : copy.del.takesAll}</li>
            <li>{count?.ok ? fill(copy.del.results, { n: count.goes.results }) : copy.del.resultsAll}</li>
            <li>{copy.del.links}</li>
            <li>{copy.del.programs}</li>
            <li>{copy.del.ratings}</li>
            <li>{copy.del.aiPlans}</li>
            <li>{copy.del.helpAsks}</li>
            <li>{copy.del.phone}</li>
          </ul>
          <p className="line">{copy.del.keepFirst}</p>
          <button type="button" className={sure ? 'btn btn-quiet' : 'btn'} id="del-download" onClick={() => navigate('/library/takes', 'screen')}>
            {copy.del.download}
          </button>
          <div className="gap" />
          <div className="gap" />
          {count && !count.ok && count.why === 'not-ready' && <p className="line problem" id="del-not-ready">{copy.del.notReady}</p>}
          {count && !count.ok && count.why === 'offline' && <p className="line problem" id="del-offline">{copy.del.offline}</p>}
          {!sure && (
            <button type="button" className="text-link" id="del-start" disabled={!count?.ok || busy} onClick={() => { setSure(true); toTop(); }}>
              {copy.del.start}
            </button>
          )}
          {done && (
            <p className="line problem" role="status" id="del-failed">
              {done === 'not-ready' ? copy.del.notReady : done === 'files-left' ? copy.del.filesLeft : copy.del.offline}
            </p>
          )}
        </>
      )}
    </>
  );
}
