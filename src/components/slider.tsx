"use client";

import * as React from "react";

export interface SliderProps {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  /** Runs all the way along. */
  onValueChange?: (value: number) => void;
  /** Runs once, when it is let go. Save from here. */
  onValueCommit?: (value: number) => void;
  /** Turns the number into words, such as 21°. */
  format?: (value: number) => string;
  /** Names for places along it. They can be pressed. */
  marks?: readonly { at: number; label: string }[];
  disabled?: boolean;
  name?: string;
  className?: string;
}

const css = `
.nv-slider { width: 100%; min-width: 0; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-slider-bar { position: relative; height: 3.25rem; overflow: hidden; border-radius: calc(var(--novara-radius-md) + 6px); background: color-mix(in oklab, currentColor 11%, transparent); touch-action: pan-y; user-select: none; -webkit-user-select: none; cursor: ew-resize; transition: scale 260ms var(--novara-ease); }
.nv-slider-bar[data-held] { scale: 1.012 1.06; }
.nv-slider-bar:has(input:focus-visible) { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-slider input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none; }
.nv-slider-words { position: absolute; inset: 0; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0 1.125rem; font-weight: 700; line-height: 1.2; pointer-events: none; }
.nv-slider-words b { font-variant-numeric: tabular-nums; white-space: nowrap; }
/* The same words twice, one in each colour, so they stay readable wherever the edge falls. */
.nv-slider-fill { background: var(--novara-color-accent); color: var(--novara-color-bg); clip-path: inset(0 calc((1 - var(--at)) * 100%) 0 0); transition: clip-path 320ms var(--novara-ease); }
.nv-slider-edge { position: absolute; top: 28%; bottom: 28%; left: clamp(0.375rem, calc(var(--at) * 100% - 0.625rem), calc(100% - 0.625rem)); width: 3px; border-radius: 2px; background: var(--novara-color-bg); opacity: 0.8; pointer-events: none; transition: left 320ms var(--novara-ease), opacity 160ms; }
.nv-slider-edge[data-over] { opacity: 0; }
.nv-slider-edge[data-low] { background: var(--novara-color-text); }
.nv-slider-bar[data-held] :is(.nv-slider-fill, .nv-slider-edge) { transition: none; }
.nv-slider-marks { position: relative; height: 2.5rem; margin: 0 0.25rem; }
.nv-slider-marks button { position: absolute; top: 0; left: calc(var(--spot) * 100%); display: grid; align-content: start; justify-items: center; gap: 0.25rem; min-width: 2rem; height: 100%; padding: 0.3125rem 0.25rem 0; border: 0; border-radius: 6px; background: none; color: var(--novara-color-textMuted); font: 600 var(--novara-text-sm)/1.2 var(--novara-font-body); white-space: nowrap; transform: translateX(calc(var(--spot) * -100%)); cursor: pointer; }
.nv-slider-marks button::before { content: ""; width: 2px; height: 0.375rem; border-radius: 1px; background: currentColor; opacity: 0.6; }
.nv-slider-marks button:is(:hover, [data-here]) { color: var(--novara-color-text); }
.nv-slider[data-off] { opacity: 0.5; }
.nv-slider[data-off] * { cursor: default; }
@media (prefers-reduced-motion: reduce) { .nv-slider-bar, .nv-slider-fill, .nv-slider-edge { transition: none; } }`;

/** One number on a bar big enough to hold its own words. Press anywhere on it, or drag from where you are. */
export function Slider({ label, min = 0, max = 100, step = 1, value, defaultValue = min, onValueChange, onValueCommit, format = String, marks = [], disabled = false, name, className = "" }: SliderProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const now = value ?? inner;
  const [held, setHeld] = React.useState(false);
  const grip = React.useRef<{ id: number; x: number; from: number; last: number; moved: boolean } | null>(null);
  const bar = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const places = (String(step).split(".")[1] ?? "").length;
  const snap = (raw: number) => Number(Math.min(max, Math.max(min, min + Math.round((raw - min) / step) * step)).toFixed(places));
  const set = (next: number) => {
    if (next === now) return;
    setInner(next);
    onValueChange?.(next);
  };
  const share = (now - min) / (max - min || 1);
  const at = (x: number) => {
    const box = bar.current!.getBoundingClientRect();
    return snap(min + ((x - box.left) / (box.width || 1)) * (max - min));
  };
  // The line at the edge steps aside while it is passing over the words.
  React.useLayoutEffect(() => {
    const box = bar.current!.getBoundingClientRect();
    const line = box.left + share * box.width - 9;
    const over = [...bar.current!.querySelectorAll(".nv-slider-fill > *")].map((word) => word.getBoundingClientRect()).some((word) => line > word.left - 8 && line < word.right + 8);
    bar.current!.querySelector(".nv-slider-edge")!.toggleAttribute("data-over", over);
  });
  const words = <><span>{label}</span><b>{format(now)}</b></>;

  return (
    <div className={`nv-slider ${className}`} data-off={disabled || undefined} style={{ "--at": share } as React.CSSProperties}>
      <style href="nv-slider" precedence="novara">{css}</style>
      <div
        ref={bar}
        className="nv-slider-bar"
        data-held={held || undefined}
        onPointerDown={(event) => {
          if (disabled || event.button !== 0 || grip.current) return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          grip.current = { id: event.pointerId, x: event.clientX, from: now, last: now, moved: event.pointerType === "mouse" };
          // A mouse goes straight there. A finger may only be on its way down the page, so wait to see.
          if (event.pointerType === "mouse") {
            event.preventDefault();
            input.current?.focus({ preventScroll: true });
            set((grip.current.last = at(event.clientX)));
            setHeld(true);
          }
        }}
        onPointerMove={(event) => {
          const hold = grip.current;
          if (hold?.id !== event.pointerId) return;
          if (!hold.moved && Math.abs(event.clientX - hold.x) < 6) return;
          hold.moved = true;
          setHeld(true);
          // A finger pushes it along from where it was, so it never leaps to meet the finger.
          const box = bar.current!.getBoundingClientRect();
          set((hold.last = event.pointerType === "mouse" ? at(event.clientX) : snap(hold.from + ((event.clientX - hold.x) / (box.width || 1)) * (max - min))));
        }}
        onPointerUp={(event) => {
          const hold = grip.current;
          if (hold?.id !== event.pointerId) return;
          grip.current = null;
          setHeld(false);
          const last = hold.moved ? hold.last : at(event.clientX);
          set(last);
          if (last !== hold.from) onValueCommit?.(last);
        }}
        onPointerCancel={() => {
          // The page took over to scroll, so put it back.
          if (grip.current) set(grip.current.from);
          grip.current = null;
          setHeld(false);
        }}
      >
        <div className="nv-slider-words" aria-hidden="true">{words}</div>
        <div className="nv-slider-words nv-slider-fill" aria-hidden="true">{words}</div>
        <i className="nv-slider-edge" data-low={share < 0.05 || undefined} />
        <input ref={input} type="range" name={name} min={min} max={max} step={step} value={now} disabled={disabled} aria-label={label} aria-valuetext={format(now)} onChange={(event) => { const next = Number(event.target.value); set(next); onValueCommit?.(next); }} />
      </div>
      {marks.length ? (
        <div className="nv-slider-marks">
          {marks.map((mark) => <button key={mark.label} type="button" tabIndex={-1} aria-hidden="true" disabled={disabled} data-here={mark.at === now || undefined} style={{ "--spot": (mark.at - min) / (max - min || 1) } as React.CSSProperties} onClick={() => { set(mark.at); if (mark.at !== now) onValueCommit?.(mark.at); }}>{mark.label}</button>)}
        </div>
      ) : null}
    </div>
  );
}
