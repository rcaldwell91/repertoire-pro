import { useRef, useState, useSyncExternalStore } from 'react';
import { copy } from '../core/copy';
import { keptPicture, onPicture, setPicture, smallPicture } from '../data/picture';
import { Avatar } from './Avatar';

/* Your picture on the profile (Build 16, Part 6): tap it for Take a photo, Choose a photo, or Remove picture (only
   when there is one). Kept on the account; if it can't be sent, the line says so here, with Try again. */
export function PictureMenu() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<{ v: string | null; bad?: true } | null>(null);
  const pic = useSyncExternalStore(onPicture, keptPicture);
  const take = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLInputElement>(null);
  async function send(v: string | null) {
    setBusy(true);
    const ok = await setPicture(v);
    setBusy(false);
    setFailed(ok ? null : { v });
    if (ok) setOpen(false);
  }
  async function picked(f: File | undefined) {
    if (!f) return;
    const v = await smallPicture(f);
    if (!v) {
      setFailed({ v: null, bad: true });
      setOpen(true);
      return;
    }
    await send(v);
  }
  return (
    <div className="picture-menu">
      <button type="button" className="avatar-btn avatar-edit" id="picture-open" aria-label={copy.profile.picture} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Avatar size={72} />
      </button>
      <input ref={take} type="file" accept="image/*" capture="user" hidden id="picture-take-file" onChange={(e) => { void picked(e.target.files?.[0]); e.target.value = ''; }} />
      <input ref={choose} type="file" accept="image/*" hidden id="picture-choose-file" onChange={(e) => { void picked(e.target.files?.[0]); e.target.value = ''; }} />
      {open && (
        <div className="take-menu picture-choices" id="picture-choices" role="group" aria-label={copy.profile.picture}>
          <button type="button" className="btn btn-quiet" id="picture-take" disabled={busy} onClick={() => take.current?.click()}>{copy.profile.takePhoto}</button>
          <button type="button" className="btn btn-quiet" id="picture-choose" disabled={busy} onClick={() => choose.current?.click()}>{copy.profile.choosePhoto}</button>
          {pic && <button type="button" className="btn btn-quiet" id="picture-remove" disabled={busy} onClick={() => void send(null)}>{copy.profile.removePhoto}</button>}
        </div>
      )}
      {failed && (
        <p className="line problem" id="picture-failed" role="status">
          {failed.bad ? copy.profile.pictureBad : copy.profile.pictureFailed}{' '}
          {!failed.bad ? (
            <button type="button" className="btn btn-quiet" id="picture-retry" onClick={() => void send(failed.v)}>{copy.profile.tryAgain}</button>
          ) : null}
        </p>
      )}
    </div>
  );
}
