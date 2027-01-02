"use client";

import * as React from "react";

export interface ComingSoonProps {
  headline: string;
  text?: string;
  image: { src: string; alt: string };
  /** Where the light comes from in the picture, across and down, each from 0 to 1. */
  light?: readonly [x: number, y: number];
  /** When, in words, such as Opening in May. */
  when?: string;
  /** Saves the address. Throw to show the error. */
  onNotify?: (email: string) => void | Promise<void>;
  /** Posts { email } as JSON to this address when onNotify is not given. With neither, the form is left out. */
  action?: string;
  submitLabel?: string;
  /** Said once the address is saved. */
  thanks?: string;
  /** Ways to get in touch in the meantime. */
  links?: readonly { label: string; href: string }[];
  as?: "h1" | "h2";
}

const css = `
.nv-soon { container-type: inline-size; position: relative; isolation: isolate; width: 100%; overflow: hidden; background: #05080d; color: #f2f6fa; font-family: var(--novara-font-body); }
/* Lining the same point of the picture and the box up keeps the light on its lamp however the picture is cropped. */
.nv-soon > img { object-position: calc(var(--x) * 100%) calc(var(--y) * 100%); position: absolute; z-index: -3; inset: 0; width: 100%; height: 100%; object-fit: cover; }
/* Drawn small and scaled up, which a phone can turn all day. The blur that gives is what light does anyway. */
.nv-soon-beam { position: absolute; z-index: -2; top: calc(var(--y) * 100%); left: calc(var(--x) * 100%); width: 40vmax; height: 40vmax; margin: -20vmax; background: conic-gradient(from -18deg, rgb(4 7 12 / 0.9), rgb(4 7 12 / 0.1) 11deg, transparent 18deg, rgb(4 7 12 / 0.1) 25deg, rgb(4 7 12 / 0.9) 36deg 180deg, rgb(4 7 12 / 0.3) 191deg, rgb(4 7 12 / 0.16) 198deg, rgb(4 7 12 / 0.3) 205deg, rgb(4 7 12 / 0.9) 216deg); scale: 8; animation: nv-soon-turn 14s linear infinite; will-change: rotate; }
.nv-soon-lamp { position: absolute; z-index: -1; top: calc(var(--y) * 100%); left: calc(var(--x) * 100%); width: 9rem; height: 9rem; margin: -4.5rem; border-radius: 50%; background: radial-gradient(closest-side, rgb(255 236 190 / 0.95), rgb(255 226 165 / 0.34) 14%, rgb(255 226 165 / 0.1) 46%, transparent); mix-blend-mode: screen; }
.nv-soon::after { content: ""; position: absolute; z-index: -1; inset: 30% 0 0; background: linear-gradient(transparent, rgb(4 7 12 / 0.6) 24%, rgb(4 7 12 / 0.86) 62%); pointer-events: none; }
.nv-soon-in { display: flex; flex-direction: column; justify-content: flex-end; box-sizing: border-box; min-height: max(36rem, min(100vh, 56rem)); min-height: max(36rem, min(100svh, 56rem)); padding: clamp(2rem, 6cqw, 5rem) var(--novara-gutter, 1.25rem) calc(clamp(2rem, 5cqw, 4rem) + env(safe-area-inset-bottom, 0px)); }
.nv-soon-when { margin: 0 0 0.875rem; font-size: clamp(1.125rem, 2.4cqw, 1.5rem); font-weight: 600; line-height: 1.3; }
.nv-soon-title { max-width: 14ch; margin: 0; font: var(--novara-weight-display, 300) clamp(2.875rem, 10cqw, 7.5rem)/1 var(--novara-font-display); letter-spacing: -0.02em; text-wrap: balance; }
.nv-soon-text { max-width: 44ch; margin: 1.25rem 0 0; font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-soon-form { display: flex; flex-wrap: wrap; gap: 0.5rem; max-width: 30rem; margin-top: 2rem; }
.nv-soon-form label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.nv-soon-form input { flex: 999 1 14rem; min-width: 0; height: 3.25rem; box-sizing: border-box; padding: 0 1.125rem; border: 1px solid rgb(255 255 255 / 0.55); border-radius: var(--novara-radius-md); background: rgb(4 7 12 / 0.66); color: inherit; font: 500 1.0625rem/1 var(--novara-font-body); }
.nv-soon-form input::placeholder { color: rgb(242 246 250 / 0.76); opacity: 1; }
/* Takes the whole line once it is on one of its own. */
.nv-soon-form button { flex: 1 1 auto; height: 3.25rem; padding: 0 1.5rem; border: 0; border-radius: var(--novara-radius-md); background: #f2f6fa; color: #0a0f16; font: 700 1.0625rem/1 var(--novara-font-body); cursor: pointer; }
.nv-soon-form button[aria-disabled="true"] { opacity: 0.7; cursor: progress; }
.nv-soon :is(a, input, button):focus-visible { outline: 2px solid #ffe2a5; outline-offset: 3px; }
.nv-soon-said { min-height: 1.5em; margin: 0.75rem 0 0; font-weight: 600; line-height: 1.5; }
.nv-soon-said[data-wrong] { color: #ffb4a6; }
.nv-soon-links { display: flex; flex-wrap: wrap; gap: 0 1.5rem; margin: 1rem 0 0; padding: 0; list-style: none; }
.nv-soon-links a { display: inline-flex; align-items: center; min-height: 2.75rem; color: inherit; font-weight: 700; text-decoration-color: rgb(255 226 165 / 0.8); text-decoration-thickness: 2px; text-underline-offset: 0.3em; }
/* rotate by itself: as part of a transform, Safari sees a full turn as no turn and the beam stands still. */
@keyframes nv-soon-turn { from { rotate: 0deg; } to { rotate: 360deg; } }
@media (prefers-reduced-motion: reduce) { .nv-soon-beam { animation: none; rotate: 75deg; } }`;

/** For before you open. A lighthouse beam goes round and shows the picture a slice at a time, and people can leave an address. */
export function ComingSoon({ headline, text, image, light = [0.5, 0.35], when, onNotify, action, submitLabel = "Tell me when", thanks = "Thank you. You will be the first to know.", links = [], as: Title = "h1" }: ComingSoonProps) {
  const [state, setState] = React.useState<"ready" | "busy" | "done">("ready");
  const [error, setError] = React.useState("");
  const field = React.useRef<HTMLInputElement>(null);
  const id = React.useId();
  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    if (state === "busy") return;
    const email = field.current!.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError(email ? "That address is missing something. It should look like name@example.com." : "Type your email address first.");
      field.current!.focus();
      return;
    }
    setError("");
    setState("busy");
    try {
      if (onNotify) await onNotify(email);
      else {
        const reply = await fetch(action!, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
        if (!reply.ok) throw new Error(String(reply.status));
      }
      setState("done");
    } catch {
      setState("ready");
      setError("That did not go through. Try again in a moment.");
    }
  };
  return (
    <section className="nv-soon" style={{ "--x": light[0], "--y": light[1] } as React.CSSProperties}>
      <style href="nv-coming-soon" precedence="novara">{css}</style>
      <img {...image} />
      <div className="nv-soon-beam" aria-hidden="true" />
      <div className="nv-soon-lamp" aria-hidden="true" />
      <div className="nv-soon-in">
        {when ? <p className="nv-soon-when">{when}</p> : null}
        <Title className="nv-soon-title">{headline}</Title>
        {text ? <p className="nv-soon-text">{text}</p> : null}
        {onNotify || action ? (
          <>
            {state === "done" ? null : (
              <form className="nv-soon-form" noValidate onSubmit={send}>
                <label htmlFor={id}>Email address</label>
                <input ref={field} id={id} type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" aria-invalid={error ? true : undefined} aria-describedby={`${id}-said`} onChange={() => setError("")} />
                <button type="submit" aria-disabled={state === "busy" || undefined}>{state === "busy" ? "One moment" : submitLabel}</button>
              </form>
            )}
            <p className="nv-soon-said" id={`${id}-said`} role="status" data-wrong={error ? true : undefined}>{state === "done" ? thanks : error}</p>
          </>
        ) : null}
        {links.length ? <ul className="nv-soon-links">{links.map((link) => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul> : null}
      </div>
    </section>
  );
}
