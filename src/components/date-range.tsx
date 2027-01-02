"use client";

import * as React from "react";
import { Calendar, dayWords, shiftDay, useToday, type CalendarProps } from "./calendar";
import { PopPanel } from "./popover";

export interface DateRangeProps extends Pick<CalendarProps, "min" | "max" | "note" | "weekStart" | "locale"> {
  legend: string;
  /** What the first and the last day are called. */
  labels?: readonly [from: string, to: string];
  /** The first and last day, as YYYY-MM-DD. */
  value?: readonly [from: string, to: string] | null;
  defaultValue?: readonly [from: string, to: string];
  /** Runs with both days once there are two, and with null when they are cleared. */
  onValueChange?: (range: [from: string, to: string] | null) => void;
  /** Return false for a night that is taken. Nobody can book across it. */
  isFree?: (date: string) => boolean;
  /** Fewest nights. */
  shortest?: number;
  /** Most nights. */
  longest?: number;
  /** What is being counted, one and many. */
  unit?: readonly [one: string, many: string];
  /** Count the last day too, for days of hire rather than nights in a bed. */
  inclusive?: boolean;
  /** Words at the foot once both are chosen, such as a price. */
  summary?: (from: string, to: string, count: number) => React.ReactNode;
  /** Names used when the form is sent, for the first day and the last. */
  names?: readonly [from: string, to: string];
  className?: string;
}

const css = `
.nv-span { container-type: inline-size; width: 100%; min-width: 0; margin: 0; padding: 0; border: 0; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-span legend { margin-bottom: 0.45rem; padding: 0; font-size: var(--novara-text-sm); font-weight: 600; }
.nv-span-ends { display: grid; grid-template-columns: 1fr 1fr; border: 1px solid var(--novara-color-borderStrong); border-radius: calc(var(--novara-radius-md) + 2px); background: var(--novara-color-surface); }
.nv-span-ends button { position: relative; display: grid; gap: 0.1875rem; min-width: 0; padding: 0.6875rem 1rem; border: 0; border-radius: calc(var(--novara-radius-md) + 1px); background: none; color: inherit; font: 600 var(--novara-text-base)/1.3 var(--novara-font-body); text-align: left; cursor: pointer; }
.nv-span-ends button + button { border-left: 1px solid var(--novara-color-border); border-radius: 0 calc(var(--novara-radius-md) + 1px) calc(var(--novara-radius-md) + 1px) 0; }
.nv-span-ends small { color: var(--novara-color-textMuted); font-size: var(--novara-text-xs); font-weight: 600; }
.nv-span-ends span[data-empty] { color: var(--novara-color-textMuted); font-weight: 500; }
.nv-span-ends button[data-next] { box-shadow: inset 0 -3px 0 -0.5px var(--novara-color-accent); }
.nv-span-ends button:focus-visible { z-index: 1; outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-pop.nv-span-pop { width: min(42rem, calc(100vw - 1rem)); max-width: none; padding: 0.75rem; }
.nv-span-ask { margin: 0.125rem 0.25rem 0.5rem; font-weight: 600; }
.nv-span-foot { position: sticky; bottom: -0.75rem; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem 1rem; margin: 0.5rem -0.75rem -0.75rem; padding: 0.75rem 1rem; border-top: 1px solid var(--novara-color-border); background: inherit; }
.nv-span-foot p { min-width: 0; margin: 0; font-weight: 600; line-height: 1.4; }
.nv-span-foot p small { display: block; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 500; }
.nv-span-foot div { display: flex; gap: 0.375rem; margin-left: auto; }
.nv-span-foot button { min-height: 2.75rem; padding: 0 1rem; border: 0; border-radius: var(--novara-radius-md); background: none; color: inherit; font: 700 var(--novara-text-base)/1 var(--novara-font-body); cursor: pointer; }
.nv-span-foot button:hover { background: color-mix(in oklab, currentColor 10%, transparent); }
.nv-span-foot button[data-main] { background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-span-foot button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@container (max-width: 17rem) { .nv-span-ends button { padding-inline: 0.625rem; font-size: var(--novara-text-sm); } }`;

const between = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);

/** Arrive and leave. It counts the nights, will not run across one that is taken, and shows two months where there is room. */
export function DateRange({ legend, labels = ["Arrive", "Leave"], value, defaultValue, onValueChange, isFree = () => true, shortest = 1, longest = 365, unit = ["night", "nights"], inclusive = false, summary, names, min = "today", max, note, weekStart, locale = "en-GB", className = "" }: DateRangeProps) {
  const today = useToday();
  const [inner, setInner] = React.useState<readonly [string, string] | null>(defaultValue ?? null);
  const range = value === undefined ? inner : value;
  /** The first day, while the last is still to be chosen. */
  const [from, setFrom] = React.useState<string | null>(null);
  const [over, setOver] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  const ends = React.useRef<HTMLDivElement>(null);
  const start = React.useRef<HTMLButtonElement>(null);

  const count = (a: string, b: string) => between(a, b) + (inclusive ? 1 : 0);
  const clear = (a: string, b: string) => Array.from({ length: Math.max(0, count(a, b)) }, (_, index) => shiftDay(a, index)).every(isFree);
  const fits = (a: string, b: string) => b >= a && count(a, b) >= shortest && count(a, b) <= longest && clear(a, b);
  // A day is no use as a start if there is no room after it for the shortest stay.
  const starts = (day: string) => clear(day, shiftDay(day, shortest - (inclusive ? 1 : 0)));
  const usable = (day: string) => (from ? day === from || fits(from, day) || (starts(day) && (day < from || count(from, day) >= shortest)) : starts(day));

  const shut = () => {
    setOpen(false);
    setFrom(null);
    setOver(null);
  };
  const pick = (day: string) => {
    if (from && fits(from, day)) {
      const next: [string, string] = [from, day];
      setFrom(null);
      setInner(next);
      onValueChange?.(next);
    } else setFrom(day);
    setOver(null);
  };
  const tip = from ? (over && fits(from, over) ? over : from) : null;
  const span = from ? ([from, tip!] as const) : (range ?? undefined);
  const short = (day: string) => dayWords(day, locale, { weekday: "short", day: "numeric", month: "short" });
  const words = (total: number) => `${total} ${unit[total === 1 ? 0 : 1]}`;
  const shown = from ? [from, null] : (range ?? [null, null]);

  return (
    <fieldset className={`nv-span ${className}`}>
      <style href="nv-date-range" precedence="novara">{css}</style>
      <legend>{legend}</legend>
      <div ref={ends} className="nv-span-ends">
        {labels.map((label, index) => (
          <button
            key={label}
            ref={index ? undefined : start}
            type="button"
            aria-expanded={open}
            data-next={(open && index === (from ? 1 : range ? -1 : 0)) || undefined}
            onClick={() => {
              if (open && !(index && range && !from)) return index && from ? undefined : shut();
              setOpen(true);
              // Pressing the second one keeps the first day and asks only for the last.
              setFrom(index && range ? range[0] : null);
            }}
          >
            <small>{label}</small>
            <span data-empty={!shown[index] || undefined}>{shown[index] && today ? short(shown[index]) : "Choose a day"}</span>
          </button>
        ))}
      </div>
      {names ? names.map((name, index) => <input key={name} type="hidden" name={name} value={range?.[index] ?? ""} />) : null}
      {open ? (
        <PopPanel anchor={ends} className="nv-span-pop" role="dialog" aria-label={legend} onClose={(why) => { shut(); if (why === "escape") start.current?.focus(); }}>
          <p className="nv-span-ask" role="status">
            {from ? `${labels[1]}: choose the last day${shortest > 1 ? `. At least ${words(shortest)}` : ""}.` : range ? `${words(count(range[0], range[1]))} chosen. Press a day to start again.` : `${labels[0]}: choose the first day.`}
          </p>
          <Calendar label={legend} value={from ?? range?.[0] ?? null} span={span} onValueChange={pick} onPoint={setOver} min={min} max={max} isFree={usable} note={note} months={2} weekStart={weekStart} locale={locale} autoFocus />
          <div className="nv-span-foot">
            <p>{from && tip !== from ? words(count(from, tip!)) : !from && range ? <>{words(count(range[0], range[1]))}<small>{summary?.(range[0], range[1], count(range[0], range[1]))}</small></> : null}</p>
            <div>
              {range || from ? <button type="button" onClick={() => { setFrom(null); setInner(null); if (range) onValueChange?.(null); }}>Clear</button> : null}
              <button type="button" data-main onClick={() => { shut(); start.current?.focus(); }}>Done</button>
            </div>
          </div>
        </PopPanel>
      ) : null}
    </fieldset>
  );
}
