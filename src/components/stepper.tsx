"use client";

import * as React from "react";
import { Odometer } from "./odometer";

export interface StepperProps {
  label: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  onValueChange?: (value: number) => void;
  className?: string;
}

const css = `
.nv-stepper { display: flex; justify-content: space-between; align-items: center; gap: 1.5rem; color: var(--novara-color-text); font: 600 var(--novara-text-base)/1.3 var(--novara-font-body); }
.nv-stepper-keys { display: flex; align-items: center; border: 1px solid var(--novara-color-borderStrong); border-radius: 1.5rem; }
.nv-stepper button { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; touch-action: manipulation; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; }
.nv-stepper button:hover { background: color-mix(in oklab, var(--novara-color-text) 12%, transparent); }
.nv-stepper button:disabled { opacity: 0.3; pointer-events: none; }
.nv-stepper button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -2px; }
.nv-stepper-value { min-width: 2.25rem; font-size: 1.125rem; font-weight: 700; text-align: center; }
.nv-stepper-value .nv-odometer { justify-content: center; }`;

/** For small counts. Press and hold to run through quickly. */
export function Stepper({ label, value, defaultValue = 1, min = 0, max = 99, onValueChange, className = "" }: StepperProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const count = value ?? inner;
  const now = React.useRef(count);
  const timer = React.useRef(0);
  React.useEffect(() => void (now.current = count), [count]);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const step = (by: number) => {
    const next = Math.min(max, Math.max(min, now.current + by));
    if (next === now.current) return;
    now.current = next;
    setInner(next);
    onValueChange?.(next);
  };
  const hold = (by: number) => {
    let wait = 420;
    const again = () => {
      step(by);
      wait = Math.max(55, wait * 0.8);
      timer.current = window.setTimeout(again, wait);
    };
    step(by);
    timer.current = window.setTimeout(again, wait);
  };
  const stop = () => window.clearTimeout(timer.current);
  const key = (by: number, name: string, path: string, off: boolean) => (
    <button type="button" aria-label={name} disabled={off} onPointerDown={(event) => event.button === 0 && hold(by)} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={(event) => event.preventDefault()} onClick={(event) => event.detail === 0 && step(by)}>
      <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={path} /></svg>
    </button>
  );
  return (
    <div className={`nv-stepper ${className}`} role="group" aria-label={label}>
      <style href="nv-stepper" precedence="novara">{css}</style>
      <span aria-hidden="true">{label}</span>
      <div className="nv-stepper-keys">
        {key(-1, `Fewer: ${label}`, "M1 7h12", count <= min)}
        <span className="nv-stepper-value" aria-live="polite"><Odometer value={count} duration={420} /></span>
        {key(1, `More: ${label}`, "M1 7h12M7 1v12", count >= max)}
      </div>
    </div>
  );
}
