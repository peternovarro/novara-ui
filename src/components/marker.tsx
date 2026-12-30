"use client";

import * as React from "react";

export interface MarkerProps {
  children: React.ReactNode;
  /** The stroke to draw. */
  kind?: "highlight" | "underline" | "circle" | "strike";
  /** Any CSS colour. */
  colour?: string;
  /** Milliseconds to wait once it is in view. */
  delay?: number;
}

const css = `
.nv-marker { position: relative; display: inline-block; isolation: isolate; white-space: nowrap; }
.nv-marker svg { position: absolute; z-index: -1; left: -4%; top: 0; width: 108%; height: 100%; overflow: visible; fill: none; stroke: var(--ink); stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
.nv-marker[data-kind="highlight"] svg { opacity: 0.42; }
.nv-marker[data-kind="circle"] svg { left: -9%; top: -16%; width: 118%; height: 136%; }
.nv-marker:is([data-kind="strike"], [data-kind="circle"], [data-kind="underline"]) svg { z-index: 1; }
.nv-marker path { stroke-dasharray: 1; stroke-dashoffset: 0; vector-effect: non-scaling-stroke; }
.nv-marker[data-wait] path { stroke-dashoffset: 1; stroke-opacity: 0; }
.nv-marker[data-go] path { transition: stroke-dashoffset 900ms var(--wait) cubic-bezier(0.55, 0.05, 0.3, 1), stroke-opacity 1ms var(--wait); }`;

/** Drawn by hand, so no stroke is perfectly straight. */
const STROKES = {
  highlight: { d: "M2 58C24 51 70 60 98 53", width: "0.78em" },
  underline: { d: "M2 93C22 87 47 90 98 88C68 92 41 95 24 100", width: "0.085em" },
  circle: { d: "M58 6C28 1 3 20 3 51C3 82 30 97 57 95C84 93 98 74 97 49C96 21 72 5 38 9", width: "0.07em" },
  strike: { d: "M1 57C30 50 62 60 99 51", width: "0.085em" },
};

/** A pen stroke that draws itself over, under or around a few words when they come into view. */
export function Marker({ children, kind = "highlight", colour = "var(--novara-color-accent)", delay = 200 }: MarkerProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [state, setState] = React.useState<"plain" | "wait" | "go">("plain");
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setState("wait");
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      watch.disconnect();
      requestAnimationFrame(() => requestAnimationFrame(() => setState("go")));
    }, { threshold: 0.9 });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, [kind]);
  const stroke = STROKES[kind];
  return (
    <span ref={ref} className="nv-marker" data-kind={kind} data-wait={state === "wait" || undefined} data-go={state === "go" || undefined} style={{ "--ink": colour, "--wait": `${delay}ms` } as React.CSSProperties}>
      <style href="nv-marker" precedence="novara">{css}</style>
      {children}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={stroke.d} pathLength={1} style={{ strokeWidth: stroke.width }} /></svg>
    </span>
  );
}
