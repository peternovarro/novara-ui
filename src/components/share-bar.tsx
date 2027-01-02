"use client";

import * as React from "react";
import { chartColour } from "./chart";

export interface ShareBarProps {
  title: string;
  /** What the whole is made of. Put the biggest first. Past five, the rest are added together. */
  parts: readonly { label: string; value: number }[];
  /** Name for the ones added together. */
  otherLabel?: string;
  /** How to write the amounts, such as { style: "currency", currency: "GBP" }. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

const css = `
.nv-share { container-type: inline-size; width: 100%; margin: 0; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-share figcaption { font: var(--novara-weight-title, 400) 1.375rem/1.25 var(--novara-font-display); text-wrap: balance; }
.nv-share-bar { display: flex; gap: 2px; height: 1.75rem; margin-top: 1rem; animation: nv-share-open 1100ms var(--novara-ease) backwards; }
.nv-share-part { container-type: inline-size; flex: var(--v) 1 0; min-width: 3px; border-radius: 4px; background: var(--c); transition: opacity 200ms; }
.nv-share-part b { display: none; padding-left: 0.5rem; color: #0b0d12; font-size: 0.875rem; font-weight: 700; font-variant-numeric: lining-nums; line-height: 1.75rem; }
.nv-share-part[data-deep] b { color: #fff; color: light-dark(#fff, #0b0d12); }
@container (min-width: 2.75rem) { .nv-share-part b { display: block; } }
.nv-share ul { display: grid; gap: 0 2rem; margin: 1rem 0 0; padding: 0; list-style: none; }
.nv-share li { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 0.625rem; padding: 0.5rem 0; border-bottom: 1px solid var(--novara-color-border); font-weight: 500; transition: opacity 200ms; }
.nv-share li i { width: 0.75rem; height: 0.75rem; border-radius: 3px; background: var(--c); }
.nv-share li b { font-weight: 700; font-variant-numeric: lining-nums tabular-nums; }
.nv-share li small { display: inline-block; min-width: 3.25rem; color: var(--novara-color-textMuted); font-size: 0.9375rem; text-align: right; }
.nv-share[data-at] :is(.nv-share-part, li):not([data-on]) { opacity: 0.38; }
@keyframes nv-share-open { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@container (min-width: 40rem) { .nv-share ul { grid-template-columns: 1fr 1fr; } }
@media (prefers-reduced-motion: reduce) { .nv-share-bar { animation: none; } }
@media (forced-colors: active) { .nv-share :is(.nv-share-part, i) { forced-color-adjust: none; } }`;

/** What a whole is made of, as one bar cut into pieces. Easier to read than a pie, and it fits on a phone. */
export function ShareBar({ title, parts, otherLabel = "Everything else", format, locale = "en-GB" }: ShareBarProps) {
  const [at, setAt] = React.useState<number | null>(null);
  const real = parts.filter((part) => part.value > 0);
  const shown = real.length > 5 ? [...real.slice(0, 5), { label: otherLabel, value: real.slice(5).reduce((sum, part) => sum + part.value, 0) }] : real;
  const total = shown.reduce((sum, part) => sum + part.value, 0);
  const amount = new Intl.NumberFormat(locale, format);
  const percent = (value: number) => (value / total < 0.01 ? "<1%" : new Intl.NumberFormat(locale, { style: "percent" }).format(value / total));
  const point = (index: number) => ({ "data-on": at === index ? "" : undefined, onPointerEnter: () => setAt(index), onPointerLeave: () => setAt(null) });
  return (
    <figure className="nv-share" data-at={at === null ? undefined : ""}>
      <style href="nv-share-bar" precedence="novara">{css}</style>
      <figcaption>{title}</figcaption>
      <div className="nv-share-bar" aria-hidden="true">
        {/* The first colour and the grey are dark enough on a light page to need white words. The rest take black. */}
        {shown.map((part, index) => <div key={part.label} className="nv-share-part" data-deep={index === 0 || index === 5 || undefined} {...point(index)} style={{ "--v": part.value, "--c": chartColour(index) } as React.CSSProperties}><b>{percent(part.value)}</b></div>)}
      </div>
      <ul>{shown.map((part, index) => <li key={part.label} {...point(index)} style={{ "--c": chartColour(index) } as React.CSSProperties}><i aria-hidden="true" /><span>{part.label}</span><span><b>{amount.format(part.value)}</b> <small>{percent(part.value)}</small></span></li>)}</ul>
    </figure>
  );
}
