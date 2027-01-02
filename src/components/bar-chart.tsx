"use client";

import * as React from "react";
import { Chart, ChartPlot, chartColour, chartFigures, chartScale, chartTarget } from "./chart";

export interface BarChartProps {
  title: string;
  text?: string;
  /** One for each bar or group of bars. */
  labels: readonly string[];
  /** One set of bars, or two or three to compare. Each needs a value of zero or more for every label. */
  series: readonly { name: string; values: readonly number[] }[];
  /** "rows" lies them on their side, which suits long names. It is for one set of figures. */
  layout?: "columns" | "rows";
  /** Pile the sets on top of each other, when the total matters more than the parts. */
  stacked?: boolean;
  /** The label to draw attention to. The others step back. */
  highlight?: string;
  /** How to write the numbers, such as { style: "currency", currency: "GBP" }. */
  format?: Intl.NumberFormatOptions;
  /** A dashed line to compare columns with. */
  target?: { label: string; value: number };
  /** Where the figures come from. */
  source?: string;
  locale?: string;
}

const css = `
.nv-bars-group { position: absolute; top: 0; bottom: 0; left: var(--x); display: flex; align-items: flex-end; justify-content: center; gap: 2px; box-sizing: border-box; width: calc(100% / var(--n)); padding: 0 max(1px, 12% / var(--n)); pointer-events: none; }
.nv-bars-pile { display: flex; flex: 0 1 1.5rem; flex-direction: column-reverse; min-width: 0; height: 100%; }
.nv-bars-bar { position: relative; flex: 0 1 1.5rem; box-sizing: border-box; min-width: 2px; height: var(--h); border-radius: 4px 4px 0 0; background: var(--c); animation: nv-bars-up 900ms calc(var(--i) * 40ms) var(--novara-ease) backwards; }
.nv-bars-pile .nv-bars-bar { flex: none; width: 100%; border-top: 2px solid transparent; border-radius: 0; background-clip: padding-box; }
.nv-bars-pile .nv-bars-bar:last-child { border-top: 0; border-radius: 4px 4px 0 0; }
.nv-bars-bar[data-quiet], .nv-bars-row[data-quiet] i i { background: color-mix(in oklab, var(--c) 42%, var(--novara-color-bg)); }
.nv-bars-cap { position: absolute; bottom: calc(100% + 0.25rem); left: 50%; color: var(--novara-color-text); font-size: 0.875rem; font-weight: 700; white-space: nowrap; transform: translateX(-50%); }
.nv-bars-rows { display: grid; gap: 1rem; margin: 0; padding: 0; list-style: none; }
.nv-bars-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.375rem 1rem; align-items: center; font-weight: 500; }
.nv-bars-row i { display: block; height: 1rem; }
.nv-bars-row > i { grid-column: 1 / -1; grid-row: 2; border-left: 1px solid var(--novara-color-borderStrong); }
.nv-bars-row i i { width: max(2px, var(--w)); border-radius: 0 4px 4px 0; background: var(--c); animation: nv-bars-along 900ms calc(var(--i) * 60ms) var(--novara-ease) backwards; }
.nv-bars-row b { font-weight: 700; font-variant-numeric: lining-nums tabular-nums; text-align: right; }
.nv-chart[data-wait] :is(.nv-bars-bar, .nv-bars-row i i) { clip-path: inset(0 0 0 100%); animation: none; }
@keyframes nv-bars-up { from { clip-path: inset(100% 0 0); } to { clip-path: inset(-2rem -4rem 0); } }
@keyframes nv-bars-along { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@container (min-width: 36rem) { .nv-bars-row { grid-template-columns: var(--names) minmax(0, 1fr) auto; } .nv-bars-row > i { grid-column: auto; grid-row: auto; } .nv-bars-row b { min-width: var(--figures); } }
@media (prefers-reduced-motion: reduce) { .nv-bars-bar, .nv-bars-row i i { animation: none; } }
@media (forced-colors: active) { .nv-bars-bar, .nv-bars-row i i { forced-color-adjust: none; } }`;

/** How much of each. Standing up for a few short names, lying down for long ones. */
export function BarChart({ title, text, labels, series, layout = "columns", stacked = false, highlight, format, target, source, locale = "en-GB" }: BarChartProps) {
  const figures = chartFigures(locale, format);
  const sets = series.map((set, index) => ({ ...set, colour: chartColour(index), values: labels.map((_, at) => Math.max(0, set.values[at] ?? 0)) }));
  const totals = labels.map((_, at) => sets.reduce((sum, set) => sum + set.values[at]!, 0));
  const top = Math.max(...(stacked ? totals : sets.flatMap((set) => set.values)), target?.value ?? 0, 0);
  const scale = chartScale(0, top || 1);
  const [only] = sets;
  const single = sets.length === 1;
  const lying = layout === "rows" && single;
  // One number is worth printing: the one they were pointed to, or the biggest.
  const star = single ? (highlight === undefined ? totals.indexOf(Math.max(...totals)) : labels.indexOf(highlight)) : -1;
  const quiet = (at: number) => (highlight !== undefined && labels[at] !== highlight) || undefined;
  const table = { head: ["", ...sets.map((set) => set.name), ...(stacked && !single ? ["Total"] : [])], rows: labels.map((label, at) => [label, ...sets.map((set) => figures.full(set.values[at]!)), ...(stacked && !single ? [figures.full(totals[at]!)] : [])]) };
  return (
    <Chart title={title} text={text} source={source} table={table} legend={[...(single ? [] : sets.map(({ name, colour }) => ({ name, colour }))), ...(target && !lying ? [chartTarget(target, figures.full)] : [])]}>
      <style href="nv-bar-chart" precedence="novara">{css}</style>
      {lying && only ? (
        <ul className="nv-bars-rows" style={{ "--names": `min(40cqw, ${Math.max(...labels.map((label) => label.length)) * 0.56 + 0.5}rem)`, "--figures": `${Math.max(...only.values.map((value) => figures.full(value).length)) * 0.6}rem` } as React.CSSProperties}>
          {labels.map((label, at) => <li key={label} className="nv-bars-row" data-quiet={quiet(at)} style={{ "--w": `${(only.values[at]! / (top || 1)) * 100}%`, "--c": only.colour, "--i": at } as React.CSSProperties}><span>{label}</span><i aria-hidden="true"><i /></i><b>{figures.full(only.values[at]!)}</b></li>)}
        </ul>
      ) : (
        <ChartPlot bands name={title} labels={labels} scale={scale} side={(value) => figures.side(value, scale.to)} target={target?.value} read={(at) => [...sets.map((set) => ({ name: set.name, colour: set.colour, value: figures.full(set.values[at]!) })), ...(stacked && !single ? [{ name: "in total", colour: "transparent", value: figures.full(totals[at]!) }] : [])]}>
          {() => labels.map((label, at) => {
            const bars = sets.map((set) => ({ set, value: set.values[at]! })).filter(({ value }) => !stacked || value > 0).map(({ set, value }) => (
              <div key={set.name} className="nv-bars-bar" data-quiet={quiet(at)} style={{ "--h": `${100 - scale.place(value)}%`, "--c": set.colour, "--i": at } as React.CSSProperties}>{at === star ? <span className="nv-bars-cap">{figures.full(value)}</span> : null}</div>
            ));
            return <div key={label} className="nv-bars-group" aria-hidden="true" style={{ "--x": `${(at / labels.length) * 100}%` } as React.CSSProperties}>{stacked ? <div className="nv-bars-pile">{bars}</div> : bars}</div>;
          })}
        </ChartPlot>
      )}
    </Chart>
  );
}
