import * as React from "react";
import { Sparkline } from "./sparkline";

export interface StatCardProps {
  label: string;
  value: number;
  /** The same figure last time. The change is worked out from it. */
  was?: number;
  /** When last time was, such as "last month". */
  versus?: string;
  /** For things like waiting time and complaints, where down is the good direction. */
  lowerIsBetter?: boolean;
  /** Recent figures, oldest first, for the small line. */
  trend?: readonly number[];
  /** How to write the number, such as { style: "currency", currency: "GBP" }. */
  format?: Intl.NumberFormatOptions;
  /** Makes the whole card a link to the detail. */
  href?: string;
  locale?: string;
}

const css = `
.nv-stat { position: relative; container-type: inline-size; display: grid; gap: 0.5rem; align-content: space-between; box-sizing: border-box; width: 100%; padding: 1.25rem; border: 1px solid var(--novara-color-border); border-radius: var(--novara-radius-lg); background: var(--novara-color-surface); color: var(--novara-color-text); font-family: var(--novara-font-body); text-decoration: none; transition: border-color 180ms; }
a.nv-stat:hover { border-color: var(--novara-color-borderStrong); }
a.nv-stat:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-stat-label { color: var(--novara-color-textMuted); font-weight: 600; line-height: 1.35; }
.nv-stat-row { display: grid; gap: 0.5rem 1rem; align-items: center; }
.nv-stat-row .nv-spark { width: 100%; }
@container (min-width: 17rem) { .nv-stat-row { grid-template-columns: 1fr auto; } .nv-stat-row .nv-spark { width: 6.5rem; } }
.nv-stat-value { font-size: clamp(2rem, 16cqw, 2.75rem); font-weight: 600; font-variant-numeric: lining-nums; letter-spacing: -0.02em; line-height: 1.1; }
.nv-stat-change { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.375rem; margin: 0; color: var(--novara-color-textMuted); font-size: 0.9375rem; font-weight: 500; }
.nv-stat-change b { display: inline-flex; align-items: center; gap: 0.25rem; color: var(--tone, inherit); font-weight: 700; }
.nv-stat-change[data-good] { --tone: var(--novara-color-success); }
.nv-stat-change[data-bad] { --tone: var(--novara-color-danger); }
.nv-stat-change svg { width: 1rem; height: 1rem; fill: none; stroke: currentColor; stroke-width: 2.25; stroke-linecap: round; stroke-linejoin: round; }`;

/** One number, whether it is going the right way, and the shape of how it got there. */
export function StatCard({ label, value, was, versus = "last time", lowerIsBetter = false, trend, format, href, locale = "en-GB" }: StatCardProps) {
  const write = (number: number) => new Intl.NumberFormat(locale, format).format(number);
  // From nothing there is no percentage to give, so only the direction is said.
  const part = was === undefined || was === 0 ? null : (value - was) / Math.abs(was);
  const change = was === undefined ? 0 : Math.sign(Math.round((part ?? value) * 1000));
  const good = change !== 0 && change > 0 !== lowerIsBetter;
  const words = change === 0 ? "No change" : part === null ? (change > 0 ? "Up" : "Down") : new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: Math.abs(part) < 0.1 ? 1 : 0, signDisplay: "always" }).format(part);
  const body = (
    <>
      <style href="nv-stat-card" precedence="novara">{css}</style>
      <span className="nv-stat-label">{label}</span>
      <span className="nv-stat-row">
        <span className="nv-stat-value">{write(value)}</span>
        {trend && trend.length > 1 ? <Sparkline values={trend} label={`From ${write(trend[0]!)} to ${write(trend.at(-1)!)}`} /> : null}
      </span>
      {was === undefined ? null : (
        <span className="nv-stat-change" data-good={good || undefined} data-bad={(change !== 0 && !good) || undefined}>
          <b><svg viewBox="0 0 16 16" aria-hidden="true"><path d={change === 0 ? "M3 8h10" : change > 0 ? "M3 11.5l3.5-4 2.5 2.5L13 5M9.5 5H13v3.5" : "M3 4.5l3.5 4L9 6l4 5M9.5 11H13V7.5"} /></svg>{words}</b>{" "}
          <span>{change === 0 ? "since" : "on"} {versus}</span>
        </span>
      )}
    </>
  );
  return href ? <a className="nv-stat" href={href}>{body}</a> : <div className="nv-stat">{body}</div>;
}
