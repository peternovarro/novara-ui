"use client";

import * as React from "react";
import { Chart, ChartPlot, chartColour, chartFigures, chartScale, chartTarget } from "./chart";

export interface LineChartProps {
  title: string;
  text?: string;
  /** Along the bottom, in order, such as months. */
  labels: readonly string[];
  /** One line each, with a value for every label. null leaves a gap. Two or three is plenty. */
  series: readonly { name: string; values: readonly (number | null)[] }[];
  /** How to write the numbers, such as { style: "currency", currency: "GBP" }. */
  format?: Intl.NumberFormatOptions;
  /** A dashed line to compare with. */
  target?: { label: string; value: number };
  /** Where the side starts. "auto" fits it to the figures, which makes small changes look bigger. */
  from?: number | "auto";
  /** Where the figures come from. */
  source?: string;
  locale?: string;
}

const css = `
.nv-line { display: grid; grid-template-columns: minmax(0, 1fr); }
.nv-line svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; animation: nv-line-draw 1400ms var(--novara-ease) backwards; }
.nv-line path { fill: none; stroke: var(--c); stroke-width: 2.25px; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.nv-line path[data-wash] { stroke: none; fill: var(--c); opacity: 0.12; }
.nv-line-dot { position: absolute; z-index: 1; top: var(--y); left: var(--x); width: 0.625rem; height: 0.625rem; margin: -0.3125rem; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 2px var(--novara-color-bg); pointer-events: none; animation: nv-line-pop 400ms 1000ms backwards; }
.nv-line-dot[data-now] { animation: none; }
.nv-line-end { display: none; }
.nv-chart[data-wait] .nv-line svg, .nv-chart[data-wait] .nv-line-dot { opacity: 0; animation: none; }
@keyframes nv-line-draw { from { clip-path: inset(-10% 100% -10% 0); } to { clip-path: inset(-10% -2% -10% 0); } }
@keyframes nv-line-pop { from { transform: scale(0); } }
@container (min-width: 40rem) {
  .nv-line[data-ends] { padding-right: var(--room); }
  .nv-line-end { position: absolute; top: var(--y); left: 100%; display: block; margin-left: 0.75rem; color: var(--novara-color-text); font-size: 0.875rem; font-weight: 600; white-space: nowrap; transform: translateY(-50%); pointer-events: none; }
}
@media (prefers-reduced-motion: reduce) { .nv-line :is(svg, .nv-line-dot) { animation: none; } }
@media (forced-colors: active) { .nv-line :is(path, .nv-line-dot) { forced-color-adjust: none; } }`;

type Point = readonly [number, number];

/** A curve through every point that never swings past one, so it cannot show a high or a low that did not happen. */
function curve(points: readonly Point[]) {
  const [first] = points;
  if (!first) return "";
  const lean = points.slice(1).map(([x, y], index) => (y - points[index]![1]) / (x - points[index]![0]));
  const slope = points.map((_, index) => {
    const before = lean[index - 1];
    const after = lean[index];
    if (before === undefined || after === undefined) return before ?? after ?? 0;
    return before * after <= 0 ? 0 : Math.sign(before) * Math.min(Math.abs(before + after) / 2, 3 * Math.abs(before), 3 * Math.abs(after));
  });
  return points.slice(1).reduce((path, [x, y], index) => {
    const [fromX, fromY] = points[index]!;
    const third = (x - fromX) / 3;
    return `${path}C${[fromX + third, fromY + slope[index]! * third, x - third, y - slope[index + 1]! * third, x, y].map((value) => value.toFixed(2)).join(" ")}`;
  }, `M${first[0].toFixed(2)} ${first[1].toFixed(2)}`);
}

/** How something has changed over time. Point, drag a finger or use the arrow keys to read any moment of it. */
export function LineChart({ title, text, labels, series, format, target, from = 0, source, locale = "en-GB" }: LineChartProps) {
  const figures = chartFigures(locale, format);
  const all = [...series.flatMap((line) => line.values.filter((value) => value !== null)), ...(target ? [target.value] : [])];
  const low = all.length ? Math.min(...all) : 0;
  const scale = chartScale(from === "auto" ? low : Math.min(from, low), all.length ? Math.max(...all) : 1);
  const across = (index: number) => (labels.length > 1 ? (index / (labels.length - 1)) * 100 : 50);
  const word = (value: number | null | undefined) => (value === null || value === undefined ? "No figure" : figures.full(value));
  const lines = series.map((line, index) => {
    // A gap ends one stretch and starts another.
    const runs: Point[][] = [[]];
    line.values.slice(0, labels.length).forEach((value, at) => value === null ? runs.push([]) : runs.at(-1)!.push([across(at), scale.place(value)]));
    const stretches = runs.filter((run) => run.length);
    return { ...line, colour: chartColour(index), stretches, last: stretches.at(-1)?.at(-1) };
  });
  const ends = lines.map((line) => line.last?.[1] ?? -99).sort((a, b) => a - b);
  // Names go beside the ends only when there is room between them. The legend is always there.
  const named = lines.length > 1 && ends.every((y, index) => !index || y - ends[index - 1]! > 9) && lines.every((line) => line.last?.[0] === 100);
  return (
    <Chart
      title={title}
      text={text}
      source={source}
      lines
      legend={[...(lines.length > 1 ? lines.map(({ name, colour }) => ({ name, colour })) : []), ...(target ? [chartTarget(target, figures.full)] : [])]}
      table={{ head: ["", ...series.map((line) => line.name)], rows: labels.map((label, at) => [label, ...series.map((line) => word(line.values[at]))]) }}
    >
      <style href="nv-line-chart" precedence="novara">{css}</style>
      <div className="nv-line" data-ends={named || undefined} style={{ "--room": `${Math.max(...lines.map((line) => line.name.length), 0) * 0.55 + 1}rem` } as React.CSSProperties}>
        <ChartPlot name={title} labels={labels} scale={scale} side={(value) => figures.side(value, scale.to)} target={target?.value} read={(at) => lines.map((line) => ({ name: line.name, colour: line.colour, value: word(line.values[at]) }))}>
          {(at) => (
            <>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {lines.map((line) => line.stretches.map((run, index) => (
                  <g key={`${line.name}${index}`} style={{ "--c": line.colour } as React.CSSProperties}>
                    {lines.length === 1 && run.length > 1 ? <path data-wash="" d={`${curve(run)}L${run.at(-1)![0]} ${scale.place(Math.max(0, scale.from))}L${run[0]![0]} ${scale.place(Math.max(0, scale.from))}Z`} /> : null}
                    <path d={run.length > 1 ? curve(run) : `M${run[0]!.join(" ")}h0.01`} />
                  </g>
                )))}
              </svg>
              {lines.map((line) => {
                const value = at === null ? undefined : line.values[at];
                const [x, y] = at === null ? line.last ?? [] : typeof value === "number" ? [across(at), scale.place(value)] : [];
                return (
                  <React.Fragment key={line.name}>
                    {y === undefined ? null : <i className="nv-line-dot" data-now={at === null ? undefined : ""} style={{ "--x": `${x}%`, "--y": `${y}%`, "--c": line.colour } as React.CSSProperties} />}
                    {named ? <span className="nv-line-end" aria-hidden="true" style={{ "--y": `${line.last![1]}%` } as React.CSSProperties}>{line.name}</span> : null}
                  </React.Fragment>
                );
              })}
            </>
          )}
        </ChartPlot>
      </div>
    </Chart>
  );
}
