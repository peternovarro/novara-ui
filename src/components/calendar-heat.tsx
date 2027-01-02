"use client";

import * as React from "react";
import { Chart, chartColour } from "./chart";

export interface CalendarHeatProps {
  title: string;
  text?: string;
  /** Days with something to show. Any that are missing count as nothing. */
  days: readonly { date: string; value: number }[];
  /** Last day shown, such as 2027-06-30. Without it, the last day you gave. */
  until?: string;
  /** How many weeks back it goes. */
  weeks?: number;
  /** What is being counted, as one and as many, such as ["booking", "bookings"]. */
  unit?: readonly [string, string];
  locale?: string;
}

const css = `
.nv-heat { --cell: 0.9375rem; overflow-x: auto; margin: 0 calc(var(--nv-heat-edge, 0px) * -1); padding: 0.25rem 0 0.5rem; direction: rtl; scrollbar-width: thin; }
.nv-heat-in { display: grid; grid-template-columns: auto auto; justify-content: start; gap: 0.375rem 0.625rem; width: max-content; padding: 0 3px; direction: ltr; font-size: 0.8125rem; font-weight: 500; line-height: 1; color: var(--novara-color-textMuted); }
.nv-heat-months { grid-column: 2; position: relative; height: 1rem; }
.nv-heat-months span { position: absolute; left: calc(var(--w) * (var(--cell) + 3px)); white-space: nowrap; }
.nv-heat-names { display: grid; grid-template-rows: repeat(7, var(--cell)); gap: 3px; align-items: center; }
.nv-heat-days { display: grid; grid-auto-flow: column; grid-template-rows: repeat(7, var(--cell)); grid-auto-columns: var(--cell); gap: 3px; border-radius: 3px; outline: 0; }
.nv-heat i { display: block; border-radius: 3px; background: color-mix(in oklab, var(--c) var(--p), var(--novara-color-surface)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--novara-color-text) 9%, transparent); }
.nv-heat-days i[data-on] { box-shadow: 0 0 0 2px var(--novara-color-text); }
.nv-heat-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 1.5rem; min-height: 1.5rem; margin-top: 0.75rem; }
.nv-heat-foot p { margin: 0; font-weight: 600; }
.nv-heat-foot span { color: var(--novara-color-textMuted); font-weight: 500; }
.nv-heat-key { display: flex; align-items: center; gap: 3px; color: var(--novara-color-textMuted); font-size: 0.875rem; font-weight: 500; }
.nv-heat-key i { width: 0.9375rem; height: 0.9375rem; border-radius: 3px; background: color-mix(in oklab, var(--c) var(--p), var(--novara-color-surface)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--novara-color-text) 9%, transparent); }
.nv-heat-key :first-child { margin-right: 0.375rem; }
.nv-heat-key :last-child { margin-left: 0.375rem; }
@container (min-width: 40rem) { .nv-heat { --cell: max(0.625rem, min(0.9375rem, calc((100cqw - 3rem) / var(--weeks) - 3px))); } }
@media (forced-colors: active) { .nv-heat i, .nv-heat-key i { forced-color-adjust: none; } }`;

const DAY = 86400000;
const read = (date: string) => Date.parse(`${date.slice(0, 10)}T00:00:00Z`);
const write = (time: number) => new Date(time).toISOString().slice(0, 10);
/** Nothing, then four strengths. One colour only, so darker or brighter always means more. */
const STRENGTH = ["0%", "28%", "50%", "74%", "100%"];

/** A year of days at a glance, so busy weeks and quiet ones show themselves. */
export function CalendarHeat({ title, text, days, until, weeks = 53, unit = ["thing", "things"], locale = "en-GB" }: CalendarHeatProps) {
  const [at, setAt] = React.useState<number | null>(null);
  const known = new Map(days.map((day) => [day.date.slice(0, 10), day.value]));
  const last = read(until ?? [...known.keys()].sort().at(-1) ?? "2027-01-01");
  // Weeks start on a Monday.
  const first = last - ((new Date(last).getUTCDay() + 6) % 7) * DAY - (weeks - 1) * 7 * DAY;
  const all = Array.from({ length: Math.round((last - first) / DAY) + 1 }, (_, index) => {
    const date = write(first + index * DAY);
    return { date, value: known.get(date) ?? 0 };
  });
  const top = Math.max(...all.map((day) => day.value), 1);
  const strength = (value: number) => STRENGTH[value <= 0 ? 0 : Math.max(1, Math.ceil((value / top) * 4))];
  const show = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(read(date));
  const count = (value: number) => `${value.toLocaleString(locale)} ${value === 1 ? unit[0] : unit[1]}`;
  const long = (date: string) => show(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const months = Array.from({ length: weeks }, (_, week) => all[week * 7]!).map((day, week) => ({ week, name: show(day.date, { month: "short" }) })).filter((month, index, list) => !index || month.name !== list[index - 1]!.name).filter((month, index, list) => (list[index + 1]?.week ?? weeks) - month.week > 2);
  const now = at === null ? null : all[at]!;
  const key = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") return setAt(null);
    const from = at ?? all.length - 1;
    const next = { ArrowUp: from - 1, ArrowDown: from + 1, ArrowLeft: from - 7, ArrowRight: from + 7, Home: 0, End: all.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const to = at === null ? from : next < 0 || next >= all.length ? from : next;
    setAt(to);
    (event.currentTarget.children[to] as HTMLElement).scrollIntoView?.({ block: "nearest", inline: "nearest" });
  };
  const point = (event: React.PointerEvent) => {
    const index = [...event.currentTarget.children].indexOf(event.target as Element);
    if (index >= 0) setAt(index);
  };
  return (
    <Chart title={title} text={text} table={{ head: ["", unit[1].slice(0, 1).toUpperCase() + unit[1].slice(1)], rows: all.filter((day) => day.value > 0).reverse().map((day) => [show(day.date, { day: "numeric", month: "short", year: "numeric" }), day.value.toLocaleString(locale)]) }}>
      <style href="nv-calendar-heat" precedence="novara">{css}</style>
      <div className="nv-heat" style={{ "--weeks": weeks, "--c": chartColour(0) } as React.CSSProperties}>
        <div className="nv-heat-in">
          <div className="nv-heat-months" aria-hidden="true">{months.map((month) => <span key={month.week} style={{ "--w": month.week } as React.CSSProperties}>{month.name}</span>)}</div>
          <div className="nv-heat-names" aria-hidden="true">{all.slice(0, 7).map((day, index) => <span key={day.date}>{index % 2 ? "" : show(day.date, { weekday: "short" })}</span>)}</div>
          <div
            className="nv-heat-days"
            role="slider"
            tabIndex={0}
            aria-label={`${title}. Up and down for days, left and right for weeks`}
            aria-valuemin={1}
            aria-valuemax={all.length}
            aria-valuenow={(at ?? all.length - 1) + 1}
            aria-valuetext={`${long((now ?? all.at(-1)!).date)}. ${count((now ?? all.at(-1)!).value)}`}
            onPointerMove={point}
            onPointerDown={point}
            onPointerLeave={(event) => event.pointerType === "mouse" && setAt(null)}
            onBlur={() => setAt(null)}
            onKeyDown={key}
            onKeyUp={(event) => event.key === "Tab" && setAt(at ?? all.length - 1)}
          >
            {all.map((day, index) => <i key={day.date} data-on={index === at ? "" : undefined} style={{ "--p": strength(day.value) } as React.CSSProperties} />)}
          </div>
        </div>
      </div>
      <div className="nv-heat-foot" style={{ "--c": chartColour(0) } as React.CSSProperties}>
        <p aria-hidden="true">{now ? <>{count(now.value)} <span>{long(now.date)}</span></> : <>{count(all.reduce((sum, day) => sum + day.value, 0))} <span>in {weeks} weeks</span></>}</p>
        <div className="nv-heat-key" aria-hidden="true"><span>Fewer</span>{STRENGTH.map((part) => <i key={part} style={{ "--p": part } as React.CSSProperties} />)}<span>More</span></div>
      </div>
    </Chart>
  );
}
