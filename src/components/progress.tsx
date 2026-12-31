import * as React from "react";

export interface ProgressProps {
  /** From 0 to 100. Leave it out when you cannot tell how long is left. */
  value?: number;
  label: string;
  shape?: "bar" | "ring";
  /** Hide the words and keep them for screen readers. */
  labelHidden?: boolean;
  className?: string;
}

const css = `
.nv-progress { width: 100%; color: var(--novara-color-text); font: 600 var(--novara-text-sm)/1.4 var(--novara-font-body); }
.nv-progress-top { display: flex; justify-content: space-between; gap: 1rem; margin-bottom: 0.5rem; }
.nv-progress-top span:last-child { font-variant-numeric: tabular-nums; }
.nv-progress-track { height: 0.5rem; overflow: hidden; border-radius: 1rem; background: var(--novara-color-border); }
.nv-progress-track i { display: block; height: 100%; border-radius: inherit; background: var(--novara-color-accent); transform: translateX(calc(var(--p) * 1% - 100%)); transition: transform 620ms var(--novara-ease), background-color 320ms; }
.nv-progress[data-full] .nv-progress-track i { background: var(--novara-color-success); }
.nv-progress[data-unsure] .nv-progress-track i { width: 38%; transform: none; animation: nv-progress-run 1.5s ease-in-out infinite; }
.nv-progress-ring { display: inline-grid; justify-items: center; gap: 0.5rem; width: auto; }
.nv-progress-ring > div { position: relative; display: grid; place-items: center; width: 6rem; height: 6rem; font: var(--novara-weight-display, 300) 1.75rem/1 var(--novara-font-display); }
.nv-progress-ring svg { position: absolute; inset: 0; transform: rotate(-90deg); fill: none; stroke-width: 7; stroke: var(--novara-color-border); }
.nv-progress-ring circle + circle { stroke: var(--novara-color-accent); stroke-linecap: round; stroke-dasharray: 100; stroke-dashoffset: calc(100 - var(--p)); transition: stroke-dashoffset 820ms var(--novara-ease), stroke 320ms; }
.nv-progress-ring[data-full] circle + circle { stroke: var(--novara-color-success); }
.nv-progress-ring[data-unsure] svg { animation: nv-progress-spin 1.1s linear infinite; }
@keyframes nv-progress-run { from { transform: translateX(-110%); } to { transform: translateX(275%); } }
@keyframes nv-progress-spin { from { transform: rotate(-90deg); } to { transform: rotate(270deg); } }
@media (prefers-reduced-motion: reduce) { .nv-progress * { transition: none !important; animation-duration: 4s !important; } }`;

/** A bar or a ring. It turns green when it gets there. */
export function Progress({ value, label, shape = "bar", labelHidden = false, className = "" }: ProgressProps) {
  const p = value === undefined ? undefined : Math.min(100, Math.max(0, value));
  const shared = {
    role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": p === undefined ? undefined : Math.round(p),
    "data-full": p === 100 || undefined, "data-unsure": p === undefined || undefined, style: { "--p": p ?? 28 } as React.CSSProperties,
  };
  if (shape === "ring") {
    return (
      <div {...shared} className={`nv-progress nv-progress-ring ${className}`}>
        <style href="nv-progress" precedence="novara">{css}</style>
        <div><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" /><circle cx="50" cy="50" r="45" pathLength={100} /></svg>{p === undefined ? null : `${Math.round(p)}%`}</div>
        {labelHidden ? null : <span>{label}</span>}
      </div>
    );
  }
  return (
    <div {...shared} className={`nv-progress ${className}`}>
      <style href="nv-progress" precedence="novara">{css}</style>
      {labelHidden ? null : <div className="nv-progress-top"><span>{label}</span><span>{p === undefined ? "" : `${Math.round(p)}%`}</span></div>}
      <div className="nv-progress-track"><i /></div>
    </div>
  );
}
