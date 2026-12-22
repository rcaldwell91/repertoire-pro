import { WirelessNote } from './WirelessNote';
import type { ReactNode, SyntheticEvent } from 'react';
import { Check, Pause, Play, RotateCcw, Settings, SkipForward, X } from 'lucide-react';
import { copy } from '../core/copy';

/* The singing screen's one layout (RULEBOOK 1b; Robert, 28 Oct). Every
   singing screen is drawn through this, and where each part sits is set
   here and in its one CSS rule (.sing, in tokens.css), nowhere else, so the
   path map can move them later without touching an exercise. The controls
   are built here once: Pause (Resume once paused), Restart, the gear (the
   sound sheet) and Close. An exercise only says what each one does. */

export interface SingControls {
  readonly paused: boolean;
  /** Pause; absent while there is nothing to pause (a part waiting for Next) */
  readonly pause?: () => void;
  readonly resume: (ev: SyntheticEvent) => void;
  readonly restart: (ev: SyntheticEvent) => void;
  /** the gear; absent when the sheet would have nothing in it */
  readonly gear?: { readonly open: boolean; readonly toggle: () => void };
  readonly close: () => void;
  /** a step of the daily warm-up or a session: skip to the next one, at any moment (Robert, 10 Dec, Build 13) */
  readonly skip?: () => void;
  /** a timed or guided exercise with nothing to hear: Done, when you have finished (a small icon button, so Pause stays the
      one big control: Build 18, Part 3's button count) */
  readonly done?: () => void;
}

export function SingLayout(props: {
  colour: string;
  title: string;
  controls: SingControls;
  /** what the mic is doing, when it needs saying */
  status?: ReactNode;
  /** the sound sheet, while the gear is open */
  sheet?: ReactNode;
  /** a line above the map: the shape to sing, the part */
  prompt?: ReactNode;
  /** the note map */
  map?: ReactNode;
  /** how far through: the dots */
  dots?: ReactNode;
  /** everything else the exercise shows */
  children?: ReactNode;
}) {
  const k = props.controls;
  return (
    <div className="sing" data-colour={props.colour} id="ex-run" data-paused={k.paused ? 'true' : undefined}>
      <div className="sing-top">
        <strong>{props.title}</strong>
        <button type="button" className="round close" id="ex-close" aria-label={copy.train.close} onClick={k.close}>
          <X size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
      {/* above the map: always the same height when there is a map, so every map starts at the same place (Build 19, Part 2) */}
      <div className="sing-head">
        {/* the headphones note: a quiet line above the map, never on it (Build 22) */}
        <WirelessNote />
        <div className="sing-status mic-line" id="mic-line">{props.status}</div>
        {props.prompt != null && <div className="sing-prompt">{props.prompt}</div>}
      </div>
      {props.map && <div className="sing-map">{props.map}</div>}
      {/* with a map, the sound sheet and what the exercise shows sit over the map's edges; the map never shrinks for them */}
      {props.sheet && <div className="sing-sheet">{props.sheet}</div>}
      <div className="sing-over">
        <div className="sing-body">{props.children}</div>
      </div>
      {/* how far through: in the strip under the map, never on it (Build 22, Robert 21 Dec) */}
      <div className="sing-under">{props.dots}</div>
      <div className="sing-bar" role="toolbar" aria-label={copy.train.controls}>
        {k.paused ? (
          <button type="button" className="btn sing-btn" id="ex-pause" onClick={k.resume}>
            <Play size={22} strokeWidth={2} aria-hidden="true" />
            <span>{copy.train.resume}</span>
          </button>
        ) : (
          /* nothing to pause (a part waiting for its Next): Pause is quiet, with no outline (Build 20), so the Next on screen is the one main button */
          <button type="button" className={k.pause ? 'btn sing-btn' : 'btn btn-quiet sing-btn sing-idle'} id="ex-pause" disabled={!k.pause} onClick={k.pause}>
            <Pause size={22} strokeWidth={2} aria-hidden="true" />
            <span>{copy.train.pause}</span>
          </button>
        )}
        {/* Restart, Skip and the gear: small icon buttons, each with its name under it (Build 18, Part 1, item 10) */}
        <button type="button" className="sing-icon" id="ex-restart" onClick={k.restart}>
          <RotateCcw size={22} strokeWidth={2} aria-hidden="true" />
          <span>{copy.train.restart}</span>
        </button>
        {k.done && (
          <button type="button" className="sing-icon" id="ex-done" onClick={k.done}>
            <Check size={22} strokeWidth={2} aria-hidden="true" />
            <span>{copy.train.done}</span>
          </button>
        )}
        {k.skip && (
          <button type="button" className="sing-icon" id="ex-skip-run" onClick={k.skip}>
            <SkipForward size={22} strokeWidth={2} aria-hidden="true" />
            <span>{copy.train.skip}</span>
          </button>
        )}
        {k.gear && (
          <button type="button" className="sing-icon gear" id="ex-gear-run" aria-label={copy.train.soundSheet} aria-expanded={k.gear.open}
            onClick={k.gear.toggle}>
            <Settings size={22} strokeWidth={2} aria-hidden="true" />
            <span aria-hidden="true">{copy.step.sound}</span>
          </button>
        )}
      </div>
    </div>
  );
}
