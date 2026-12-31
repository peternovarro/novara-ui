"use client";

import * as React from "react";

export interface RangeSliderProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  value?: readonly [low: number, high: number];
  defaultValue?: readonly [low: number, high: number];
  onValueChange?: (value: [low: number, high: number]) => void;
  /** Turns a number into the words beside it, such as a price. */
  format?: (value: number) => string;
  /** How many results sit in each slice, drawn as bars above the track. */
  counts?: readonly number[];
  className?: string;
}

const css = `
.nv-range { width: 100%; max-width: 24rem; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-range-top { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; font-size: var(--novara-text-sm); font-weight: 600; }
.nv-range-top output { font-weight: 700; font-variant-numeric: tabular-nums; }
.nv-range-bars { display: flex; align-items: flex-end; gap: 2px; height: 3.5rem; margin: 0.75rem 0.75rem 0; }
.nv-range-bars i { flex: 1; height: calc(var(--tall) * 100%); min-height: 2px; border-radius: 2px 2px 0 0; background: var(--novara-color-border); transition: background-color 220ms; }
.nv-range-bars i[data-in] { background: var(--novara-color-accent); }
.nv-range-track { position: relative; height: 2.75rem; touch-action: pan-y; }
.nv-range-track::before, .nv-range-track::after { content: ""; position: absolute; top: calc(50% - 2px); right: 0.75rem; left: 0.75rem; height: 4px; border-radius: 2px; background: var(--novara-color-border); }
.nv-range-track::after { left: calc(0.75rem + var(--lo) * (100% - 1.5rem)); right: calc(0.75rem + (1 - var(--hi)) * (100% - 1.5rem)); background: var(--novara-color-accent); }
.nv-range input { appearance: none; -webkit-appearance: none; position: absolute; z-index: 1; inset: 0; width: 100%; height: 100%; margin: 0; background: none; pointer-events: none; }
.nv-range input::-webkit-slider-thumb { -webkit-appearance: none; box-sizing: border-box; width: 1.5rem; height: 1.5rem; border: 2px solid var(--novara-color-accent); border-radius: 50%; background: var(--novara-color-bg); pointer-events: auto; cursor: grab; transition: transform 220ms var(--novara-ease); }
.nv-range input::-moz-range-thumb { box-sizing: border-box; width: 1.5rem; height: 1.5rem; border: 2px solid var(--novara-color-accent); border-radius: 50%; background: var(--novara-color-bg); pointer-events: auto; cursor: grab; }
.nv-range input:active::-webkit-slider-thumb { transform: scale(1.25); cursor: grabbing; }
.nv-range input:focus-visible { outline: none; }
.nv-range input:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 4px color-mix(in oklab, var(--novara-color-accent) 40%, transparent); }
.nv-range input:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 4px color-mix(in oklab, var(--novara-color-accent) 40%, transparent); }`;

/** A lowest and a highest on one track. Bars above show where the results are, so nobody filters down to nothing. */
export function RangeSlider({ label, min, max, step = 1, value, defaultValue = [min, max], onValueChange, format = String, counts, className = "" }: RangeSliderProps) {
  const [inner, setInner] = React.useState<readonly [number, number]>(defaultValue);
  const [low, high] = value ?? inner;
  const set = (next: [number, number]) => {
    setInner(next);
    onValueChange?.(next);
  };
  const share = (at: number) => (at - min) / (max - min);
  const tallest = Math.max(1, ...(counts ?? []));
  // A tap on the bare track moves whichever handle is nearer.
  const tap = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    const raw = min + Math.min(1, Math.max(0, (event.clientX - box.left - 12) / (box.width - 24))) * (max - min);
    const at = min + Math.round((raw - min) / step) * step;
    set(Math.abs(at - low) <= Math.abs(at - high) ? [Math.min(at, high), high] : [low, Math.max(at, low)]);
  };
  return (
    <div className={`nv-range ${className}`} role="group" aria-label={label}>
      <style href="nv-range-slider" precedence="novara">{css}</style>
      <div className="nv-range-top"><span>{label}</span><output>{format(low)} to {format(high)}</output></div>
      {counts ? <div className="nv-range-bars" aria-hidden="true">{counts.map((count, index) => {
        const from = min + (index / counts.length) * (max - min);
        const to = min + ((index + 1) / counts.length) * (max - min);
        return <i key={index} data-in={(to > low && from < high) || undefined} style={{ "--tall": count / tallest } as React.CSSProperties} />;
      })}</div> : null}
      <div className="nv-range-track" style={{ "--lo": share(low), "--hi": share(high) } as React.CSSProperties} onPointerUp={tap}>
        {/* The upper handle goes on top except when both sit at the far end, or they would trap each other. */}
        <input type="range" min={min} max={max} step={step} value={low} aria-label={`${label}, lowest`} aria-valuetext={format(low)} style={{ zIndex: share(low) > 0.5 ? 2 : 1 }} onChange={(event) => set([Math.min(Number(event.target.value), high), high])} />
        <input type="range" min={min} max={max} step={step} value={high} aria-label={`${label}, highest`} aria-valuetext={format(high)} onChange={(event) => set([low, Math.max(Number(event.target.value), low)])} />
      </div>
    </div>
  );
}
