"use client";

import * as React from "react";
import { Icon } from "./icon";

export interface SignInProps {
  headline: string;
  text?: string;
  /** Check the details here. Throw an error with a message and it is shown above the form. */
  onSignIn?: (details: { email: string; password: string }) => Promise<void> | void;
  /** Other ways in, such as a work account. */
  others?: readonly { label: string; href: string }[];
  /** Where to go when the password is forgotten. */
  forgot?: { label: string; href: string };
  /** For people without an account. */
  join?: { text: string; label: string; href: string };
  /** Shown beside the form when there is room. */
  image?: { src: string; alt: string };
  submitLabel?: string;
  as?: "h1" | "h2";
}

const css = `
.nv-signin { container-type: inline-size; width: 100%; background: var(--novara-color-bg); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-signin-grid { display: grid; min-height: min(100vh, 50rem); }
.nv-signin-picture { display: none; }
.nv-signin-side { display: flex; align-items: center; justify-content: center; padding: 3rem var(--novara-gutter, 1.25rem); }
.nv-signin-box { width: 100%; max-width: 24rem; }
.nv-signin-title { margin: 0; font: var(--novara-weight-display, 300) clamp(2.25rem, 5cqw, 3rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-signin-text { margin: 0.75rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.5; text-wrap: pretty; }
.nv-signin form { display: grid; gap: 1.125rem; margin-top: 2rem; }
.nv-signin label { display: block; margin-bottom: 0.4375rem; font-weight: 700; line-height: 1.4; }
.nv-signin-line { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; }
.nv-signin a { color: inherit; font-weight: 700; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.25em; }
.nv-signin-field { position: relative; }
.nv-signin input { box-sizing: border-box; width: 100%; height: 3.25rem; padding: 0 1rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: var(--novara-color-surface); color: inherit; font: 500 1.0625rem/1 var(--novara-font-body); }
.nv-signin input[aria-invalid="true"] { border-color: var(--novara-color-danger); }
.nv-signin-field input { padding-right: 3.5rem; }
.nv-signin-field button { position: absolute; top: 0.25rem; right: 0.25rem; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 0; border-radius: 6px; background: none; color: inherit; cursor: pointer; }
.nv-signin-field button::after { content: ""; position: absolute; width: 1.75rem; height: 2px; background: currentColor; box-shadow: 0 2px 0 var(--novara-color-surface); transform: rotate(45deg) scaleX(1); transition: transform 240ms var(--novara-ease); }
.nv-signin-field button[aria-pressed="true"]::after { transform: rotate(45deg) scaleX(0); }
.nv-signin-go { position: relative; height: 3.375rem; border: 0; border-radius: var(--novara-radius-md); background: var(--novara-color-accent); color: var(--novara-color-bg); font: 700 1.0625rem/1 var(--novara-font-body); cursor: pointer; transition: background-color 180ms; }
.nv-signin-go:hover { background: color-mix(in oklab, var(--novara-color-accent) 82%, var(--novara-color-text)); }
.nv-signin-go[aria-busy="true"] { cursor: progress; }
.nv-signin-go i { position: absolute; top: 50%; right: 1.125rem; width: 1.125rem; height: 1.125rem; margin-top: -0.5625rem; box-sizing: border-box; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: nv-signin-spin 700ms linear infinite; }
.nv-signin :is(a, button, input):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-signin-error { display: flex; gap: 0.625rem; margin: 0; padding: 0.75rem 0.875rem; border-radius: var(--novara-radius-md); background: color-mix(in oklab, var(--novara-color-danger) 16%, transparent); font-weight: 600; line-height: 1.45; animation: nv-signin-shake 420ms; }
.nv-signin-error svg { flex: none; color: var(--novara-color-danger); }
.nv-signin-or { display: flex; align-items: center; gap: 1rem; margin: 1.5rem 0 1.25rem; color: var(--novara-color-textMuted); }
.nv-signin-or::before, .nv-signin-or::after { content: ""; flex: 1; height: 1px; background: var(--novara-color-border); }
.nv-signin-others { display: grid; gap: 0.625rem; }
.nv-signin-others a { display: grid; place-items: center; min-height: 3rem; padding: 0 1rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); text-decoration: none; transition: border-color 160ms; }
.nv-signin-others a:hover { border-color: var(--novara-color-text); }
.nv-signin-join { margin: 1.75rem 0 0; line-height: 1.5; }
@keyframes nv-signin-spin { to { transform: rotate(1turn); } }
@keyframes nv-signin-shake { 20%, 60% { transform: translateX(-5px); } 40%, 80% { transform: translateX(5px); } }
@container (min-width: 56rem) {
  .nv-signin-grid[data-picture] { grid-template-columns: 1fr 1fr; }
  .nv-signin-picture { position: relative; display: block; margin: 0.75rem 0 0.75rem 0.75rem; overflow: hidden; border-radius: calc(var(--novara-radius-lg) + 6px); }
  .nv-signin-picture img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
}
@media (prefers-reduced-motion: reduce) { .nv-signin-error { animation: none; } .nv-signin-go i { animation-duration: 2.4s; } }`;

/** Email, password and nothing in the way. Mistakes are explained, and the password can be shown. */
export function SignIn({ headline, text, onSignIn, others = [], forgot, join, image, submitLabel = "Sign in", as: Title = "h1" }: SignInProps) {
  const id = React.useId();
  const [shown, setShown] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<{ text: string; field?: "email" | "password"; run: number } | null>(null);

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const stop = (words: string, field?: "email" | "password") => {
      setError((now) => ({ text: words, field, run: (now?.run ?? 0) + 1 }));
      (form.elements.namedItem(field ?? "password") as HTMLInputElement | null)?.focus();
    };
    if (!/^\S+@\S+\.\S+$/.test(email)) return stop(email ? "That email address is missing something. It should look like name@example.com." : "Type your email address first.", "email");
    if (!password) return stop("Type your password too.", "password");
    setError(null);
    setBusy(true);
    try {
      await onSignIn?.({ email, password });
    } catch (problem) {
      stop(problem instanceof Error && problem.message ? problem.message : "We could not sign you in. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="nv-signin" aria-label={headline}>
      <style href="nv-sign-in" precedence="novara">{css}</style>
      <div className="nv-signin-grid" data-picture={image ? "" : undefined}>
        {image ? <div className="nv-signin-picture"><img {...image} /></div> : null}
        <div className="nv-signin-side">
          <div className="nv-signin-box">
            <Title className="nv-signin-title">{headline}</Title>
            {text ? <p className="nv-signin-text">{text}</p> : null}
            <form onSubmit={send} noValidate>
              {error ? <p key={error.run} id={`${id}-error`} className="nv-signin-error" role="alert"><Icon name="alert" size={22} />{error.text}</p> : null}
              <div>
                <label htmlFor={`${id}-email`}>Email</label>
                <input id={`${id}-email`} name="email" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} aria-invalid={error?.field === "email" || undefined} aria-describedby={error ? `${id}-error` : undefined} />
              </div>
              <div>
                <div className="nv-signin-line"><label htmlFor={`${id}-password`}>Password</label>{forgot ? <a href={forgot.href}>{forgot.label}</a> : null}</div>
                <div className="nv-signin-field">
                  <input id={`${id}-password`} name="password" type={shown ? "text" : "password"} autoComplete="current-password" autoCapitalize="none" spellCheck={false} aria-invalid={error?.field === "password" || undefined} />
                  <button type="button" aria-label="Show password" aria-pressed={shown} onClick={() => setShown(!shown)}><Icon name="eye" size={22} /></button>
                </div>
              </div>
              <button type="submit" className="nv-signin-go" aria-busy={busy || undefined}>{submitLabel}{busy ? <i aria-hidden="true" /> : null}</button>
            </form>
            {others.length ? <><p className="nv-signin-or">or</p><div className="nv-signin-others">{others.map((other) => <a key={other.href} href={other.href}>{other.label}</a>)}</div></> : null}
            {join ? <p className="nv-signin-join">{join.text} <a href={join.href}>{join.label}</a></p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
