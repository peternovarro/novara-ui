"use client";

import * as React from "react";

export interface RatingProps {
  label: string;
  name?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Words for each score, from lowest to highest. */
  words?: readonly string[];
  /** Show a score without letting anyone change it. Fractions are fine. */
  readOnly?: boolean;
  className?: string;
}

const css = `
.nv-rating { width: fit-content; min-width: 0; margin: 0; padding: 0; border: 0; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-rating legend { margin-bottom: 0.25rem; padding: 0; font-size: var(--novara-text-sm); font-weight: 600; }
.nv-rating-row { display: flex; align-items: center; }
.nv-rating label { position: relative; display: block; padding: 0.375rem 0.1875rem; cursor: pointer; }
.nv-rating input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.nv-rating svg { display: block; width: 2rem; height: 2rem; overflow: visible; stroke: var(--novara-color-borderStrong); stroke-width: 1.4; fill: transparent; transition: fill 180ms, stroke 180ms, transform 420ms var(--novara-ease); }
.nv-rating [data-lit] svg { fill: hsl(42 92% 58%); stroke: hsl(42 92% 58%); }
.nv-rating label:active svg { transform: scale(0.8); }
.nv-rating [data-peak] svg { transform: scale(1.14) rotate(-6deg); }
.nv-rating label:has(input:focus-visible) { outline: 2px solid var(--novara-color-accent); outline-offset: 1px; border-radius: 6px; }
.nv-rating-word { min-height: 1.5em; margin: 0.125rem 0 0; font-size: var(--novara-text-sm); font-weight: 600; }
.nv-rating-shown { position: relative; display: flex; gap: 0.125rem; }
.nv-rating-shown svg { width: 1.25rem; height: 1.25rem; stroke: none; fill: var(--novara-color-border); }
.nv-rating-shown > span { position: absolute; inset: 0 auto 0 0; display: flex; gap: inherit; overflow: hidden; }
.nv-rating-shown > span svg { flex: none; fill: hsl(42 92% 58%); }
@media (prefers-reduced-motion: reduce) { .nv-rating svg { transition: none; } }`;

const Star = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.6l-5.9 3.2 1.2-6.6L2.5 9.6l6.6-.9z" strokeLinejoin="round" /></svg>;

export function Rating({ label, name, value, defaultValue = 0, onValueChange, words = ["Poor", "Fair", "Good", "Very good", "Excellent"], readOnly = false, className = "" }: RatingProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const [over, setOver] = React.useState(0);
  const auto = React.useId();
  const score = value ?? inner;
  const lit = over || score;
  if (readOnly) {
    return (
      <div className={`nv-rating nv-rating-shown ${className}`} role="img" aria-label={`${label}: ${score} out of ${words.length}`}>
        <style href="nv-rating" precedence="novara">{css}</style>
        {words.map((word) => <Star key={word} />)}
        <span style={{ width: `${(score / words.length) * 100}%` }}>{words.map((word) => <Star key={word} />)}</span>
      </div>
    );
  }
  return (
    <fieldset className={`nv-rating ${className}`}>
      <style href="nv-rating" precedence="novara">{css}</style>
      <legend>{label}</legend>
      <div className="nv-rating-row" onPointerLeave={() => setOver(0)}>
        {words.map((word, index) => (
          <label key={word} data-lit={index < lit || undefined} data-peak={index === lit - 1 || undefined} onPointerEnter={(event) => event.pointerType === "mouse" && setOver(index + 1)}>
            <input type="radio" name={name ?? auto} value={index + 1} checked={score === index + 1} aria-label={`${index + 1}, ${word}`} onChange={() => { setInner(index + 1); onValueChange?.(index + 1); }} />
            <Star />
          </label>
        ))}
      </div>
      <p className="nv-rating-word" aria-hidden="true">{words[lit - 1] ?? ""}</p>
    </fieldset>
  );
}
