/* Goal: sign in, make an account, or sign out. */
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { copy, fill } from '../core/copy';
import { namesProblem, signUpProblem, type SignUpProblem } from '../core/setup';
import { sendLink, signIn, signOut, supabase } from '../data/auth';
import { turnOff } from '../data/reminders';
import { saveNames, signUp } from '../data/setup';
import { useUser } from '../shell/hooks';
import { back, navigate } from '../shell/router';
import { BackButton } from '../ui/BackButton';

const BAD: Record<SignUpProblem, string> = {
  name: copy.account.badName,
  username: copy.account.badUsername,
  email: copy.account.badEmail,
  password: copy.account.badPassword,
};

/* Sign in: email and password, or a link by email. Or make an account
   (Robert, 3 Dec): name, username, email and password, each checked
   where it is typed; then the welcome steps. No phone number (Robert, 10 Dec). */
export function Account({ start = 'sign-in' }: { start?: 'sign-in' | 'new' } = {}) {
  const me = useUser();
  const [making, setMaking] = useState(start === 'new');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bad, setBad] = useState<SignUpProblem | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; problem: boolean } | null>(null);
  /* a new password, signed in (Build 13: there was no way to change it; with "Email me a link" it is also the way back in) */
  const [newPass, setNewPass] = useState('');
  const [passSaid, setPassSaid] = useState<{ text: string; problem: boolean } | null>(null);
  /* the name and username, signed in (Robert, 11 Dec): changed here, checked as at sign-up */
  const [myName, setMyName] = useState<string | null>(null);
  const [myUser, setMyUser] = useState<string | null>(null);
  const [badName, setBadName] = useState<'name' | 'username' | null>(null);
  const [namesSaid, setNamesSaid] = useState<{ text: string; problem: boolean } | null>(null);
  /* a second tap while saving saves nothing more (state alone lets two quick taps through) */
  const savingNames = useRef(false);
  const metaName = me?.name ?? '';
  const metaUser = me?.username ?? '';
  async function changeNames(e: FormEvent) {
    e.preventDefault();
    const f = { name: myName ?? metaName, username: myUser ?? metaUser };
    const problem = namesProblem(f);
    setBadName(problem);
    setNamesSaid(null);
    if (problem || savingNames.current) return;
    savingNames.current = true;
    setBusy(true);
    const ok = await saveNames(f.name, f.username);
    savingNames.current = false;
    setBusy(false);
    setNamesSaid(ok ? { text: copy.account.namesSaved, problem: false } : { text: copy.account.namesNotSaved, problem: true });
  }
  async function changePassword(e: FormEvent) {
    e.preventDefault();
    if (newPass.length < 8) return setPassSaid({ text: copy.account.badPassword, problem: true });
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: newPass }).catch(() => ({ error: new Error('offline') }));
    setBusy(false);
    setNewPass('');
    setPassSaid(error ? { text: copy.account.passNotChanged, problem: true } : { text: copy.account.passChanged, problem: false });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    const r = await signIn(email, password);
    setBusy(false);
    if (r === 'wrong') setNote({ text: copy.account.wrong, problem: true });
    if (r === 'offline') setNote({ text: copy.account.offline, problem: true });
    if (r === 'ok') setPassword('');
  }

  async function make(e: FormEvent) {
    e.preventDefault();
    const form = { name, username, email, password };
    const problem = signUpProblem(form);
    setBad(problem);
    setNote(null);
    if (problem) return;
    setBusy(true);
    const r = await signUp(form, location.origin + location.pathname + '#/profile/welcome');
    setBusy(false);
    if (r === 'signed-in') {
      setPassword('');
      navigate('/profile/welcome', 'screen');
    } else if (r === 'check-email') setNote({ text: copy.account.checkEmail, problem: false });
    else if (r === 'taken') setNote({ text: copy.account.taken, problem: true });
    else if (r === 'refused') setNote({ text: copy.account.refused, problem: true });
    else setNote({ text: copy.account.offline, problem: true });
  }

  const field = (id: SignUpProblem, label: string, value: string, set: (v: string) => void, type: string, auto: string) => (
    <label className="field">
      <span>{label}</span>
      <input className="input" id={'new-' + id} type={type} autoComplete={auto} value={value} aria-invalid={bad === id}
        onChange={(e) => set(e.target.value)} />
      {bad === id && <span className="line problem" id={'bad-' + id}>{BAD[id]}</span>}
    </label>
  );

  async function link() {
    if (!email.trim()) {
      setNote({ text: copy.account.needEmail, problem: true });
      return;
    }
    setBusy(true);
    const r = await sendLink(email, location.origin + location.pathname);
    setBusy(false);
    setNote(
      r === 'sent' ? { text: copy.account.linkSent, problem: false }
        : r === 'no-account' ? { text: copy.account.noAccount, problem: true }
          : { text: copy.account.offline, problem: true },
    );
  }

  return (
    <>
      <BackButton label={copy.account.back} onBack={() => back('/profile')} />
      <h1>{copy.account.title}</h1>
      {me ? (
        <>
          <p className="line" id="signed-in-as">{fill(copy.account.signedInAs, { email: me.email })}</p>
          <button type="button" className="btn btn-quiet" id="sign-out" onClick={() => {
            /* this phone stops getting this account's reminders first (Build 13: after a sign-out they kept coming) */
            void turnOff().catch(() => false).finally(() => void signOut());
          }}>
            {copy.account.signOut}
          </button>
          <form id="change-names" onSubmit={(e) => void changeNames(e)}>
            <label className="field">
              <span>{copy.account.name}</span>
              <input className="input" id="edit-name" type="text" autoComplete="name" value={myName ?? metaName} aria-invalid={badName === 'name'}
                onChange={(e) => setMyName(e.target.value)} />
              {badName === 'name' && <span className="line problem" id="bad-edit-name">{copy.account.badName}</span>}
            </label>
            <label className="field">
              <span>{copy.account.username}</span>
              <input className="input" id="edit-username" type="text" autoComplete="username" value={myUser ?? metaUser} aria-invalid={badName === 'username'}
                onChange={(e) => setMyUser(e.target.value)} />
              {badName === 'username' && <span className="line problem" id="bad-edit-username">{copy.account.badUsername}</span>}
            </label>
            <button type="submit" className="btn btn-quiet" id="save-names" disabled={busy}>{copy.account.saveNames}</button>
            {namesSaid && <p className={'line' + (namesSaid.problem ? ' problem' : '')} role="status" id="names-said">{namesSaid.text}</p>}
          </form>
          <form id="change-password" onSubmit={(e) => void changePassword(e)}>
            <label className="field">
              <span>{copy.account.newPasswordLabel}</span>
              <input className="input" id="new-pass" type="password" autoComplete="new-password" value={newPass} onChange={(e) => setNewPass(e.target.value)} />
            </label>
            <button type="submit" className="btn btn-quiet" id="save-pass" disabled={busy || !newPass}>{copy.account.changePassword}</button>
            {passSaid && <p className={'line' + (passSaid.problem ? ' problem' : '')} role="status" id="pass-said">{passSaid.text}</p>}
          </form>
          {/* away from the main action (standard 28), and it asks first */}
          <div className="gap" />
          <div className="gap" />
          <button type="button" className="btn btn-quiet btn-danger" id="go-delete-account" onClick={() => navigate('/profile/account/delete', 'screen')}>
            {copy.account.deleteAccount}
          </button>
        </>
      ) : making ? (
        <form onSubmit={(e) => void make(e)} id="sign-up">
          {field('name', copy.account.name, name, setName, 'text', 'name')}
          {field('username', copy.account.username, username, setUsername, 'text', 'username')}
          {field('email', copy.account.email, email, setEmail, 'email', 'email')}
          {field('password', copy.account.newPassword, password, setPassword, 'password', 'new-password')}
          <button type="submit" className="btn" id="make-account" disabled={busy}>
            {busy ? copy.account.making : copy.account.makeAccount}
          </button>
          <p className={'line' + (note?.problem ? ' problem' : '')} role="status">{note?.text}</p>
          <button type="button" className="btn btn-quiet" id="have-account" onClick={() => {
            setMaking(false);
            setNote(null);
            setBad(null);
          }}>{copy.account.haveAccount}</button>
        </form>
      ) : (
        <form onSubmit={(e) => void submit(e)}>
          <label className="field">
            <span>{copy.account.email}</span>
            <input className="input" id="email" type="email" autoComplete="email" inputMode="email" value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field">
            <span>{copy.account.password}</span>
            <input className="input" id="password" type="password" autoComplete="current-password" value={password}
              onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button type="submit" className="btn" id="sign-in" disabled={busy}>
            {busy ? copy.account.signingIn : copy.account.signIn}
          </button>
          <p className="line">{copy.account.orLink}</p>
          <button type="button" className="btn btn-quiet" id="send-link" disabled={busy} onClick={() => void link()}>
            {copy.account.sendLink}
          </button>
          <p className={'line' + (note?.problem ? ' problem' : '')} role="status">{note?.text}</p>
          <p className="line">{copy.account.newHere}</p>
          <button type="button" className="btn btn-quiet" id="go-make-account" onClick={() => {
            setMaking(true);
            setNote(null);
          }}>{copy.account.makeAccount}</button>
        </form>
      )}
    </>
  );
}
