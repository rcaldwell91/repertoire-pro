/* Options on a list of things a person owns (Build 22, Robert 21 Dec: no "..." on each card). A small "Options" link
   opens this sheet: choose what to do, then pick which one, then do it. A long press on one row opens the same sheet
   with that row already picked, so there is nothing else to pick. Tapping the dimmed page or the X closes it. */
import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { copy } from '../core/copy';

export interface OptionItem {
  readonly id: string;
  readonly label: string;
}
export interface OptionAct {
  readonly key: string;
  readonly label: string;
  readonly danger?: boolean;
  /** works on one item (the sheet asks which, unless one was long-pressed); false: on the whole list (Reorder) */
  readonly one?: boolean;
  /** only on a long-pressed row (Move up, Move down) */
  readonly pressed?: boolean;
  /** only for some items (a song that can be split again) */
  readonly for?: (id: string) => boolean;
}

export function OptionsSheet(props: {
  readonly id: string;
  readonly title: string;
  readonly items: readonly OptionItem[];
  readonly acts: readonly OptionAct[];
  /** the long-pressed item: its choices only, nothing to pick */
  readonly item?: string | null;
  readonly onClose: () => void;
  /** do it; return what to show in the sheet next (a rename box, the reorder list), or nothing to close the sheet */
  readonly onAct: (key: string, id: string | null, close: () => void) => (() => ReactNode) | void;
}) {
  const [act, setAct] = useState<OptionAct | null>(null);
  const [panel, setPanel] = useState<(() => ReactNode) | null>(null);
  const one = props.item ?? null;
  const close = () => props.onClose();
  const itemName = one ? props.items.find((i) => i.id === one)?.label : null;
  function run(a: OptionAct, id: string | null) {
    const shown = props.onAct(a.key, id, close);
    if (shown) {
      setAct(a);
      setPanel(() => shown);
    } else close();
  }
  const acts = props.acts.filter((a) => (one ? a.one !== false && (!a.for || a.for(one)) : !a.pressed));
  return (
    <>
      <div className="assistant-scrim options-scrim" id={props.id + '-scrim'} aria-hidden="true" onClick={close} />
      <section className="assistant-sheet card options-sheet" id={props.id} role="dialog" aria-label={props.title}>
        <div className="assistant-top">
          <h2>{panel || act ? act?.label : itemName ?? props.title}</h2>
          <button type="button" className="btn btn-quiet assistant-close" id={props.id + '-close'} aria-label={copy.options.close} onClick={close}>
            <X size={22} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
        <div className="options-body">
          {panel ? panel() : act ? (
            <>
              <p className="hint">{copy.options.pick}</p>
              <div role="list">
                {props.items.filter((i) => !act.for || act.for(i.id)).map((i) => (
                  <button key={i.id} type="button" role="listitem" className="btn btn-quiet btn-row options-pick" data-pick={i.id} onClick={() => run(act, i.id)}>
                    <span className="row-text">{i.label}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            acts.map((a) => (
              <button key={a.key} type="button" className={'btn btn-quiet btn-row options-act' + (a.danger ? ' btn-danger' : '')} data-act={a.key}
                onClick={() => (a.one === false || one ? run(a, one) : setAct(a))}>
                <span className="row-text">{a.label}</span>
              </button>
            ))
          )}
        </div>
      </section>
    </>
  );
}
