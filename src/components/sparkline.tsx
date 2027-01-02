import * as React from "react";

export interface SparklineProps {
  /** Two or more, oldest first. */
  values: readonly number[];
  /** What it shows, for screen readers. A sentence such as "Up from 40 to 62 since January" is best. */
  label: string;
  /** Any colour. The line stays quiet and the last point takes this. */
  colour?: string;
  className?: string;
}

const css = `
.nv-spark { position: relative; display: inline-block; width: 6.5rem; height: 2rem; vertical-align: middle; }
.nv-spark svg { position: absolute; inset: 0.25rem 0.3125rem; width: calc(100% - 0.625rem); height: calc(100% - 0.5rem); overflow: visible; }
.nv-spark path { fill: none; stroke: color-mix(in oklab, var(--novara-color-textMuted) 70%, transparent); stroke-width: 2px; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.nv-spark i { position: absolute; top: calc(0.25rem + (100% - 0.5rem) * var(--y)); right: 0; width: 0.625rem; height: 0.625rem; margin-top: -0.3125rem; border-radius: 50%; background: var(--c, var(--novara-color-accent)); }
@media (forced-colors: active) { .nv-spark path { stroke: CanvasText; } .nv-spark i { background: Highlight; } }`;

/** A line the size of a word, to sit beside a number and show which way it has been going. */
export function Sparkline({ values, label, colour, className = "" }: SparklineProps) {
  const low = Math.min(...values);
  const high = Math.max(...values);
  const place = (value: number) => (high > low ? 1 - (value - low) / (high - low) : 0.5);
  const path = values.map((value, index) => `${index ? "L" : "M"}${((index / Math.max(1, values.length - 1)) * 100).toFixed(2)} ${(place(value) * 100).toFixed(2)}`).join("");
  return (
    <span className={`nv-spark ${className}`} role="img" aria-label={label} style={{ "--c": colour, "--y": values.length ? place(values.at(-1)!) : 0.5 } as React.CSSProperties}>
      <style href="nv-sparkline" precedence="novara">{css}</style>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={path} /></svg>
      {values.length ? <i /> : null}
    </span>
  );
}
