"use client";

import * as React from "react";

export interface Swatch {
  value: string;
  label: string;
  /** Any CSS colour. Give two for something two-tone. */
  colour?: string | readonly [string, string];
  /** A picture of the material, used instead of a colour. */
  image?: string;
  /** Crossed out, and cannot be chosen. */
  soldOut?: boolean;
}

export interface SwatchesProps {
  legend: string;
  options: readonly Swatch[];
  value?: string;
  /** Starting value. The first one in stock if you leave it out. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  className?: string;
}

const css = `
.nv-swatches { width: 100%; min-width: 0; margin: 0; padding: 0; border: 0; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-swatches legend { margin-bottom: 0.5rem; padding: 0; font-weight: 600; line-height: 1.4; }
.nv-swatches legend span { color: var(--novara-color-textMuted); font-weight: 500; }
.nv-swatches-row { display: flex; flex-wrap: wrap; gap: 0.25rem; margin-left: -0.25rem; }
.nv-swatches label { position: relative; display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 50%; cursor: pointer; }
.nv-swatches input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
.nv-swatches i { position: relative; display: block; width: 2.25rem; height: 2.25rem; overflow: hidden; border-radius: 50%; background: var(--one) center / cover; box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--novara-color-text) 34%, transparent); transition: scale 320ms var(--novara-ease); }
.nv-swatches label::before { content: ""; position: absolute; inset: 0.125rem; border: 2px solid var(--novara-color-text); border-radius: 50%; opacity: 0; scale: 0.8; transition: opacity 180ms, scale 320ms var(--novara-ease); }
.nv-swatches label:has(:checked)::before { opacity: 1; scale: 1; }
.nv-swatches label:has(:checked) i { scale: 0.89; }
@media (hover: hover) { .nv-swatches label:not(:has(:checked, :disabled)):hover i { scale: 1.1; } }
.nv-swatches label:has(:focus-visible) { outline: 2px solid var(--novara-color-accent); outline-offset: 1px; }
.nv-swatches label:has(:disabled) { cursor: default; }
.nv-swatches label:has(:disabled) i { opacity: 0.42; }
.nv-swatches label:has(:disabled)::after { content: ""; position: absolute; width: 2.5rem; height: 2px; border-radius: 1px; background: var(--novara-color-text); rotate: -45deg; }
@media (prefers-reduced-motion: reduce) { .nv-swatches * , .nv-swatches label::before { transition: none; } }`;

/** Colours and materials to choose between. The name is always written out, because a small circle is not enough to go on. */
export function Swatches({ legend, options, value, defaultValue, onValueChange, name, className = "" }: SwatchesProps) {
  const auto = React.useId();
  const [inner, setInner] = React.useState(defaultValue ?? options.find((option) => !option.soldOut)?.value);
  const [over, setOver] = React.useState<string | null>(null);
  const chosen = value ?? inner;
  const shown = options.find((option) => option.value === (over ?? chosen));
  return (
    <fieldset className={`nv-swatches ${className}`}>
      <style href="nv-swatches" precedence="novara">{css}</style>
      <legend>{legend} <span aria-hidden="true">{shown ? `${shown.label}${shown.soldOut ? ", sold out" : ""}` : ""}</span></legend>
      <div className="nv-swatches-row" onPointerLeave={() => setOver(null)}>
        {options.map((option) => {
          const [one, two] = typeof option.colour === "object" ? option.colour : [option.colour, undefined];
          return (
            <label key={option.value} onPointerEnter={(event) => event.pointerType === "mouse" && setOver(option.value)}>
              <input type="radio" name={name ?? auto} value={option.value} checked={option.value === chosen} disabled={option.soldOut} aria-label={`${option.label}${option.soldOut ? ", sold out" : ""}`} onChange={() => { setInner(option.value); setOver(null); onValueChange?.(option.value); }} />
              <i style={{ "--one": option.image ? `url("${option.image}")` : two ? `linear-gradient(135deg, ${one} 50%, ${two} 50%)` : `linear-gradient(${one}, ${one})` } as React.CSSProperties} />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
