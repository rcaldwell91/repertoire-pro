/* A two- or three-way switch (Robert, 13 Dec, Build 15): Train's Warm-ups | Exercises, Library's Songs | Takes | Playlists. */
export function Seg<T extends string>(props: { id: string; label: string; value: T; options: ReadonlyArray<{ id: T; label: string }>; onPick: (v: T) => void }) {
  return (
    <div className="seg" id={props.id} role="tablist" aria-label={props.label}>
      {props.options.map((o) => (
        <button key={o.id} type="button" role="tab" className="seg-btn" id={props.id + '-' + o.id} aria-selected={o.id === props.value}
          onClick={() => props.onPick(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
