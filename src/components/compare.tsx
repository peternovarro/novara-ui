"use client";

import * as React from "react";

export interface CompareProps {
  before: { src: string; alt: string };
  after: { src: string; alt: string };
  /** Starting position of the divider, from 0 to 100. */
  start?: number;
  label?: string;
  className?: string;
}

const css = `
.nv-compare { position: relative; overflow: hidden; border-radius: var(--novara-radius-lg); cursor: ew-resize; touch-action: pan-y; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.nv-compare img { display: block; width: 100%; height: 100%; object-fit: cover; }
.nv-compare-after { position: absolute; inset: 0; clip-path: inset(0 0 0 var(--at)); }
.nv-compare-line { position: absolute; inset: 0 auto 0 var(--at); width: 2px; margin-left: -1px; background: #fff; pointer-events: none; }
.nv-compare-grip { position: absolute; top: 50%; left: 50%; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 50%; background: #fff; color: #10151d; transform: translate(-50%, -50%); box-shadow: 0 6px 18px rgb(0 0 0 / 0.4); transition: transform 320ms var(--novara-ease); }
.nv-compare input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none; }
.nv-compare:active .nv-compare-line .nv-compare-grip { transform: translate(-50%, -50%) scale(0.86); }
.nv-compare input:focus-visible ~ .nv-compare-line .nv-compare-grip { outline: 3px solid var(--novara-color-accent); outline-offset: 3px; }`;

/** Before and after with a divider you can drag from anywhere. A real range input sits behind it for the keyboard and screen readers. */
export function Compare({ before, after, start = 50, label = "Reveal before or after", className = "" }: CompareProps) {
  const [at, setAt] = React.useState(start);
  const input = React.useRef<HTMLInputElement>(null);
  // Safari only lets a finger drag a range input by its thumb, so the whole frame takes the drag instead.
  const drag = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setAt(Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)));
  };
  return (
    <div
      className={`nv-compare ${className}`}
      style={{ "--at": `${at}%` } as React.CSSProperties}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        drag(event);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => event.buttons & 1 ? drag(event) : undefined}
      onPointerUp={() => input.current?.focus({ preventScroll: true })}
    >
      <style href="nv-compare" precedence="novara">{css}</style>
      <img src={before.src} alt={before.alt} draggable={false} />
      <div className="nv-compare-after"><img src={after.src} alt={after.alt} draggable={false} /></div>
      <input ref={input} type="range" min={0} max={100} step={0.5} value={at} aria-label={label} aria-valuetext={`${Math.round(at)}% before`} onChange={(event) => setAt(Number(event.target.value))} />
      <span className="nv-compare-line" aria-hidden="true">
        <span className="nv-compare-grip">
          <svg width="20" height="12" viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 1L1 6l5 5M14 1l5 5-5 5" /></svg>
        </span>
      </span>
    </div>
  );
}
