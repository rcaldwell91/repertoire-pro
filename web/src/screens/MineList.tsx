/* Goal: open, put in order, or bring back one of your own exercises. */
import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react';
import { BackButton } from '../ui/BackButton';
import { copy, fill } from '../core/copy';
import { back, mineEditRoute, navigate } from '../shell/router';
import type { Exercise } from '../core/exercises';
import { loadMine, mineCanOrder, mineFailed, mineList, mineLoaded, mineRemoved, moveMine, onMine, undoRemoveMine } from '../data/mine';

/* Your exercises, as a list to manage (Build 20, Part 1.3): open one to change it, put them in order, and Undo
   a delete. Only the signed-in person's own rows are ever listed: the server shows nobody anyone else's. */
export function MineList() {
  const [list, setList] = useState<readonly Exercise[]>(mineList());
  const [, tick] = useState(0);
  const [order, setOrder] = useState(false);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  useEffect(() => {
    const off = onMine(() => {
      setList(mineList());
      tick((n) => n + 1);
    });
    void loadMine();
    void mineCanOrder().then(setOrder);
    return off;
  }, []);
  const removed = mineRemoved();
  async function move(id: string, by: -1 | 1) {
    if (busy) return;
    setBusy(true);
    const ok = await moveMine(id, by);
    setBusy(false);
    setSaid(ok ? null : copy.mineEdit.notMoved);
  }
  return (
    <>
      <BackButton label={copy.tabs.train} onBack={() => back('/train')} />
      <h1>{copy.mineEdit.orderTitle}</h1>
      {!mineLoaded() && <p className="hint" role="status">{copy.mineEdit.loading}</p>}
      {mineLoaded() && mineFailed() && <p className="problem" role="status" id="mine-list-offline">{copy.mineEdit.offlineOpen}</p>}
      {removed && (
        <p className="line" id="mine-removed" role="status">{fill(copy.mineEdit.deleted, { name: removed.title })}{' '}
          <button type="button" className="text-link" id="mine-undo" onClick={() => void undoRemoveMine()}>{copy.mineEdit.undo}</button>
        </p>
      )}
      {said && <p className="line problem" role="status" id="mine-list-said">{said}</p>}
      <div className="mine-list" id="mine-manage" role="list">
        {list.map((e, i) => {
          const id = e.id.replace(/^mine-/, '');
          return (
            <div key={e.id} className="mine-manage-row" role="listitem" data-mine-row={id}>
              <button type="button" className="btn btn-quiet btn-row" id={'mine-open-' + id} onClick={() => navigate(mineEditRoute(id), 'screen')}>
                <span className="row-text"><strong>{copy.ex[e.id].name}</strong></span>
                <ChevronRight size={24} strokeWidth={2} aria-hidden="true" />
              </button>
              {order && (
                <span className="mine-move">
                  <button type="button" className="icon-btn" id={'mine-up-' + id} aria-label={copy.mineEdit.moveUp} disabled={busy || i === 0} onClick={() => void move(id, -1)}>
                    <ChevronUp size={22} aria-hidden="true" />
                  </button>
                  <button type="button" className="icon-btn" id={'mine-down-' + id} aria-label={copy.mineEdit.moveDown} disabled={busy || i === list.length - 1} onClick={() => void move(id, 1)}>
                    <ChevronDown size={22} aria-hidden="true" />
                  </button>
                </span>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
