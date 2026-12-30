"use client";

import * as React from "react";

export interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "value"> {
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

const css = `
.nv-switch { display: inline-flex; align-items: center; gap: 0.75rem; min-height: 2.25rem; padding: 0; border: 0; background: none; color: var(--novara-color-text); font: 600 var(--novara-text-base)/1.3 var(--novara-font-body); text-align: left; cursor: pointer; }
.nv-switch:disabled { opacity: 0.45; pointer-events: none; }
.nv-switch-track { position: relative; flex: none; box-sizing: border-box; width: 2.875rem; height: 1.625rem; border: 1px solid var(--novara-color-borderStrong); border-radius: 1rem; background: var(--novara-color-bgAlt); transition: background-color 220ms, border-color 220ms; }
.nv-switch-thumb { position: absolute; top: 3px; left: 3px; width: 1.125rem; height: 1.125rem; border-radius: 1rem; background: var(--novara-color-textMuted); transition: transform 380ms var(--novara-ease), width 200ms, background-color 220ms; }
.nv-switch:active .nv-switch-thumb { width: 1.45rem; }
.nv-switch[aria-checked="true"] .nv-switch-track { border-color: var(--novara-color-accent); background: var(--novara-color-accent); }
.nv-switch[aria-checked="true"] .nv-switch-thumb { transform: translateX(1.25rem); background: var(--novara-color-bg); }
.nv-switch[aria-checked="true"]:active .nv-switch-thumb { transform: translateX(0.925rem); }
.nv-switch:focus-visible { outline: none; }
.nv-switch:focus-visible .nv-switch-track { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .nv-switch-track, .nv-switch-thumb { transition: none; } }`;

export function Switch({ label, checked, defaultChecked = false, onCheckedChange, className = "", ...rest }: SwitchProps) {
  const [inner, setInner] = React.useState(defaultChecked);
  const on = checked ?? inner;
  return (
    <>
      <style href="nv-switch" precedence="novara">{css}</style>
      <button {...rest} type="button" role="switch" aria-checked={on} className={`nv-switch ${className}`} onClick={() => { setInner(!on); onCheckedChange?.(!on); }}>
        <span className="nv-switch-track" aria-hidden="true"><span className="nv-switch-thumb" /></span>
        {label}
      </button>
    </>
  );
}
