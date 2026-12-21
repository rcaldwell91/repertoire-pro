/* Goal: find any take you kept, by kind, and hear it. */
import { downloadTake } from '../data/download';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { MoreHorizontal, Play } from 'lucide-react';
import { copy, fill } from '../core/copy';
import { fxFrom, fxNow, FX_KEY } from '../core/effects';
import { beforeOf } from '../core/practise';
import { wav } from '../core/resample';
import { gainOf } from '../core/song';
import { clock } from '../core/time';
import { chosenBefore, chooseBefore, clearBefore, onBefore } from '../data/before';
import { keepLevel, listSongs, onSongs, type Song } from '../data/songs';
import { allPairs, dropPair, onPairs, type Pair, type Said } from '../data/speak';
import { deleteTake, myCoaches, onTakes, takeName, takesOfKind, takeUrl, undoDelete, UNDO_MS, type StoredTake } from '../data/takes';
import { TakeRename } from '../ui/TakeRename';
import { hiddenTakes, hideTake, onHidden } from '../data/hiddentakes';
import { useConductor, useSnapshot } from '../shell/conductor-context';
import { localStore } from '../shell/env';
import { handOff } from '../shell/handoff';
import { useUser } from '../shell/hooks';
import { pianoStep } from '../shell/piano-step';
import { back, libSendRoute, navigate, sendRoute, songRoute } from '../shell/router';
import { BackButton } from '../ui/BackButton';
import { SearchBox } from '../ui/Search';
import { matching } from '../core/playlists';
import { useLongPress } from '../ui/longpress';
import { OptionsSheet } from '../ui/OptionsSheet';
import { takeActs } from './TakesList';
import { PlaylistPick } from '../ui/PlaylistPick';
import type { Kind } from './LibraryHome';
import { when, where } from './TakesList';

/* One kind's takes in Library (Robert, 2 Dec; Build 15, Part 7: under Library's Takes). The takes stay where they
   are kept (Free sing, a song's page, an exercise's takes, Speak it, then sing it); nothing is moved, and who can
   read or write them is as before: a take is on this phone and in the singer's own place online, a Speak it, then
   sing it pair on this phone only. Each is heard the way it is heard where it is kept, and offers the same choices:
   Sing over (Free sing), Next to your Before, Make this my Before; and Delete, asked first. A long press, or the
   More button, opens a take's menu: Rename, Add to playlist, Send to a coach (any kind of take, only when the
   singer has a coach), and the rest. Practise a line keeps no recordings, so it has no folder. */

/* a Speak it, then sing it pair as something to hear: its two recordings */
const saidUrl = (s: Said) => URL.createObjectURL(new Blob([wav([s.samples], s.rate)], { type: 'audio/wav' }));

/** One kind's takes: newest first, by name or song, date and length */
export function KindTakes(props: { kind: Kind }) {
  const kind = props.kind;
  const c = useConductor();
  const snap = useSnapshot();
  const me = useUser();
  const owner = 'library:' + kind;
  const playing = c.active() && snap.owner === owner;
  const [heard, setHeard] = useState<string | null>(null);
  const [q, setQ] = useState('');
  /* hidden ones stay out of the folder (Build 16, Part 6); Show brings them back from Takes' "Hidden (n)" */
  const [hidden, setHidden] = useState(hiddenTakes);
  useEffect(() => onHidden(() => setHidden(hiddenTakes())), []);
  /* Send to a coach is offered only to a singer who has one (signed in, linked, reachable) */
  const [hasCoach, setHasCoach] = useState(false);
  useEffect(() => {
    if (!me) return;
    let live = true;
    myCoaches().then((cs) => live && setHasCoach(!!cs?.length), () => undefined);
    return () => {
      live = false;
    };
  }, [me]);

  /* what is kept: takes, or (Speak it, then sing it) pairs */
  const [takes, setTakes] = useState<StoredTake[] | null>(null);
  const [pairs, setPairs] = useState<Pair[] | null>(null);
  useEffect(() => {
    let live = true;
    if (kind === 'speak') {
      const load = () => void allPairs().then((p) => live && setPairs(p));
      load();
      const off = onPairs(load);
      return () => {
        live = false;
        off();
      };
    }
    const load = () => void takesOfKind(kind).then((t) => live && setTakes(t), () => live && setTakes([]));
    load();
    const off = onTakes(load);
    return () => {
      live = false;
      off();
    };
  }, [kind]);

  /* the songs on this phone: a song's take is heard over its music, a pair
     is named by its song */
  const [songs, setSongs] = useState<ReadonlyMap<string, Song>>(new Map());
  useEffect(() => {
    if (kind !== 'learn' && kind !== 'speak') return;
    let live = true;
    const load = () => void listSongs().then((ss) => live && setSongs(new Map(ss.map((s) => [s.id, s]))), () => undefined);
    load();
    const off = onSongs(load);
    return () => {
      live = false;
      off();
    };
  }, [kind]);

  /* each song's Before (the first take kept, or the one chosen), by its title */
  const [chosen, setChosen] = useState<ReadonlyMap<string, string | null>>(new Map());
  const titles = useMemo(() => [...new Set((kind === 'learn' ? takes ?? [] : []).map((t) => t.songTitle))], [kind, takes]);
  useEffect(() => {
    if (!titles.length) return;
    let live = true;
    const load = () => void Promise.all(titles.map(async (ti) => [ti, await chosenBefore(ti).catch(() => null)] as const))
      .then((pairs) => live && setChosen(new Map(pairs)));
    load();
    const off = onBefore(load);
    return () => {
      live = false;
      off();
    };
  }, [titles]);
  const beforeFor = (t: StoredTake): StoredTake | null => {
    if (kind !== 'learn' || !takes || !chosen.has(t.songTitle)) return null;
    return beforeOf(takes.filter((x) => x.songTitle === t.songTitle || x.songId === t.songId), chosen.get(t.songTitle) ?? null);
  };

  /* where each take can be heard from, ready before it is tapped */
  const [urls, setUrls] = useState<ReadonlyMap<string, string>>(new Map());
  const made = useRef<string[]>([]);
  useEffect(() => () => {
    c.forget(made.current);
    made.current.forEach((u) => URL.revokeObjectURL(u));
  }, [c]);
  useEffect(() => {
    if (!takes) return;
    const missing = takes.filter((t) => !urls.has(t.id) && (t.audio || t.path));
    if (!missing.length) return;
    let live = true;
    void Promise.all(missing.map(async (t) => [t.id, await takeUrl(t)] as const)).then((got) => {
      const ok = got.filter((p): p is readonly [string, string] => !!p[1]);
      ok.forEach(([, u]) => u.startsWith('blob:') && made.current.push(u));
      if (live && ok.length) setUrls((was) => new Map([...was, ...ok]));
    });
    return () => {
      live = false;
    };
  }, [takes, urls]);
  const pairUrls = useRef(new Map<string, string[]>());
  const urlsOfPair = (p: Pair): string[] => {
    const key = `${p.songId}:${p.spoken?.made ?? 0}:${p.sung?.made ?? 0}:${p.spoken?.seconds ?? 0}:${p.sung?.seconds ?? 0}`;
    let u = pairUrls.current.get(key);
    if (!u) {
      u = [p.spoken, p.sung].filter((s): s is Said => !!s).map(saidUrl);
      made.current.push(...u);
      pairUrls.current.set(key, u);
    }
    return u;
  };

  function hear(ev: SyntheticEvent, id: string, plan: () => Parameters<typeof c.start>[1] | null) {
    if (playing) {
      c.stop();
      if (heard === id) {
        setHeard(null);
        return;
      }
    }
    const p = plan();
    if (!p) return;
    setHeard(id);
    c.start(c.tap(ev.nativeEvent), p);
  }
  /* each heard as it is where it is kept */
  function hearTake(ev: SyntheticEvent, t: StoredTake) {
    const url = urls.get(t.id);
    if (!url) return;
    hear(ev, t.id, () => {
      if (kind === 'free') {
        /* through Free sing's effects as they are set now */
        c.setEffects(fxNow(fxFrom(localStore().get(FX_KEY))));
        return { owner, steps: [{ kind: 'song', urls: [url], from: t.songAt, gains: [1], starts: [t.songAt], effects: true }] };
      }
      if (kind === 'train') {
        const notes = (t.exercise?.notes ?? []).map(([m, at, d]) => ({ m, t: at, d }));
        return { owner, steps: [pianoStep(notes, { take: { url, songAt: t.songAt } })] };
      }
      /* a song's: over its music, from where it was sung, as on the song's page
         (its voice, music and take at their first places, the song at its level) */
      const s = songs.get(t.songId);
      const which = s?.voice && s.music ? 'full' : s?.voice30 && s.music30 ? 'first30' : null;
      if (!s || !which) return { owner, steps: [{ kind: 'song', urls: [url], from: t.songAt, gains: [1], starts: [t.songAt] }] };
      const parts = (which === 'full' ? [s.voice, s.music] : [s.voice30, s.music30]).map((b) => URL.createObjectURL(b as Blob));
      made.current.push(...parts);
      return { owner, steps: [{ kind: 'song', urls: [...parts, url], from: t.songAt, gains: [gainOf(100), gainOf(100), gainOf(100)], starts: [0, 0, t.songAt],
        level: s.level?.[which], onLevel: (lv: number) => void keepLevel(s.id, which, lv), songParts: 2 }] };
    });
  }
  /* any take through Free sing's effects as they are set now (Robert, 3 Dec):
     the take alone, as sung; nothing about it is changed */
  function hearWithFx(ev: SyntheticEvent, t: StoredTake) {
    const url = urls.get(t.id);
    if (!url) return;
    hear(ev, t.id, () => {
      c.setEffects(fxNow(fxFrom(localStore().get(FX_KEY))));
      return { owner, steps: [{ kind: 'song', urls: [url], from: t.songAt, effects: true, gains: [1], starts: [t.songAt] }] };
    });
  }
  function hearPair(ev: SyntheticEvent, p: Pair) {
    hear(ev, 'pair:' + p.songId, () => ({ owner, steps: urlsOfPair(p).map((url) => ({ kind: 'note' as const, url })) }));
  }

  /* the menu, and Delete asked first */
  const [menu, setMenu] = useState<string | null>(null);
  /* a take's name being changed in its row (Robert, 11 Dec) */
  const [renaming, setRenaming] = useState<string | null>(null);
  /* a take being added to a playlist, in its row (Build 15) */
  const [listing, setListing] = useState<string | null>(null);
  /* a take that couldn't be downloaded (3 Dec): said on its own row */
  const [dlFail, setDlFail] = useState<string | null>(null);
  const [sure, setSure] = useState<string | null>(null);
  const [undo, setUndo] = useState<string | null>(null);
  const [gone, setGone] = useState(false);
  const press = useLongPress((id) => {
    setSure(null);
    setRenaming(null);
    setListing(null);
    setMenu(id);
  });
  /* Build 22 (Robert, 21 Dec): Options on the list: a choice, then the take */
  const [options, setOptions] = useState(false);
  useEffect(() => {
    if (!undo && !gone) return;
    const t = setTimeout(() => {
      setUndo(null);
      setGone(false);
    }, UNDO_MS);
    return () => clearTimeout(t);
  }, [undo, gone]);
  function stopIf(id: string) {
    if (playing && heard === id) {
      c.stop();
      setHeard(null);
    }
  }
  function remove(id: string) {
    setSure(null);
    setMenu(null);
    stopIf(id);
    if (id.startsWith('pair:')) {
      void dropPair(id.slice(5));
      setGone(true);
      return;
    }
    deleteTake(id);
    setUndo(id);
  }

  const list = kind === 'speak' ? pairs && pairs.filter((p) => !hidden.has('pair:' + p.songId)) : takes && takes.filter((t) => !hidden.has(t.id));
  const title = copy.library.kinds[kind];
  /* search once there are more than 8 (Build 16, Part 5): by name or song */
  const shownTakes = matching((takes ?? []).filter((t) => !hidden.has(t.id)), q, (t) => takeName(t) + ' ' + t.songTitle);
  const shownPairs = matching((pairs ?? []).filter((p) => !hidden.has('pair:' + p.songId)), q, (p) => songs.get(p.songId)?.title ?? '');
  return (
    <>
      <BackButton label={copy.pages.library} onBack={() => back('/library/takes')} />
      <h1>{title}</h1>
      {list && list.length > 0 && (
        <button type="button" className="text-link" id="takes-options" aria-haspopup="dialog" onClick={() => setOptions(true)}>{copy.options.link}</button>
      )}
      {options && list && (
        <OptionsSheet id="takes-sheet" title={title} onClose={() => setOptions(false)}
          items={kind === 'speak' ? (pairs ?? []).filter((p) => !hidden.has('pair:' + p.songId)).map((p) => ({ id: 'pair:' + p.songId, label: songs.get(p.songId)?.title ?? '' }))
            : (takes ?? []).filter((t) => !hidden.has(t.id)).map((t) => ({ id: t.id, label: takeName(t) + ' · ' + when(t.created) }))}
          acts={takeActs(false).filter((a) => kind !== 'speak' || a.key !== 'rename')}
          onAct={(key, id) => {
            if (!id) return;
            setSure(null);
            setListing(null);
            if (key === 'rename') { setMenu(null); setRenaming(id); }
            if (key === 'delete') remove(id);
            if (key === 'more') { setRenaming(null); setMenu(id); }
          }} />
      )}
      <div className="undo-line" role="status" id="library-status">
        {undo && (
          <>
            <span>{copy.takes.deleted}</span>
            <button type="button" className="btn btn-quiet" id="library-undo" onClick={() => { undoDelete(undo); setUndo(null); }}>{copy.takes.undo}</button>
          </>
        )}
        {!undo && gone && <span>{copy.library.gone}</span>}
      </div>
      {list && !list.length && (
        <div id="library-empty">
          <p className="line">{copy.library.empty}</p>
        </div>
      )}
      <SearchBox id="takes-search" count={list?.length ?? 0} value={q} onChange={setQ} />
      {q && !(kind === 'speak' ? shownPairs : shownTakes).length && <p className="line" id="takes-no-match">{copy.library.noMatch}</p>}
      <ul className="takes library-takes" aria-label={title}>
        {kind === 'speak'
          ? shownPairs.map((p) => {
            const id = 'pair:' + p.songId;
            const at = Math.max(p.spoken?.made ?? 0, p.sung?.made ?? 0);
            const song = songs.get(p.songId)?.title ?? '';
            const parts = p.spoken && p.sung ? fill(copy.library.speakParts, { spoken: clock(p.spoken.seconds), sung: clock(p.sung.seconds) })
              : p.spoken ? fill(copy.library.spokenOnly, { spoken: clock(p.spoken.seconds) }) : fill(copy.library.sungOnly, { sung: clock(p.sung?.seconds ?? 0) });
            return (
              <li key={id} className="take-row" data-take={id} data-playing={playing && heard === id} {...press(id)}>
                <button type="button" className="take-hear" aria-label={copy.library.hearBoth} onClick={(e) => hearPair(e, p)}>
                  <Play size={20} aria-hidden="true" />
                  <span>
                    {at ? fill(copy.library.speakRow, { song, date: when(at) }) : song}
                    <span className="sub take-length">{parts}</span>
                    <span className="sub take-where">{copy.library.onPhone}</span>
                  </span>
                </button>
                {rowMenu(id, null)}
              </li>
            );
          })
          : shownTakes.map((t) => {
            const before = beforeFor(t);
            const label = kind === 'free'
              ? fill(copy.free.row, { name: takeName(t), date: when(t.created), length: clock(t.seconds) })
              : t.rightPct == null
                ? fill(copy.takes.rowSongUnscored, { song: takeName(t), date: when(t.created), length: clock(t.seconds) })
                : fill(copy.takes.rowSong, { song: takeName(t), date: when(t.created), length: clock(t.seconds), pct: t.rightPct });
            return (
              <li key={t.id} className="take-row" data-take={t.id} data-playing={playing && heard === t.id} data-before={before?.id === t.id} {...press(t.id)}>
                <button type="button" className="take-hear" aria-label={copy.takes.hear} disabled={!urls.has(t.id)} onClick={(e) => hearTake(e, t)}>
                  <Play size={20} aria-hidden="true" />
                  <span>
                    {label}
                    <span className="sub take-where">{where(t, !!me)}</span>
                    {before?.id === t.id && <span className="take-before">{copy.takes.before}</span>}
                  </span>
                </button>
                {kind === 'free' && menu !== t.id && sure !== t.id && (
                  <button type="button" className="btn btn-quiet take-sing-over" disabled={!urls.has(t.id)}
                    onClick={() => { stopIf(t.id); handOff({ kind: 'over', takeId: t.id }); navigate('/sing/free', 'screen'); }}>
                    {copy.free.singOver}
                  </button>
                )}
                {renaming === t.id ? <TakeRename take={t} onDone={() => setRenaming(null)} />
                  : listing === t.id ? <PlaylistPick item={{ kind: 'take', id: t.id }} onDone={() => setListing(null)} /> : rowMenu(t.id, t)}
                {dlFail === t.id && <span className="line problem take-dl-failed" role="status">{copy.download.failed}</span>}
              </li>
            );
          })}
      </ul>
    </>
  );

  function rowMenu(id: string, t: StoredTake | null) {
    if (sure === id) {
      return (
        <span className="take-menu take-sure" role="group" aria-label={t ? copy.library.sure : copy.library.surePair}>
          <span className="take-sure-q">{t ? copy.library.sure : copy.library.surePair}</span>
          <button type="button" className="btn btn-quiet take-keep" onClick={() => setSure(null)}>{copy.library.no}</button>
          <button type="button" className="btn btn-quiet take-delete-yes" onClick={() => remove(id)}>{copy.library.yes}</button>
        </span>
      );
    }
    if (menu !== id) {
      return (
        <button type="button" className="round take-more" aria-label={copy.takes.more} onClick={() => setMenu(id)}>
          <MoreHorizontal size={22} aria-hidden="true" />
        </button>
      );
    }
    const before = t ? beforeFor(t) : null;
    const song = t ? songs.get(t.songId) : undefined;
    return (
      <span className="take-menu">
        {t && (
          <button type="button" className="btn btn-quiet take-rename-go" onClick={() => { setMenu(null); setRenaming(t.id); }}>
            {copy.takes.rename}
          </button>
        )}
        {t && (
          <button type="button" className="btn btn-quiet take-playlist" onClick={() => { setMenu(null); setListing(t.id); }}>
            {copy.library.addTo}
          </button>
        )}
        {/* any kept take, of any kind, to a coach: only for a singer who has one (Build 15) */}
        {t && hasCoach && (
          <button type="button" className="btn btn-quiet take-send" onClick={() => {
            setMenu(null);
            stopIf(t.id);
            navigate(kind === 'learn' && song ? sendRoute(t.songId, t.id) : libSendRoute(t.id), 'screen');
          }}>
            {copy.takes.send}
          </button>
        )}
        {t && before && before.id !== t.id && song && (
          <button type="button" className="btn btn-quiet take-compare"
            onClick={() => { setMenu(null); stopIf(t.id); handOff({ kind: 'compare', takeId: t.id }); navigate(songRoute(t.songId), 'screen'); }}>
            {copy.takes.compare}
          </button>
        )}
        {t && before?.id === t.id && (
          <button type="button" className="btn btn-quiet take-clear-before" onClick={() => { setMenu(null); void clearBefore(t.songTitle); }}>
            {copy.takes.clearBefore}
          </button>
        )}
        {t && kind === 'learn' && chosen.has(t.songTitle) && before?.id !== t.id && (
          <button type="button" className="btn btn-quiet take-make-before" onClick={() => { setMenu(null); void chooseBefore(t.songTitle, t.id); }}>
            {copy.takes.makeBefore}
          </button>
        )}
        {t && kind !== 'free' && (
          <button type="button" className="btn btn-quiet take-fx" disabled={!urls.has(t.id)} onClick={(ev) => { setMenu(null); hearWithFx(ev, t); }}>
            {copy.library.hearFx}
          </button>
        )}
        {t && (
          <button type="button" className="btn btn-quiet take-download" onClick={() => {
            setMenu(null);
            void downloadTake(t).then((ok) => setDlFail(ok ? null : t.id));
          }}>
            {copy.download.button}
          </button>
        )}
        <button type="button" className="btn btn-quiet take-hide" onClick={() => { setMenu(null); stopIf(id); hideTake(id); }}>
          {copy.library.hide}
        </button>
        <button type="button" className="btn btn-quiet take-delete" onClick={() => { setMenu(null); setSure(id); }}>
          {copy.takes.delete}
        </button>
        <button type="button" className="btn btn-quiet take-menu-close" onClick={() => setMenu(null)}>{copy.library.done}</button>
      </span>
    );
  }
}
