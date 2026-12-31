"use client";

import * as React from "react";

export interface NewsletterProps {
  headline: string;
  /** What arrives, and how often. */
  text?: string;
  submitLabel?: string;
  thanks?: string;
  /** Saves the address. Throw to show the error. */
  onSubscribe?: (email: string) => void | Promise<void>;
  /** Posts { email } as JSON to this address when onSubscribe is not given. One of the two is needed. */
  action?: string;
}

const css = `
.nv-news { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-news-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.5rem; align-items: end; }
.nv-news-title { max-width: 18ch; margin: 0; font: var(--novara-weight-display, 300) clamp(1.875rem, 5cqw, 3.25rem)/1.1 var(--novara-font-display); text-wrap: balance; }
.nv-news-text { max-width: 44ch; margin: 0.75rem 0 0; color: var(--novara-color-textMuted); line-height: 1.6; }
.nv-news-field { position: relative; display: flex; box-sizing: border-box; height: 3.5rem; overflow: hidden; border: 1px solid var(--novara-color-borderStrong); border-radius: 1.75rem; background: var(--novara-color-surface); }
.nv-news-field:focus-within { border-color: var(--novara-color-accent); box-shadow: 0 0 0 3px color-mix(in oklab, var(--novara-color-accent) 35%, transparent); }
.nv-news-field[data-bad] { border-color: var(--novara-color-danger); }
.nv-news-field input { flex: 1; width: 100%; min-width: 0; box-sizing: border-box; padding: 0 0 0 1.375rem; border: 0; outline: none; background: none; color: inherit; font: 500 var(--novara-text-base)/1 var(--novara-font-body); }
.nv-news-field input::placeholder { color: var(--novara-color-textMuted); opacity: 1; }
.nv-news-send { position: absolute; top: 0.25rem; right: 0.25rem; bottom: 0.25rem; display: grid; place-items: center; width: 7.5rem; padding: 0; overflow: hidden; border: 0; border-radius: 1.5rem; background: var(--novara-color-text); color: var(--novara-color-bg); font: 700 var(--novara-text-sm)/1 var(--novara-font-body); cursor: pointer; transition: width 720ms var(--novara-ease), background-color 320ms; }
.nv-news-field input { padding-right: 8.25rem; }
.nv-news-send:hover { background: var(--novara-color-accent); }
.nv-news-send:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-news-send > span { position: absolute; inset: 0; display: flex; justify-content: center; align-items: center; gap: 0.625rem; white-space: nowrap; transition: opacity 220ms, transform 420ms var(--novara-ease); }
.nv-news-send > span:last-child { opacity: 0; transform: translateY(12px); }
.nv-news-field[data-state="sent"] .nv-news-send { width: calc(100% - 0.5rem); background: var(--novara-color-success); cursor: default; }
.nv-news-field[data-state="sent"] .nv-news-send > span:first-child { opacity: 0; transform: translateY(-12px); }
.nv-news-field[data-state="sent"] .nv-news-send > span:last-child { opacity: 1; transform: none; transition-delay: 260ms; }
.nv-news-field[data-state="sending"] .nv-news-send { opacity: 0.6; cursor: progress; }
.nv-news-note { min-height: 1.5em; margin: 0.5rem 0 0 1.375rem; color: var(--novara-color-danger); font-size: var(--novara-text-sm); font-weight: 600; }
@container (min-width: 46rem) { .nv-news-grid { grid-template-columns: 1fr minmax(20rem, 28rem); gap: 4rem; } }
@media (prefers-reduced-motion: reduce) { .nv-news * { transition: none !important; } }`;

/** One field. When it works, the button grows across the field and becomes the thank-you. */
export function Newsletter({ headline, text, submitLabel = "Sign up", thanks = "You are on the list", onSubscribe, action }: NewsletterProps) {
  const [state, setState] = React.useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = React.useState("");
  const id = React.useId();
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state !== "idle") return;
    const input = event.currentTarget.elements.namedItem("email") as HTMLInputElement;
    const email = input.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Check the address, such as name@example.com");
      return input.focus();
    }
    // Never say it worked when there is nowhere for the address to go.
    if (!onSubscribe && !action) return setError("Sign-up is not connected yet, so nothing was saved.");
    setError("");
    setState("sending");
    try {
      if (onSubscribe) await onSubscribe(email);
      else {
        const reply = await fetch(action!, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
        if (!reply.ok) throw new Error(String(reply.status));
      }
      setState("sent");
    } catch {
      setState("idle");
      setError("That did not go through. Try again in a minute.");
    }
  };
  return (
    <section className="nv-news" aria-label={headline}>
      <style href="nv-newsletter" precedence="novara">{css}</style>
      <div className="nv-news-grid">
        <div><h2 className="nv-news-title">{headline}</h2>{text ? <p className="nv-news-text">{text}</p> : null}</div>
        <form noValidate onSubmit={submit}>
          <div className="nv-news-field" data-state={state} data-bad={error ? true : undefined}>
            <input name="email" type="email" inputMode="email" autoComplete="email" aria-label="Email address" placeholder="Email address" aria-invalid={error ? true : undefined} aria-describedby={`${id}-note`} readOnly={state !== "idle"} />
            <button type="submit" className="nv-news-send" aria-disabled={state !== "idle" || undefined}>
              <span aria-hidden={state === "sent"}>{submitLabel}</span>
              <span aria-hidden={state !== "sent"}><svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M1.5 6l4.5 4.5L14.5 1.5" /></svg>{thanks}</span>
            </button>
          </div>
          <p className="nv-news-note" id={`${id}-note`} role="status">{error}{state === "sent" ? <span style={{ position: "absolute", clipPath: "inset(50%)" }}>{thanks}</span> : null}</p>
        </form>
      </div>
    </section>
  );
}
