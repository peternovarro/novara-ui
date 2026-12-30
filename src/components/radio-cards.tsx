"use client";

import * as React from "react";

export interface RadioCardsProps {
  legend: string;
  name: string;
  options: readonly { value: string; label: string; text?: string; price?: string; disabled?: boolean }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

const css = `
.nv-radios { container-type: inline-size; width: 100%; min-width: 0; margin: 0; padding: 0; border: 0; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-radios legend { margin-bottom: 0.625rem; padding: 0; font-size: var(--novara-text-sm); font-weight: 600; }
.nv-radios-list { display: grid; gap: 0.5rem; }
.nv-radios-card { position: relative; display: grid; grid-template-columns: auto 1fr auto; gap: 0 0.875rem; align-items: start; padding: 0.9375rem 1rem; border: 1px solid var(--novara-color-border); border-radius: calc(var(--novara-radius-lg) + 2px); background: var(--novara-color-surface); font-weight: 700; line-height: 1.4; cursor: pointer; transition: border-color 180ms, box-shadow 180ms; }
.nv-radios-card:hover { border-color: var(--novara-color-borderStrong); }
.nv-radios-card:has(input:checked) { border-color: var(--novara-color-accent); box-shadow: inset 0 0 0 1px var(--novara-color-accent); }
.nv-radios-card:has(input:focus-visible) { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-radios-card:has(input:disabled) { opacity: 0.45; cursor: default; }
.nv-radios-card input { appearance: none; -webkit-appearance: none; display: grid; place-items: center; box-sizing: border-box; width: 1.25rem; height: 1.25rem; margin: 0.07rem 0 0; border: 1.5px solid var(--novara-color-borderStrong); border-radius: 50%; outline: none; cursor: inherit; }
.nv-radios-card input::before { content: ""; width: 0.625rem; height: 0.625rem; border-radius: 50%; background: var(--novara-color-accent); transform: scale(0); transition: transform 320ms var(--novara-ease); }
.nv-radios-card input:checked { border-color: var(--novara-color-accent); }
.nv-radios-card input:checked::before { transform: none; }
.nv-radios-card small { display: block; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 500; }
.nv-radios-card b { font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) { .nv-radios * { transition: none !important; } }`;

/** One choice from a few, where each needs a line of explanation. */
export function RadioCards({ legend, name, options, value, defaultValue, onValueChange, className = "" }: RadioCardsProps) {
  return (
    <fieldset className={`nv-radios ${className}`}>
      <style href="nv-radio-cards" precedence="novara">{css}</style>
      <legend>{legend}</legend>
      <div className="nv-radios-list">
        {options.map((option) => (
          <label key={option.value} className="nv-radios-card">
            <input type="radio" name={name} value={option.value} disabled={option.disabled} {...(value === undefined ? { defaultChecked: option.value === defaultValue } : { checked: option.value === value })} onChange={() => onValueChange?.(option.value)} />
            <span>{option.label}{option.text ? <small>{option.text}</small> : null}</span>
            {option.price ? <b>{option.price}</b> : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
