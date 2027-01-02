"use client";

import * as React from "react";

export interface PageProgressProps {
  /** Something is loading. */
  active: boolean;
  /** How far it has got, from 0 to 1, if you know. Without it the bar moves quickly at first and then slows down, and never claims to be finished. */
  value?: number;
  /** Milliseconds to wait before showing anything, so a quick change does not flash. */
  delay?: number;
  /** Along the top of the window, or of whatever positioned element it is in. */
  within?: "window" | "parent";
  label?: string;
}

const css = `
.nv-pagebar { position: fixed; z-index: 90; inset: 0 0 auto; height: 3px; overflow: hidden; pointer-events: none; opacity: 0; transition: opacity 260ms 240ms; }
.nv-pagebar[data-within="parent"] { position: absolute; }
.nv-pagebar[data-phase="run"] { opacity: 1; transition: opacity 120ms; }
.nv-pagebar i { position: absolute; inset: 0; background: var(--novara-color-accent); transform: scaleX(0); transform-origin: 0 50%; }
.nv-pagebar[data-phase="run"] i { animation: nv-pagebar-run 14s cubic-bezier(0.05, 0.75, 0.2, 1) forwards; }
.nv-pagebar[data-phase="run"][data-known] i { animation: none; transform: scaleX(var(--done)); transition: transform 320ms ease-out; }
/* Carries on from wherever it had got to. */
.nv-pagebar[data-phase="end"] i { transform: none; transition: transform 240ms ease-out; }
@keyframes nv-pagebar-run { from { transform: scaleX(0); } to { transform: scaleX(0.94); } }
@media (prefers-reduced-motion: reduce) { .nv-pagebar i { animation-timing-function: steps(6) !important; transition: none !important; } }`;

/** A line along the top while the next page or a long request is on its way. */
export function PageProgress({ active, value, delay = 140, within = "window", label = "Loading" }: PageProgressProps) {
  const [phase, setPhase] = React.useState<"rest" | "run" | "end">("rest");
  const bar = React.useRef<HTMLElement>(null);
  const running = React.useRef(false);
  React.useEffect(() => {
    if (active) {
      const timer = window.setTimeout(() => {
        running.current = true;
        setPhase("run");
      }, delay);
      return () => window.clearTimeout(timer);
    }
    if (!running.current) return;
    running.current = false;
    // Held where it is for a moment, so finishing carries on from there and not from nothing.
    const line = bar.current!;
    line.style.transform = getComputedStyle(line).transform;
    setPhase("end");
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => (line.style.transform = "")));
    const timer = window.setTimeout(() => setPhase("rest"), 620);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      line.style.transform = "";
    };
  }, [active, delay]);
  return (
    <div
      className="nv-pagebar"
      data-phase={phase}
      data-within={within}
      data-known={value === undefined ? undefined : true}
      role={phase === "run" ? "progressbar" : undefined}
      aria-label={phase === "run" ? label : undefined}
      aria-valuenow={phase === "run" && value !== undefined ? Math.round(value * 100) : undefined}
      style={{ "--done": value } as React.CSSProperties}
    >
      <style href="nv-page-progress" precedence="novara">{css}</style>
      <i ref={bar} />
    </div>
  );
}
