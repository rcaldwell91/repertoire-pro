import { copy, fill } from '../core/copy';

/* A volume slider, 0 to 100 (or to `max`), with its name and value.

   Robert, 2 Dec: "People don't know what 200% means." The number shown is
   the slider's place along its own length: 100% at its top, 50% half way,
   whatever its top is (shownPercent). Only the number changes: the
   slider's value, its top and its steps are as they were, and every volume
   is still worked out from the value (core/song gainOf, monitorOf), so
   what is heard at every place on it is exactly as before, and a value
   kept on the phone means what it meant. */
export function shownPercent(value: number, max = 100): number {
  return max > 0 ? Math.round((100 * value) / max) : 0;
}

export function Slider(props: { id: string; label: string; value: number; max?: number; onChange: (v: number) => void }) {
  const shown = fill(copy.song.percent, { n: shownPercent(props.value, props.max ?? 100) });
  return (
    <label className="slider">
      <span>{props.label}</span>
      <input type="range" id={props.id} min={0} max={props.max ?? 100} step={1} value={props.value} aria-valuetext={shown}
        onChange={(e) => props.onChange(Number(e.target.value))} />
      <span>{shown}</span>
    </label>
  );
}

/** Speed (Build 22, Robert 21 Dec): 50% to 125% in 5% steps, the number shown as it is */
export function SpeedSlider(props: { id?: string; value: number; onChange: (v: number) => void }) {
  const shown = fill(copy.song.percent, { n: props.value });
  return (
    <label className="slider">
      <span>{copy.train.speed}</span>
      <input type="range" id={props.id ?? 'speed'} min={50} max={125} step={5} value={props.value} aria-valuetext={shown}
        onChange={(e) => props.onChange(Number(e.target.value))} />
      <span id={(props.id ?? 'speed') + '-shown'}>{shown}</span>
    </label>
  );
}
