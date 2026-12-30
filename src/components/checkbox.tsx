import * as React from "react";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: React.ReactNode;
  description?: string;
  error?: string;
}

const css = `
.nv-check { display: grid; grid-template-columns: auto 1fr; gap: 0 0.75rem; align-items: start; padding: 0.375rem 0; color: var(--novara-color-text); font: 600 var(--novara-text-base)/1.5 var(--novara-font-body); cursor: pointer; }
.nv-check input { appearance: none; -webkit-appearance: none; box-sizing: border-box; width: 1.375rem; height: 1.375rem; margin: 0.0625rem 0 0; border: 1.5px solid var(--novara-color-borderStrong); border-radius: 6px; background: var(--novara-color-surface); cursor: pointer; grid-area: 1 / 1; transition: background-color 180ms, border-color 180ms; }
.nv-check:hover input { border-color: var(--novara-color-text); }
.nv-check input:checked { border-color: var(--novara-color-accent); background: var(--novara-color-accent); }
.nv-check input:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-check input[aria-invalid="true"] { border-color: var(--novara-color-danger); }
.nv-check svg { grid-area: 1 / 1; width: 1.375rem; height: 1.375rem; margin-top: 0.0625rem; fill: none; stroke: var(--novara-color-bg); stroke-width: 2.4; stroke-dasharray: 20; stroke-dashoffset: 20; pointer-events: none; transition: stroke-dashoffset 320ms var(--novara-ease); }
.nv-check input:checked + svg { stroke-dashoffset: 0; }
.nv-check input:disabled, .nv-check:has(input:disabled) { opacity: 0.5; cursor: default; }
.nv-check small { display: block; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 500; }
.nv-check em { display: block; color: var(--novara-color-danger); font-size: var(--novara-text-sm); font-style: normal; }
@media (prefers-reduced-motion: reduce) { .nv-check * { transition: none !important; } }`;

/** A native checkbox with a tick that draws itself. */
export function Checkbox({ label, description, error, className = "", ...rest }: CheckboxProps) {
  const id = React.useId();
  return (
    <label className={`nv-check ${className}`}>
      <style href="nv-checkbox" precedence="novara">{css}</style>
      <input {...rest} type="checkbox" aria-describedby={description || error ? id : undefined} aria-invalid={error ? true : undefined} />
      <svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5.5 11.5l4 4 7-8.5" /></svg>
      <span>{label}{description || error ? <span id={id}>{description ? <small>{description}</small> : null}{error ? <em>{error}</em> : null}</span> : null}</span>
    </label>
  );
}
