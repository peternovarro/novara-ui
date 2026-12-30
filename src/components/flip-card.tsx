"use client";

import * as React from "react";

export interface FlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  /** Says what turning it shows, for screen readers. */
  label: string;
  className?: string;
}

const css = `
.nv-flip { position: relative; perspective: 1100px; min-height: 14rem; }
.nv-flip-body { position: absolute; inset: 0; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; transition: transform 820ms var(--novara-ease); }
.nv-flip[data-turned] .nv-flip-body { transform: rotateY(180deg); }
.nv-flip-face { position: absolute; inset: 0; box-sizing: border-box; overflow: hidden; border: 1px solid var(--novara-color-border); border-radius: calc(var(--novara-radius-lg) + 8px); background: var(--novara-color-surface); color: var(--novara-color-text); backface-visibility: hidden; -webkit-backface-visibility: hidden; transform: rotateY(0deg); transition: visibility 0s 83ms; }
.nv-flip-face[data-back] { transform: rotateY(180deg); }
/* Some builds of WebKit still paint the far side, so it is also hidden a quarter of the way round. */
.nv-flip:not([data-turned]) .nv-flip-face[data-back], .nv-flip[data-turned] .nv-flip-face:not([data-back]) { visibility: hidden; }
.nv-flip-turn { position: absolute; z-index: 2; right: 0.75rem; bottom: 0.75rem; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 0; border-radius: 50%; background: var(--novara-color-text); color: var(--novara-color-bg); cursor: pointer; }
.nv-flip-turn svg { transition: transform 820ms var(--novara-ease); }
.nv-flip[data-turned] .nv-flip-turn svg { transform: rotate(180deg); }
.nv-flip-turn:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .nv-flip-body, .nv-flip-face, .nv-flip-turn svg { transition: none; } }`;

/** Two sides. It turns on a press rather than on hover, so it works the same with a thumb. */
export function FlipCard({ front, back, label, className = "" }: FlipCardProps) {
  const [turned, setTurned] = React.useState(false);
  return (
    <div className={`nv-flip ${className}`} data-turned={turned || undefined}>
      <style href="nv-flip-card" precedence="novara">{css}</style>
      <div className="nv-flip-body">
        <div className="nv-flip-face" inert={turned}>{front}</div>
        <div className="nv-flip-face" data-back inert={!turned}>{back}</div>
      </div>
      <button type="button" className="nv-flip-turn" aria-pressed={turned} aria-label={label} onClick={() => setTurned(!turned)}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M15.5 9A6.5 6.5 0 114 4.8M4 1v4h4" /></svg>
      </button>
    </div>
  );
}
