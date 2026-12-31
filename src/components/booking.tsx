"use client";

import * as React from "react";
import { Button } from "./button";

export interface BookingProps {
  /** Start times offered each day, in 24-hour time. */
  times: readonly string[];
  /** How many days ahead can be booked, counting today. */
  days?: number;
  /** Weekdays you do not open, where 0 is Sunday. */
  closed?: readonly number[];
  /** Return false for anything already taken. date is YYYY-MM-DD. */
  isFree?: (date: string, time: string) => boolean;
  /** Runs on confirm. Return a promise and the button waits for it. */
  onBook?: (choice: { date: string; time: string }) => void | Promise<void>;
  /** Posts { date, time } as JSON to this address when onBook is not given. One of the two is needed. */
  action?: string;
  /** Pass an empty string when a heading already stands beside it. */
  headline?: string;
  submitLabel?: string;
  locale?: string;
}

const css = `
.nv-booking { container-type: inline-size; box-sizing: border-box; width: 100%; max-width: 38rem; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-booking-title { margin: 0 0 1rem; font: var(--novara-weight-title, 400) 1.75rem/1.2 var(--novara-font-display); }
.nv-booking-month { margin: 0 0 0.5rem; font-size: var(--novara-text-sm); font-weight: 700; }
.nv-booking-days { display: flex; gap: 0.375rem; min-height: 5rem; margin: 0; padding: 0.25rem; margin-inline: -0.25rem; overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x proximity; scrollbar-width: none; }
.nv-booking-days::-webkit-scrollbar { display: none; }
.nv-booking-day { flex: none; display: grid; align-content: center; justify-items: center; gap: 0.125rem; width: 3.5rem; height: 4.5rem; scroll-snap-align: start; border: 1px solid var(--novara-color-border); border-radius: calc(var(--novara-radius-md) + 2px); background: var(--novara-color-surface); color: inherit; font: 600 var(--novara-text-xs)/1.2 var(--novara-font-body); cursor: pointer; transition: background-color 180ms, color 180ms, border-color 180ms; }
.nv-booking-day b { font: var(--novara-weight-title, 400) 1.5rem/1.1 var(--novara-font-display); }
.nv-booking :is(.nv-booking-day, .nv-booking-time):hover { border-color: var(--novara-color-text); }
.nv-booking :is(.nv-booking-day, .nv-booking-time)[aria-pressed="true"] { border-color: transparent; background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-booking :is(.nv-booking-day, .nv-booking-time):disabled { opacity: 0.34; pointer-events: none; }
.nv-booking :is(.nv-booking-day, .nv-booking-time):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-booking-part { margin: 1.125rem 0 0.5rem; font-size: var(--novara-text-sm); font-weight: 700; }
.nv-booking-times { display: grid; grid-template-columns: repeat(auto-fill, minmax(4.75rem, 1fr)); gap: 0.375rem; }
.nv-booking-time { min-height: 2.75rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: none; color: inherit; font: 600 var(--novara-text-base)/1 var(--novara-font-body); font-variant-numeric: tabular-nums; cursor: pointer; transition: background-color 180ms, color 180ms, border-color 180ms; }
.nv-booking-time:disabled { text-decoration: line-through; }
.nv-booking-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem 1.5rem; min-height: 3rem; margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px solid var(--novara-color-border); }
.nv-booking-foot p { margin: 0; font-weight: 600; line-height: 1.4; }
.nv-booking-error { color: var(--novara-color-danger); }`;

const key = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** Pick a day, pick a time, confirm. Days scroll sideways, times are grouped by part of the day, and past times are ruled out. */
export function Booking({ times, days = 14, closed = [], isFree, onBook, action, headline = "Pick a time", submitLabel = "Book it", locale = "en-GB" }: BookingProps) {
  // Dates come after mount, because today for the server may not be today for the visitor.
  const [now, setNow] = React.useState<Date | null>(null);
  const [date, setDate] = React.useState<string | null>(null);
  const [time, setTime] = React.useState<string | null>(null);
  const [state, setState] = React.useState<"choosing" | "sending" | "booked" | "failed" | "unconnected">("choosing");
  React.useEffect(() => setNow(new Date()), []);

  const list = now ? Array.from({ length: days }, (_, index) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + index)) : [];
  const clock = now ? `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}` : "";
  const free = (day: string, at: string) => !(now && day === key(now) && at <= clock) && (isFree?.(day, at) ?? true);
  const usable = (day: Date) => !closed.includes(day.getDay()) && times.some((at) => free(key(day), at));
  const chosen = list.find((day) => key(day) === date) ?? list.find(usable);
  const day = chosen ? key(chosen) : null;
  const parts = [["Morning", "00:00", "12:00"], ["Afternoon", "12:00", "17:00"], ["Evening", "17:00", "24:00"]] as const;
  const long = chosen?.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });

  const book = async () => {
    if (!day || !time) return;
    // Never say it is booked when there is nowhere for the booking to go.
    if (!onBook && !action) return setState("unconnected");
    setState("sending");
    try {
      if (onBook) await onBook({ date: day, time });
      else {
        const reply = await fetch(action!, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ date: day, time }) });
        if (!reply.ok) throw new Error(String(reply.status));
      }
      setState("booked");
    } catch {
      setState("failed");
    }
  };

  return (
    <section className="nv-booking" aria-label={headline || submitLabel}>
      <style href="nv-booking" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-booking-title">{headline}</h2> : null}
      <p className="nv-booking-month" aria-hidden="true">{chosen?.toLocaleDateString(locale, { month: "long", year: "numeric" }) ?? "\u00a0"}</p>
      <div className="nv-booking-days" role="group" aria-label="Day">
        {list.map((entry) => (
          <button key={key(entry)} type="button" className="nv-booking-day" disabled={!usable(entry)} aria-pressed={key(entry) === day} aria-label={entry.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })} onClick={() => { setDate(key(entry)); setTime(null); setState("choosing"); }}>
            {entry.toLocaleDateString(locale, { weekday: "short" })}<b>{entry.getDate()}</b>
          </button>
        ))}
      </div>
      {parts.map(([name, from, to]) => {
        const slots = times.filter((at) => at >= from && at < to);
        return slots.length ? (
          <div key={name} role="group" aria-label={name}>
            <p className="nv-booking-part">{name}</p>
            <div className="nv-booking-times">
              {slots.map((at) => <button key={at} type="button" className="nv-booking-time" disabled={!day || !free(day, at)} aria-pressed={at === time} onClick={() => { setTime(at); setState("choosing"); }}>{at}</button>)}
            </div>
          </div>
        ) : null;
      })}
      <div className="nv-booking-foot">
        <p role="status">
          {state === "booked" ? `Booked for ${long} at ${time}.` : state === "failed" ? <span className="nv-booking-error">That did not go through. Try again.</span> : state === "unconnected" ? <span className="nv-booking-error">Booking is not connected yet, so nothing was reserved.</span> : time ? `${long} at ${time}` : "Choose a time to carry on."}
        </p>
        {state === "booked" ? null : <Button loading={state === "sending"} disabled={!time} onClick={book}>{submitLabel}</Button>}
      </div>
    </section>
  );
}
