"use client";

import * as React from "react";
import { chartColour, useChartWait } from "./chart";

export interface GoalProps {
  title: string;
  text?: string;
  /** How much there is so far. */
  value: number;
  /** How much is needed. Going past it is fine. */
  target: number;
  /** Marks on the way up, and what each one pays for. */
  milestones?: readonly { at: number; label: string }[];
  /** How to write the numbers, such as { style: "currency", currency: "GBP" }. */
  format?: Intl.NumberFormatOptions;
  cta?: { label: string; href: string };
  /** Small print under the button, such as how many people have given. */
  note?: string;
  locale?: string;
}

const css = `
.nv-goal { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-goal-grid { display: grid; gap: 2rem; }
.nv-goal h2 { margin: 0; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.5rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-goal-text { max-width: 46ch; margin: 1rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-goal-sum { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.25rem 0.625rem; margin: 1.5rem 0 0; font-size: var(--novara-text-lg); font-weight: 500; }
.nv-goal-sum strong { font-size: clamp(2.5rem, 8cqw, 3.5rem); font-weight: 600; font-variant-numeric: lining-nums; letter-spacing: -0.02em; line-height: 1.1; }
.nv-goal-go { display: inline-flex; align-items: center; min-height: 3.25rem; box-sizing: border-box; margin-top: 1.5rem; padding: 0 1.5rem; border-radius: var(--novara-radius-md); background: var(--novara-color-text); color: var(--novara-color-bg); font-weight: 700; text-decoration: none; }
.nv-goal-go:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-goal-note { margin: 0.875rem 0 0; color: var(--novara-color-textMuted); font-weight: 500; }
.nv-goal-gauge { position: relative; display: grid; grid-template-columns: clamp(5.5rem, 34cqw, 11rem) minmax(0, 1fr); height: 20rem; }
.nv-goal-tank { position: relative; overflow: hidden; border: 2px solid var(--novara-color-borderStrong); border-top: 0; border-radius: 0 0 1.5rem 1.5rem; }
.nv-goal-sea { position: absolute; inset: 0; transform: translateY(calc(100% - var(--level))); animation: nv-goal-rise 2200ms cubic-bezier(0.3, 0.9, 0.3, 1) backwards; }
.nv-goal-water { position: absolute; inset: 0; background: linear-gradient(color-mix(in oklab, var(--c) 88%, #fff), var(--c) 22%, color-mix(in oklab, var(--c) 62%, #04101c)); }
.nv-goal-wave { position: absolute; bottom: calc(100% - 1px); left: 0; display: block; width: 200%; height: 0.625rem; fill: color-mix(in oklab, var(--c) 88%, #fff); animation: nv-goal-drift 7s linear infinite; }
.nv-goal-wave[data-back] { bottom: calc(100% - 1px); height: 0.9375rem; fill: color-mix(in oklab, var(--c) 46%, transparent); animation: nv-goal-drift 11s linear infinite reverse; }
.nv-goal-boat { position: absolute; bottom: calc(100% - 0.125rem); left: 50%; width: 3.5rem; height: 3.5rem; margin-left: -1.75rem; transform-origin: 50% 90%; animation: nv-goal-bob 5s ease-in-out infinite; }
.nv-goal-marks { position: relative; margin: 0; padding: 0; list-style: none; }
.nv-goal-marks li { position: absolute; right: 0; bottom: var(--at); left: 0; display: flex; align-items: center; gap: 0.5rem; padding-left: 1.25rem; font-size: 0.9375rem; font-weight: 500; line-height: 1.3; transform: translateY(50%); }
.nv-goal-marks li::before { content: ""; position: absolute; left: 0; width: 0.75rem; height: 2px; background: var(--novara-color-borderStrong); }
.nv-goal-marks li[data-target] { font-weight: 700; }
.nv-goal-marks li[data-target]::before { background: var(--novara-color-text); }
.nv-goal-marks b { font-weight: 700; font-variant-numeric: lining-nums; }
.nv-goal-marks span { color: var(--novara-color-textMuted); }
.nv-goal-marks [data-target] span { color: inherit; }
.nv-goal-marks svg { flex: none; width: 1.125rem; height: 1.125rem; fill: none; stroke: var(--novara-color-success); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.nv-goal-grid[data-wait] .nv-goal-sea { transform: translateY(105%); animation: none; }
@keyframes nv-goal-rise { from { transform: translateY(105%); } }
@keyframes nv-goal-drift { to { transform: translateX(-50%); } }
@keyframes nv-goal-bob { 0%, 100% { transform: rotate(-4deg) translateY(0); } 50% { transform: rotate(5deg) translateY(2px); } }
@container (min-width: 48rem) { .nv-goal-grid { grid-template-columns: 1fr 1fr; align-items: center; gap: clamp(2.5rem, 6cqw, 5rem); } .nv-goal-gauge { height: 25rem; } }
@media (prefers-reduced-motion: reduce) { .nv-goal * { animation: none !important; } }
@media (forced-colors: active) { .nv-goal-sea { forced-color-adjust: none; } }`;

/** Two full waves, so sliding along by half looks endless. */
const WAVE = "M0 12V6C15 0 45 0 60 6S105 12 120 6 165 0 180 6 225 12 240 6V12Z";

/** Money raised, miles walked or seats sold, as a tide coming in. The boat floats up with it. */
export function Goal({ title, text, value, target, milestones = [], format, cta, note, locale = "en-GB" }: GoalProps) {
  const root = React.useRef<HTMLDivElement>(null);
  useChartWait(root);
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 0, ...format });
  // The target sits below the rim, so there is somewhere to go once it is passed.
  const top = Math.max(target * 1.16, value * 1.2, 1);
  const height = (amount: number) => `${Math.max(0, Math.min(100, (amount / top) * 100)).toFixed(2)}%`;
  const marks = [...milestones.filter((mark) => mark.at !== target).map((mark) => ({ ...mark, last: false })), { at: target, label: milestones.find((mark) => mark.at === target)?.label ?? "", last: true }];
  return (
    <section className="nv-goal" aria-label={title}>
      <style href="nv-goal" precedence="novara">{css}</style>
      <div ref={root} className="nv-goal-grid">
        <div>
          <h2>{title}</h2>
          {text ? <p className="nv-goal-text">{text}</p> : null}
          <p className="nv-goal-sum"><strong>{number.format(value)}</strong> of {number.format(target)}</p>
          {cta ? <a className="nv-goal-go" href={cta.href}>{cta.label}</a> : null}
          {note ? <p className="nv-goal-note">{note}</p> : null}
        </div>
        <div className="nv-goal-gauge" style={{ "--level": height(value), "--c": chartColour(0) } as React.CSSProperties}>
          <div className="nv-goal-tank" role="meter" aria-label={title} aria-valuemin={0} aria-valuemax={Math.max(target, value)} aria-valuenow={value} aria-valuetext={`${number.format(value)} of ${number.format(target)}`}>
            <div className="nv-goal-sea">
              <svg className="nv-goal-wave" data-back="" viewBox="0 0 240 12" preserveAspectRatio="none" aria-hidden="true"><path d={WAVE} /></svg>
              <svg className="nv-goal-boat" viewBox="0 0 48 48" aria-hidden="true"><path d="M23.5 8v25" stroke="var(--novara-color-text)" strokeWidth="1.6" /><path d="M25 9c7 5 11 13 11.5 21.5H25z" fill="var(--novara-color-text)" /><path d="M22 14c-5 4-8 10-9 16.5h9z" fill="var(--novara-color-textMuted)" /><path d="M7 34h34l-5.5 8.5h-22z" fill="#d9513c" /></svg>
              <svg className="nv-goal-wave" viewBox="0 0 240 12" preserveAspectRatio="none" aria-hidden="true"><path d={WAVE} /></svg>
              <div className="nv-goal-water" />
            </div>
          </div>
          <ul className="nv-goal-marks">
            {marks.map((mark) => <li key={mark.at} data-target={mark.last ? "" : undefined} style={{ "--at": height(mark.at) } as React.CSSProperties}>{value >= mark.at ? <svg viewBox="0 0 24 24" role="img" aria-label="Reached"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : null}<div><b>{number.format(mark.at)}</b> <span>{mark.label}</span></div></li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
