"use client";

import * as React from "react";

export interface SlideConfirmProps {
  /** What sliding does, such as Slide to pay £48. */
  children: string;
  /** Runs at the end of the track. Return a promise and the handle waits for it. */
  onConfirm: () => void | Promise<void>;
  doneLabel?: string;
  className?: string;
}

const css = `
.nv-slide { position: relative; display: block; box-sizing: border-box; width: min(20rem, 100%); height: 3.75rem; padding: 0; overflow: hidden; border: 1px solid var(--novara-color-borderStrong); border-radius: 2rem; background: var(--novara-color-surface); color: var(--novara-color-text); font: 600 var(--novara-text-base)/1 var(--novara-font-body); touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; cursor: grab; }
.nv-slide:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-slide-fill { position: absolute; inset: 0; background: var(--novara-color-accent); clip-path: inset(0 calc(100% - 3.5rem - var(--p) * (100% - 3.5rem)) 0 0 round 2rem); }
.nv-slide-label { position: absolute; inset: 0; display: grid; place-items: center; padding: 0 3.75rem; opacity: calc(1 - var(--p) * 1.8); background: linear-gradient(100deg, currentColor 40%, color-mix(in oklab, currentColor 35%, transparent) 50%, currentColor 60%) 100% 0 / 300% 100%; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; animation: nv-slide-shine 3.6s linear infinite; }
.nv-slide-done { position: absolute; inset: 0; display: grid; place-items: center; color: var(--novara-color-bg); font-weight: 700; opacity: 0; transition: opacity 220ms; }
.nv-slide-handle { position: absolute; top: 0.25rem; left: 0.25rem; display: grid; place-items: center; width: 3.125rem; height: 3.125rem; border-radius: 50%; background: var(--novara-color-bg); color: var(--novara-color-text); transform: translateX(calc(var(--p) * var(--room, 0px))); }
.nv-slide:not([data-held]) :is(.nv-slide-handle, .nv-slide-fill) { transition: transform 520ms var(--novara-ease), clip-path 520ms var(--novara-ease); }
.nv-slide[data-state="working"] .nv-slide-handle svg { animation: nv-slide-spin 800ms linear infinite; }
.nv-slide[data-state="done"] { cursor: default; }
.nv-slide[data-state="done"] .nv-slide-done { opacity: 1; }
@keyframes nv-slide-shine { to { background-position: 0 0; } }
@keyframes nv-slide-spin { to { transform: rotate(1turn); } }
@media (prefers-reduced-motion: reduce) { .nv-slide-label { animation: none; } .nv-slide :is(.nv-slide-handle, .nv-slide-fill) { transition: none !important; } }`;

/** For payments and orders on a phone: a deliberate slide, hard to do by accident. Enter or Space confirms from a keyboard. */
export function SlideConfirm({ children, onConfirm, doneLabel = "Done", className = "" }: SlideConfirmProps) {
  const [p, setP] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const [room, setRoom] = React.useState(0);
  const [state, setState] = React.useState<"idle" | "working" | "done">("idle");
  const from = React.useRef(0);
  const root = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    const element = root.current!;
    const measure = () => setRoom(element.clientWidth - 58);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    return () => resize.disconnect();
  }, []);

  const finish = async () => {
    setP(1);
    setState("working");
    try {
      await onConfirm();
      setState("done");
    } catch {
      setState("idle");
      setP(0);
    }
  };
  const release = () => {
    if (!held) return;
    setHeld(false);
    if (p > 0.92) void finish();
    else setP(0);
  };
  const icon = state === "working" ? "M10 2.5a7.5 7.5 0 017.5 7.5" : state === "done" ? "M4 10.5l4 4 8-9" : "M7 4l6 6-6 6";
  return (
    <button
      ref={root}
      type="button"
      className={`nv-slide ${className}`}
      data-state={state}
      data-held={held || undefined}
      aria-label={state === "done" ? doneLabel : children}
      aria-busy={state === "working" || undefined}
      style={{ "--p": p, "--room": `${room}px` } as React.CSSProperties}
      // A keyboard or screen reader press has no pointer behind it, so it counts as the whole slide.
      onClick={(event) => event.detail === 0 && state === "idle" && void finish()}
      onPointerDown={(event) => {
        if (state !== "idle" || event.button !== 0) return;
        const left = event.clientX - event.currentTarget.getBoundingClientRect().left;
        if (left > 76) return;
        from.current = event.clientX;
        setHeld(true);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => held && setP(Math.min(1, Math.max(0, (event.clientX - from.current) / room)))}
      onPointerUp={release}
      onPointerCancel={() => { setHeld(false); setP(0); }}
    >
      <style href="nv-slide-confirm" precedence="novara">{css}</style>
      <span className="nv-slide-label" aria-hidden="true">{children}</span>
      <span className="nv-slide-fill" aria-hidden="true" />
      <span className="nv-slide-done" role="status">{state === "done" ? doneLabel : ""}</span>
      <span className="nv-slide-handle" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg></span>
    </button>
  );
}
