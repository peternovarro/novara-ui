"use client";

import * as React from "react";

export interface ChartProps {
  title: string;
  text?: string;
  /** Names beside their colours. Needed for two or more sets of figures, and clutter for one. */
  legend?: readonly { name: string; colour: string; dashed?: boolean }[];
  /** The same figures as a table, for anyone who would rather read them. */
  table: { head: readonly string[]; rows: readonly (readonly string[])[] };
  /** Where the figures come from. */
  source?: string;
  /** Draws the legend as lines instead of squares. */
  lines?: boolean;
  /** The chart itself. */
  children: React.ReactNode;
}

const css = `
.nv-chart { container-type: inline-size; width: 100%; margin: 0; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-chart-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; }
.nv-chart-top strong { display: block; font: var(--novara-weight-title, 400) 1.375rem/1.25 var(--novara-font-display); text-wrap: balance; }
.nv-chart-top span { display: block; max-width: 52ch; margin-top: 0.25rem; color: var(--novara-color-textMuted); font-weight: 500; line-height: 1.5; text-wrap: pretty; }
.nv-chart-swap { flex: none; min-width: 2.75rem; height: 2.25rem; margin: -0.25rem 0; padding: 0 0.75rem; border: 1px solid var(--novara-color-border); border-radius: var(--novara-radius-md); background: none; color: inherit; font: 600 0.875rem/1 var(--novara-font-body); cursor: pointer; transition: border-color 180ms; }
.nv-chart-swap:hover { border-color: var(--novara-color-borderStrong); }
.nv-chart-swap:focus-visible, .nv-chart-table:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-chart-legend { display: flex; flex-wrap: wrap; gap: 0.375rem 1.25rem; margin: 1rem 0 0; padding: 0; list-style: none; font-size: 0.9375rem; font-weight: 500; }
.nv-chart-legend li { display: flex; align-items: center; gap: 0.5rem; }
.nv-chart-legend i { width: 0.75rem; height: 0.75rem; border-radius: 3px; background: var(--c); }
.nv-chart[data-lines] .nv-chart-legend i { width: 1.125rem; height: 3px; }
.nv-chart .nv-chart-legend i[data-dashed] { width: 1.125rem; height: 0; border-top: 1.5px dashed var(--c); border-radius: 0; background: none; }
.nv-chart-body { margin-top: 1.5rem; }
.nv-chart-table { max-height: 24rem; overflow: auto; }
.nv-chart-table table { width: 100%; border-collapse: collapse; font-size: 0.9375rem; font-variant-numeric: lining-nums tabular-nums; }
.nv-chart-table :is(th, td) { padding: 0.625rem 0.75rem; border-bottom: 1px solid var(--novara-color-border); text-align: right; white-space: nowrap; }
.nv-chart-table :is(th, td):first-child { padding-left: 0; text-align: left; }
.nv-chart-table thead th { position: sticky; top: 0; background: var(--novara-color-bg); color: var(--novara-color-textMuted); font-weight: 600; }
.nv-chart-table tbody th { font-weight: 600; }
.nv-chart-source { margin: 1rem 0 0; color: var(--novara-color-textMuted); font-size: 0.875rem; font-weight: 500; }
.nv-plot { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 0.75rem; font-size: 0.8125rem; font-weight: 500; line-height: 1.3; }
.nv-plot-y { position: relative; color: var(--novara-color-textMuted); font-variant-numeric: lining-nums tabular-nums; white-space: nowrap; }
.nv-plot-y b { visibility: hidden; font-weight: inherit; }
.nv-plot-y span { position: absolute; top: var(--y); right: 0; transform: translateY(-50%); }
.nv-plot-area { position: relative; height: var(--nv-plot-height, clamp(12rem, 36cqw, 20rem)); outline: 0; touch-action: pan-y; cursor: crosshair; -webkit-tap-highlight-color: transparent; }
.nv-plot-area:focus-visible { border-radius: 2px; outline: 2px solid var(--novara-color-accent); outline-offset: 6px; }
.nv-plot-line { position: absolute; top: var(--y); right: 0; left: 0; height: 1px; background: var(--novara-color-border); pointer-events: none; }
.nv-plot-line[data-base] { background: var(--novara-color-borderStrong); }
.nv-plot-target { position: absolute; z-index: 1; top: var(--y); right: 0; left: 0; border-top: 1.5px dashed var(--novara-color-textMuted); pointer-events: none; }
.nv-plot-cross { position: absolute; top: 0; bottom: 0; left: var(--x); width: 1px; background: var(--novara-color-textMuted); pointer-events: none; }
.nv-plot-band { position: absolute; top: 0; bottom: 0; left: calc(var(--x) - 50% / var(--n)); width: calc(100% / var(--n)); background: color-mix(in srgb, var(--novara-color-text) 7%, transparent); pointer-events: none; }
/* It opens over the legend, which says the same, and never over the figures. */
.nv-plot-tip { position: absolute; z-index: 3; bottom: calc(100% + 0.5rem); left: var(--x); box-sizing: border-box; max-width: 100%; padding: 0.625rem 0.75rem; border: 1px solid var(--novara-color-border); border-radius: var(--novara-radius-md); background: var(--novara-color-surface); box-shadow: 0 8px 24px -8px rgb(0 0 0 / 0.35); font-size: 0.875rem; pointer-events: none; transform: translateX(var(--back)); }
.nv-plot-tip p { margin: 0 0 0.25rem; color: var(--novara-color-textMuted); white-space: nowrap; }
.nv-plot-tip div { display: flex; align-items: center; gap: 0.5rem; white-space: nowrap; }
.nv-plot-tip i { flex: none; width: 0.875rem; height: 3px; border-radius: 2px; background: var(--c); }
.nv-plot-tip b { font-weight: 700; font-variant-numeric: lining-nums tabular-nums; }
.nv-plot-x { position: relative; grid-column: 2; min-height: 1.25rem; margin-top: 0.625rem; color: var(--novara-color-textMuted); }
.nv-plot-x span { position: absolute; left: var(--x); white-space: nowrap; transform: translateX(var(--back)); }
.nv-plot-x[data-wrap] { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 0.25rem; }
.nv-plot-x[data-wrap] span { position: static; overflow-wrap: break-word; text-align: center; white-space: normal; transform: none; }
.nv-plot-x [data-on] { color: var(--novara-color-text); font-weight: 700; }
@container (max-width: 29.99rem) { .nv-plot-x:not([data-wrap]) [data-wide] { display: none; } }
@media (forced-colors: active) { .nv-chart-legend i, .nv-plot-tip i { forced-color-adjust: none; } .nv-plot-line { background: GrayText; } }`;

/** On a light page, then on a dark one. Checked so that neighbours can be told apart by people who do not see every colour. */
const SHADES = [["#2f72b0", "#5b97d0"], ["#dd6b2c", "#de7434"], ["#12907c", "#22a18c"], ["#b38308", "#c08f24"], ["#b9588f", "#cf659f"]] as const;

/** The colour for a set of figures, by its place in the list. There are five. After that they all turn grey, which is a hint to draw a second chart. */
export const chartColour = (index: number) => {
  const shade = SHADES[index];
  return shade ? `var(--novara-chart-${index + 1}, light-dark(${shade[0]}, ${shade[1]}))` : "var(--novara-color-textMuted)";
};

/** Round numbers for the side of a chart, from a little under the lowest to a little over the highest. */
export function chartScale(low: number, high: number, count = 4) {
  const top = high > low ? high : low + 1;
  const rough = (top - low) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((size) => size * power).find((size) => size >= rough * 0.9999)!;
  const tidy = (value: number) => Number(value.toPrecision(12));
  const from = tidy(Math.floor(tidy(low / step)) * step);
  const to = tidy(Math.ceil(tidy(top / step)) * step);
  const marks = Array.from({ length: Math.round((to - from) / step) + 1 }, (_, index) => tidy(from + index * step));
  /** How far down the chart a value sits, from 0 at the top to 100. */
  const place = (value: number) => 100 - ((value - from) / (to - from)) * 100;
  return { from, to, marks, place };
}

/** Figures in full for reading, and short for the side of the chart. */
export function chartFigures(locale: string, format: Intl.NumberFormatOptions = {}) {
  const full = new Intl.NumberFormat(locale, format);
  const plain = new Intl.NumberFormat(locale, { ...format, minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const short = new Intl.NumberFormat(locale, { ...format, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 });
  return { full: (value: number) => full.format(value), side: (value: number, top: number) => (top >= 10000 ? short : plain).format(value) };
}

/** The dashed line, for the legend. Its name and number go there so they never cover the marks. */
export const chartTarget = (target: { label: string; value: number }, write: (value: number) => string) => ({ name: `${target.label} ${write(target.value)}`, colour: "var(--novara-color-textMuted)", dashed: true });

/** Holds a drawing back with data-wait until it is scrolled to. On screen already, or with motion turned down, it does nothing. */
export function useChartWait(root: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const element = root.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || element.getBoundingClientRect().top < window.innerHeight * 0.85) return;
    // Further down the page the drawing waits, and starts when they get there.
    element.dataset.wait = "";
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry!.isIntersecting) return;
      delete element.dataset.wait;
      watch.disconnect();
    }, { threshold: 0.3 });
    watch.observe(element);
    return () => {
      delete element.dataset.wait;
      watch.disconnect();
    };
  }, [root]);
}

/** A title, a legend and a button that swaps the drawing for a table. Every chart here sits in one, and your own can too. */
export function Chart({ title, text, legend = [], table, source, lines, children }: ChartProps) {
  const root = React.useRef<HTMLElement>(null);
  const [asTable, setAsTable] = React.useState(false);
  useChartWait(root);
  return (
    <figure ref={root} className="nv-chart" data-lines={lines || undefined}>
      <style href="nv-chart" precedence="novara">{css}</style>
      <div className="nv-chart-top">
        <figcaption><strong>{title}</strong>{text ? <span>{text}</span> : null}</figcaption>
        <button type="button" className="nv-chart-swap" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>Table</button>
      </div>
      {legend.length && !asTable ? <ul className="nv-chart-legend">{legend.map((item) => <li key={item.name}><i data-dashed={item.dashed || undefined} style={{ "--c": item.colour } as React.CSSProperties} />{item.name}</li>)}</ul> : null}
      <div className="nv-chart-body">
        {asTable ? (
          <div className="nv-chart-table" role="region" aria-label={title} tabIndex={0}>
            <table>
              <thead><tr>{table.head.map((cell, index) => <th key={index} scope="col">{cell}</th>)}</tr></thead>
              <tbody>{table.rows.map((row, at) => <tr key={at}>{row.map((cell, index) => index ? <td key={index}>{cell}</td> : <th key={index} scope="row">{cell}</th>)}</tr>)}</tbody>
            </table>
          </div>
        ) : children}
      </div>
      {source ? <p className="nv-chart-source">{source}</p> : null}
    </figure>
  );
}

export interface ChartPlotProps {
  /** What is being measured, for screen readers. */
  name: string;
  /** Along the bottom, one for each place. */
  labels: readonly string[];
  /** From chartScale. */
  scale: ReturnType<typeof chartScale>;
  /** Words for a mark on the side. */
  side: (value: number) => string;
  /** What to say about one place along the bottom. */
  read: (index: number) => readonly { name: string; value: string; colour: string }[];
  /** Columns rather than points, so each place has a width. */
  bands?: boolean;
  /** A value to draw a dashed line at. Name it in the legend with chartTarget. */
  target?: number;
  /** The marks. They are handed the place being pointed at, if there is one. */
  children: (at: number | null) => React.ReactNode;
}

/** The sides, the lines behind and the part that answers to a pointer, a finger or the arrow keys. Put any marks you like inside. */
export function ChartPlot({ name, labels, scale, side, read, bands = false, target, children }: ChartPlotProps) {
  const [at, setAt] = React.useState<number | null>(null);
  const area = React.useRef<HTMLDivElement>(null);
  const count = labels.length;
  const shown = at === null || at >= count ? null : at;
  const along = (index: number) => (bands ? ((index + 0.5) / count) * 100 : count > 1 ? (index / (count - 1)) * 100 : 50);

  React.useEffect(() => {
    if (shown === null) return;
    // A finger leaves nothing behind to say it has gone, so the next touch somewhere else clears it.
    const away = (event: PointerEvent) => !area.current!.contains(event.target as Node) && setAt(null);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [shown]);

  const point = (event: React.PointerEvent) => {
    const box = area.current!.getBoundingClientRect();
    const part = (event.clientX - box.left) / box.width;
    setAt(Math.max(0, Math.min(count - 1, bands ? Math.floor(part * count) : Math.round(part * (count - 1)))));
  };
  const key = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") return setAt(null);
    const now = shown ?? count - 1;
    const next = { ArrowLeft: now - 1, ArrowDown: now - 1, ArrowRight: now + 1, ArrowUp: now + 1, Home: 0, End: count - 1, PageDown: now - 5, PageUp: now + 5 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setAt(shown === null ? now : Math.max(0, Math.min(count - 1, next)));
  };
  const say = (index: number) => `${labels[index]}. ${read(index).map((row) => `${row.name} ${row.value}`).join(", ")}`;
  const ticks = scale.marks.map(side);
  const longest = ticks.reduce((long, text) => (text.length > long.length ? text : long), "");
  // Under columns a label may take two lines, as long as no word has to be cut in half on a phone.
  const wrap = bands && count <= 8 && Math.max(...labels.flatMap((label) => label.split(/\s+/)).map((word) => word.length), 0) * 7.5 <= 264 / count;
  const wide = Math.ceil(count / 8);
  const narrow = Math.ceil(count / 4);

  return (
    <div className="nv-plot" style={{ "--n": count } as React.CSSProperties}>
      <div className="nv-plot-y" aria-hidden="true"><b>{longest}</b>{scale.marks.map((mark, index) => <span key={mark} style={{ "--y": `${scale.place(mark)}%` } as React.CSSProperties}>{ticks[index]}</span>)}</div>
      <div
        ref={area}
        className="nv-plot-area"
        role="slider"
        tabIndex={0}
        aria-label={name}
        aria-valuemin={1}
        aria-valuemax={count}
        aria-valuenow={(shown ?? count - 1) + 1}
        aria-valuetext={count ? say(shown ?? count - 1) : undefined}
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={(event) => event.pointerType === "mouse" && setAt(null)}
        onKeyDown={key}
        onKeyUp={(event) => event.key === "Tab" && setAt(shown ?? count - 1)}
        onBlur={() => setAt(null)}
      >
        {scale.marks.map((mark) => <i key={mark} className="nv-plot-line" data-base={mark === Math.max(0, scale.from) || undefined} style={{ "--y": `${scale.place(mark)}%` } as React.CSSProperties} />)}
        {shown === null ? null : <i className={bands ? "nv-plot-band" : "nv-plot-cross"} style={{ "--x": `${along(shown)}%` } as React.CSSProperties} />}
        {children(shown)}
        {target === undefined ? null : <div className="nv-plot-target" style={{ "--y": `${scale.place(target)}%` } as React.CSSProperties} />}
        {shown === null ? null : (
          <div className="nv-plot-tip" aria-hidden="true" style={{ "--x": `${along(shown)}%`, "--back": `${-along(shown)}%` } as React.CSSProperties}>
            <p>{labels[shown]}</p>
            {read(shown).map((row) => <div key={row.name}><i style={{ "--c": row.colour } as React.CSSProperties} /><b>{row.value}</b><span>{row.name}</span></div>)}
          </div>
        )}
      </div>
      <div className="nv-plot-x" aria-hidden="true" data-wrap={wrap || undefined}>
        {labels.map((label, index) => {
          const back = count - 1 - index;
          if (!wrap && back % wide) return null;
          return <span key={index} data-on={index === shown || undefined} data-wide={back % narrow ? "" : undefined} style={{ "--x": `${along(index)}%`, "--back": bands ? "-50%" : `${-along(index)}%` } as React.CSSProperties}>{label}</span>;
        })}
      </div>
    </div>
  );
}
