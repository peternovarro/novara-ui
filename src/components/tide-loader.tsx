import * as React from "react";

export interface TideLoaderProps {
  /** Read out, and shown underneath unless hidden. */
  label?: string;
  /** Hide the words and keep them for screen readers. */
  labelHidden?: boolean;
  /** Width in pixels. */
  size?: number;
  className?: string;
}

const css = `
.nv-tide { display: inline-grid; justify-items: center; gap: 0.625rem; color: var(--novara-color-text); font: 600 var(--novara-text-sm)/1.4 var(--novara-font-body); }
.nv-tide svg { display: block; overflow: hidden; border-radius: 50%; background: color-mix(in oklab, var(--novara-color-accent) 16%, var(--novara-color-bg)); }
.nv-tide-near, .nv-tide-far { animation: nv-tide-roll 2.4s linear infinite; }
.nv-tide-far { opacity: 0.45; animation-duration: 3.8s; animation-direction: reverse; }
.nv-tide-boat { transform-origin: 60px 66px; animation: nv-tide-bob 2.4s ease-in-out infinite; }
@keyframes nv-tide-roll { to { transform: translateX(-60px); } }
@keyframes nv-tide-bob { 0%, 100% { transform: translateY(-2.5px) rotate(-7deg); } 50% { transform: translateY(3.5px) rotate(7deg); } }
@media (prefers-reduced-motion: reduce) { .nv-tide-near, .nv-tide-far { animation: none; } .nv-tide-boat { animation-duration: 6s; } }`;

/** For waits of a few seconds: a small boat riding it out. */
export function TideLoader({ label = "Loading", labelHidden = false, size = 96, className = "" }: TideLoaderProps) {
  const swell = (y: number, height: number) => `M0 ${y}${Array.from({ length: 4 }, () => `q15 -${height} 30 0t30 0`).join("")}V130H0z`;
  return (
    <div className={`nv-tide ${className}`} role="status">
      <style href="nv-tide-loader" precedence="novara">{css}</style>
      <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
        <path className="nv-tide-far" d={swell(70, 9)} fill="var(--novara-color-accent)" />
        <g className="nv-tide-boat"><path d="M61 24v38h23C82 47 74 33 61 24z" fill="var(--novara-color-text)" /><path d="M57 34v28H40c3-11 9-21 17-28z" fill="var(--novara-color-text)" opacity="0.72" /><path d="M34 66h52l-8 13H43z" fill="var(--novara-color-danger)" /></g>
        <path className="nv-tide-near" d={swell(80, 11)} fill="var(--novara-color-accent)" />
      </svg>
      <span style={labelHidden ? { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" } : undefined}>{label}</span>
    </div>
  );
}
