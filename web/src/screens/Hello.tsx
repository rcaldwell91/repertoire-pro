/* Goal: know what the app is, then make an account or try it first. */
import { useEffect } from 'react';
import { copy } from '../core/copy';
import { useUser } from '../shell/hooks';
import { helloSeen, navigate } from '../shell/router';

/* The first screen a brand-new visitor sees, before Home (Robert, 10 Dec,
   Build 13): two plain lines on what the app is, then "Make an account" or
   "Try it first". Draft words. Someone already signed in never sees it. */
export function Hello() {
  const me = useUser();
  useEffect(() => {
    if (me) {
      helloSeen();
      navigate('/home', 'screen');
    }
  }, [me]);
  return (
    <section id="hello">
      <h1>{copy.hello.title}</h1>
      <p className="line">{copy.hello.line1}</p>
      <p className="line">{copy.hello.line2}</p>
      <div className="gap" />
      <button type="button" className="btn" id="hello-make" onClick={() => {
        helloSeen();
        navigate('/profile/account/new', 'screen');
      }}>{copy.hello.make}</button>
      <div className="gap" />
      <button type="button" className="btn btn-quiet" id="hello-try" onClick={() => {
        helloSeen();
        navigate('/home', 'screen');
      }}>{copy.hello.try}</button>
    </section>
  );
}
