/* Goal: hear, keep or send a take of this song. */
import { useEffect, useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { MoreHorizontal, Play } from 'lucide-react';
import { copy, fill } from '../core/copy';
import { clock } from '../core/time';
import { deleteTake, lastSent, takeName, takeUrl, undoDelete, UNDO_MS, type StoredTake } from '../data/takes';
import { TakeRename } from '../ui/TakeRename';
import { chooseBefore, clearBefore } from '../data/before';
import { beforeOf } from '../core/practise';
import { useChosenBefore, useTakes, useUser } from '../shell/hooks';
import { navigate, sendRoute } from '../shell/router';
import { OptionsSheet } from '../ui/OptionsSheet';
import { useLongPress } from '../ui/longpress';

/* "Your takes" for one song, under the sound card: newest first, with the
   date, the length and the right-note % the app measured; where each one
   has got to online; tap to hear one; a small menu to delete, with undo.
   A song's Before (Robert's song feature, approved 16 Nov) is marked: the
   first take saved, or the one the singer chose; any other can be heard
   next to it, or made the Before instead. */

export function when(ms: number): string {
  return new Date(ms).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function where(t: StoredTake, signedIn: boolean): string {
  const names = (cs: readonly { name: string }[]) => cs.map((x) => x.name).join(', ');
  if (t.sendTo.length) return fill(copy.takes.sending, { names: names(t.sendTo) });
  if (t.sent.length) return fill(copy.takes.sent, { names: names(t.sent) });
  if (t.path) return copy.takes.saved;
  if (t.progress != null) return fill(copy.takes.uploading, { n: Math.floor(t.progress * 100) });
  return signedIn ? copy.takes.onPhone : copy.takes.signIn;
}

export function TakesList(props: { songId: string | null; title?: string; playing: string | null; showSong?: boolean;
  /** a line for an empty list, on a page that is only this list (an empty page would look broken: Build 16, Part 9) */
  empty?: string;
  /** the menu to send or delete; an exercise's takes are only heard for now (Robert, 28 Oct) */
  menu?: boolean;
  onPlay: (ev: SyntheticEvent, t: StoredTake, url: string) => void;
  /** a song's takes: this one next to the Before, both lines on the map */
  onCompare?: (t: StoredTake, url: string, before: StoredTake, beforeUrl: string) => void;
  /** Free sing's takes (1 Dec): each by its name, with Sing over on the row;
      kept private (no Send: a coach hears a song's or an exercise's) */
  onSingOver?: (ev: SyntheticEvent, t: StoredTake, url: string) => void }) {
  const takes = useTakes(props.songId, props.title);
  /* the Before: only for a song's own takes */
  const befores = !!props.onCompare && !!props.title && !props.showSong;
  const chosen = useChosenBefore(befores ? props.title : undefined);
  const before = befores && takes && chosen !== undefined ? beforeOf(takes, chosen) : null;
  /* where each take can be heard from, ready before it is tapped (a take
     kept online only needs a signed link first) */
  const [urls, setUrls] = useState<ReadonlyMap<string, string>>(new Map());
  const made = useRef<string[]>([]);
  useEffect(() => () => made.current.forEach((u) => URL.revokeObjectURL(u)), []);
  useEffect(() => {
    if (!takes) return;
    const missing = takes.filter((t) => !urls.has(t.id) && (t.audio || t.path));
    if (!missing.length) return;
    let live = true;
    void Promise.all(missing.map(async (t) => [t.id, await takeUrl(t)] as const)).then((pairs) => {
      const got = pairs.filter((p): p is readonly [string, string] => !!p[1]);
      got.forEach(([, u]) => u.startsWith('blob:') && made.current.push(u));
      if (live && got.length) setUrls((was) => new Map([...was, ...got]));
    });
    return () => {
      live = false;
    };
  }, [takes, urls]);
  const me = useUser();
  const [menu, setMenu] = useState<string | null>(null);
  /* a take's name being changed in its row (Robert, 11 Dec) */
  const [renaming, setRenaming] = useState<string | null>(null);
  const [undo, setUndo] = useState<string | null>(null);
  /* Build 22 (Robert, 21 Dec): Options on the list, and a long press on a take for its own choices */
  const [options, setOptions] = useState<{ item: string | null } | null>(null);
  const press = useLongPress((id) => setOptions({ item: id }));
  /* "Sent to …", once the coaches really have it, during this visit */
  const [since] = useState(() => Date.now());
  const ls = lastSent();
  const confirm = ls && ls.songId === props.songId && ls.at >= since ? fill(copy.takes.sent, { names: ls.names }) : null;
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), UNDO_MS);
    return () => clearTimeout(t);
  }, [undo]);

  if (takes && !takes.length && !undo && props.empty) return <p className="line" id="takes-empty">{props.empty}</p>;
  if (!takes || (!takes.length && !undo)) return null;
  return (
    <section className="takes" aria-label={copy.takes.title} id="your-takes">
      <h2>{copy.takes.title}</h2>
      {props.menu !== false && takes.length > 0 && (
        <button type="button" className="text-link" id="takes-options" aria-haspopup="dialog" onClick={() => setOptions({ item: null })}>{copy.options.link}</button>
      )}
      {options && (
        <OptionsSheet id="takes-sheet" title={copy.takes.title} item={options.item} onClose={() => setOptions(null)}
          items={takes.map((t) => ({ id: t.id, label: props.showSong || props.onSingOver ? takeName(t) + ' · ' + when(t.created) : when(t.created) }))}
          acts={takeActs(!!options.item)}
          onAct={(key, id) => {
            if (!id) return;
            if (key === 'rename') setRenaming(id);
            if (key === 'delete') { setMenu(null); deleteTake(id); setUndo(id); }
            if (key === 'more') setMenu(id);
          }} />
      )}
      <div className="undo-line" role="status">
        {!undo && confirm && <span id="take-confirm">{confirm}</span>}
        {undo && (
          <>
            <span>{copy.takes.deleted}</span>
            <button type="button" className="btn btn-quiet" id="undo-delete" onClick={() => { undoDelete(undo); setUndo(null); }}>
              {copy.takes.undo}
            </button>
          </>
        )}
      </div>
      <ul>
        {takes.map((t) => (
          <li key={t.id} className="take-row" data-take={t.id} data-playing={props.playing === t.id} data-before={before?.id === t.id} {...(props.menu === false ? {} : press(t.id))}>
            <button type="button" className="take-hear" aria-label={copy.takes.hear} disabled={!urls.has(t.id)}
              onClick={(e) => { const u = urls.get(t.id); if (u) props.onPlay(e, t, u); }}>
              <Play size={20} aria-hidden="true" />
              <span>
                {props.onSingOver
                  ? fill(copy.free.row, { name: takeName(t), date: when(t.created), length: clock(t.seconds) })
                  : props.showSong
                  ? t.rightPct == null
                    ? fill(copy.takes.rowSongUnscored, { song: takeName(t), date: when(t.created), length: clock(t.seconds) })
                    : fill(copy.takes.rowSong, { song: takeName(t), date: when(t.created), length: clock(t.seconds), pct: t.rightPct })
                  : t.rightPct == null
                    ? fill(copy.takes.rowUnscored, { date: when(t.created), length: clock(t.seconds) })
                    : fill(copy.takes.row, { date: when(t.created), length: clock(t.seconds), pct: t.rightPct })}
                {t.name && !props.onSingOver && !props.showSong && <span className="sub take-name">{t.name}</span>}
                <span className="sub take-where">{where(t, !!me)}</span>
                {before?.id === t.id && <span className="take-before" id="take-before">{copy.takes.before}</span>}
              </span>
            </button>
            {props.onSingOver && menu !== t.id && (
              <button type="button" className="btn btn-quiet take-sing-over" disabled={!urls.has(t.id)}
                onClick={(e) => { const u = urls.get(t.id); if (u) props.onSingOver?.(e, t, u); }}>
                {copy.free.singOver}
              </button>
            )}
            {renaming === t.id ? <TakeRename take={t} onDone={() => setRenaming(null)} /> : props.menu === false ? null : menu === t.id ? (
              <span className="take-menu">
                {before && before.id !== t.id && props.onCompare && (
                  <button type="button" className="btn btn-quiet take-compare" disabled={!urls.has(t.id) || !urls.has(before.id)}
                    onClick={() => { const u = urls.get(t.id), b = urls.get(before.id); setMenu(null); if (u && b) props.onCompare?.(t, u, before, b); }}>
                    {copy.takes.compare}
                  </button>
                )}
                {before?.id === t.id && props.title && (
                  <button type="button" className="btn btn-quiet take-clear-before" onClick={() => { setMenu(null); void clearBefore(props.title as string); }}>
                    {copy.takes.clearBefore}
                  </button>
                )}
                {befores && takes && chosen !== undefined && before?.id !== t.id && props.title && (
                  <button type="button" className="btn btn-quiet take-make-before" onClick={() => { setMenu(null); void chooseBefore(props.title as string, t.id); }}>
                    {copy.takes.makeBefore}
                  </button>
                )}
                {!props.onSingOver && (
                  <button type="button" className="btn btn-quiet take-send" onClick={() => { setMenu(null); navigate(sendRoute(t.songId, t.id), 'screen'); }}>
                    {copy.takes.send}
                  </button>
                )}
                <button type="button" className="btn btn-quiet take-rename-go" onClick={() => { setMenu(null); setRenaming(t.id); }}>
                  {copy.takes.rename}
                </button>
                <button type="button" className="btn btn-quiet take-delete" onClick={() => { setMenu(null); deleteTake(t.id); setUndo(t.id); }}>
                  {copy.takes.delete}
                </button>
              </span>
            ) : (
              <button type="button" className="round take-more" aria-label={copy.takes.more} onClick={() => setMenu(t.id)}>
                <MoreHorizontal size={22} aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** a take list's choices (Build 22): from Options, each asks which take; from a long press, that take's own */
export function takeActs(one: boolean) {
  const o = copy.options;
  return [
    { key: 'rename', label: one ? o.rename : o.renameTake },
    { key: 'more', label: one ? o.more : o.moreTake },
    { key: 'delete', label: one ? o.delete : o.deleteTake, danger: true },
  ];
}
