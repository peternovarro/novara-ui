"use client";

import * as React from "react";

export interface SegmentedProps {
  legend: string;
  /** Keep the legend for screen readers only, when the page already says what is being chosen. */
  hideLegend?: boolean;
  options: readonly { value: string; label: string; disabled?: boolean }[];
  value?: string;
  /** Starting value. The first option if you leave it out. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  className?: string;
}

const css = `
.nv-seg { width: 100%; min-width: 0; margin: 0; padding: 0; border: 0; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-seg legend { margin-bottom: 0.45rem; padding: 0; font-size: var(--novara-text-sm); font-weight: 600; }
.nv-seg legend[data-hidden] { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.nv-seg-track { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; box-sizing: border-box; padding: 0.25rem; border-radius: calc(var(--novara-radius-md) + 4px); background: color-mix(in oklab, currentColor 10%, transparent); touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.nv-seg-track::before { content: ""; position: absolute; top: 0.25rem; bottom: 0.25rem; left: 0.25rem; width: calc((100% - 0.5rem) / var(--of)); border-radius: var(--novara-radius-md); background: var(--novara-color-accent); transform: translateX(calc(100% * var(--at))); transition: transform 380ms var(--novara-ease), scale 220ms var(--novara-ease); }
[dir="rtl"] .nv-seg-track::before { right: 0.25rem; left: auto; transform: translateX(calc(-100% * var(--at))); }
.nv-seg-track[data-held]::before { scale: 0.96 0.92; }
.nv-seg label { position: relative; display: grid; place-items: center; min-width: 0; min-height: 2.5rem; padding: 0.25rem 0.5rem; border-radius: var(--novara-radius-md); font-weight: 600; line-height: 1.2; text-align: center; overflow-wrap: anywhere; cursor: pointer; transition: color 200ms; }
.nv-seg label:has(:checked) { color: var(--novara-color-bg); }
.nv-seg label:has(:disabled) { opacity: 0.4; cursor: default; }
.nv-seg label:has(:focus-visible) { outline: 2px solid var(--novara-color-accent); outline-offset: 4px; }
.nv-seg input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
@media (pointer: coarse) { .nv-seg label { min-height: 2.75rem; } }
@media (prefers-reduced-motion: reduce) { .nv-seg-track::before, .nv-seg label { transition: none; } }`;

/** Two to five short choices side by side. Tap one, or slide a finger along to it. */
export function Segmented({ legend, hideLegend = false, options, value, defaultValue, onValueChange, name, className = "" }: SegmentedProps) {
  const auto = React.useId();
  const [inner, setInner] = React.useState(defaultValue ?? options[0]?.value);
  const [held, setHeld] = React.useState(false);
  const chosen = value ?? inner;
  const at = Math.max(0, options.findIndex((option) => option.value === chosen));
  const set = (next: string) => {
    if (next === chosen) return;
    setInner(next);
    onValueChange?.(next);
  };
  const slide = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!held) return;
    const box = event.currentTarget.getBoundingClientRect();
    const along = ((event.clientX - box.left) / box.width) * options.length;
    const index = Math.min(options.length - 1, Math.max(0, Math.floor(getComputedStyle(event.currentTarget).direction === "rtl" ? options.length - along : along)));
    if (!options[index]!.disabled) set(options[index]!.value);
  };
  return (
    <fieldset className={`nv-seg ${className}`}>
      <style href="nv-segmented" precedence="novara">{css}</style>
      <legend data-hidden={hideLegend || undefined}>{legend}</legend>
      <div className="nv-seg-track" data-held={held || undefined} style={{ "--of": options.length, "--at": at } as React.CSSProperties} onPointerDown={(event) => setHeld(event.button === 0)} onPointerMove={slide} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onPointerLeave={() => setHeld(false)}>
        {options.map((option) => (
          <label key={option.value}>
            <input type="radio" name={name ?? auto} value={option.value} checked={option.value === chosen} disabled={option.disabled} onChange={() => set(option.value)} />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
