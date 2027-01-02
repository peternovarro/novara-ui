"use client";

import * as React from "react";
import { dayWords, shiftDay, shiftMonth, useToday } from "./calendar";
import type { EventEntry } from "./event-list";

export interface MonthEventsProps {
  headline?: string;
  /** The same list EventList takes, in any order. */
  events: readonly EventEntry[];
  /** The month to open on, as 2027-05. Left out, it is the month of whatever comes next. */
  month?: string;
  /** The first day of the week: 0 is Sunday and 1 is Monday. */
  weekStart?: 0 | 1;
  /** Said for a month with nothing in it. */
  empty?: string;
  locale?: string;
}

const css = `
.nv-month { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-month-title { max-width: 18ch; margin: 0 0 clamp(1.5rem, 4cqw, 2.5rem); font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-month-grid { display: grid; gap: 2rem clamp(2rem, 5cqw, 4rem); }
.nv-month-bar { display: flex; align-items: center; gap: 0.25rem; margin-bottom: 0.75rem; }
.nv-month-bar h3 { flex: 1; margin: 0; font: var(--novara-weight-title, 400) 1.5rem/1.2 var(--novara-font-display); }
.nv-month-bar button { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; }
.nv-month-bar button:hover:not([aria-disabled]) { background: color-mix(in oklab, currentColor 10%, transparent); }
.nv-month-bar button[aria-disabled] { opacity: 0.3; cursor: default; }
.nv-month table { width: 100%; border-collapse: collapse; table-layout: fixed; }
.nv-month th { padding: 0.375rem 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 600; text-align: left; text-indent: 0.5rem; }
.nv-month td { height: 3.75rem; padding: 0; border: 1px solid var(--novara-color-border); vertical-align: top; }
.nv-month td[data-off] { border-color: transparent; }
.nv-month-day { position: relative; display: flex; align-items: flex-start; box-sizing: border-box; width: 100%; height: 100%; min-height: 3.75rem; padding: 0.375rem 0 0 0.5rem; border: 0; background: none; color: var(--novara-color-textMuted); font: 500 1rem/1.3 var(--novara-font-body); font-variant-numeric: tabular-nums; text-align: left; }
button.nv-month-day { color: inherit; font-weight: 700; cursor: pointer; transition: background-color 180ms; }
button.nv-month-day:hover { background: color-mix(in oklab, var(--novara-color-accent) 12%, transparent); }
button.nv-month-day[aria-pressed="true"] { background: color-mix(in oklab, var(--novara-color-accent) 26%, transparent); }
.nv-month-day[data-today] > span { text-decoration: underline; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 3px; text-underline-offset: 0.2em; }
/* One bar for each thing on, which runs across the days it lasts. */
.nv-month-day i { position: absolute; bottom: calc(0.375rem + var(--lane) * 0.5rem); left: -1px; right: -1px; height: 0.3125rem; background: var(--novara-color-accent); transition: opacity 200ms; }
.nv-month-day i[data-first] { left: 0.5rem; border-radius: 3px 0 0 3px; }
.nv-month-day i[data-last] { right: 0.5rem; border-radius: 0 3px 3px 0; }
.nv-month-day i[data-first][data-last] { border-radius: 3px; }
.nv-month-day i[data-dim] { opacity: 0.25; }
.nv-month-list { min-width: 0; }
.nv-month-list header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 1rem; min-height: 2.75rem; margin-bottom: 0.75rem; }
.nv-month-list h4 { margin: 0; font-size: 1.0625rem; font-weight: 700; line-height: 1.4; }
.nv-month-list header button { min-height: 2.75rem; padding: 0; border: 0; background: none; color: inherit; font: 600 1rem/1 var(--novara-font-body); text-decoration: underline; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.3em; cursor: pointer; }
.nv-month-list ul { margin: 0; padding: 0; list-style: none; }
.nv-month-list li { display: grid; grid-template-columns: 1fr auto; gap: 0.25rem 1rem; align-items: center; padding: 1rem 0; border-top: 1px solid var(--novara-color-border); }
.nv-month-list strong { font: var(--novara-weight-title, 400) 1.375rem/1.25 var(--novara-font-display); text-wrap: balance; }
.nv-month-list strong[data-off] { text-decoration: line-through; text-decoration-thickness: 1px; }
.nv-month-list p { grid-column: 1; margin: 0; color: var(--novara-color-textMuted); font-weight: 500; line-height: 1.5; }
.nv-month-list li > :is(a, em) { grid-row: 1 / span 2; grid-column: 2; display: inline-flex; align-items: center; min-height: 2.75rem; color: inherit; font-style: normal; font-weight: 700; }
.nv-month-list a { text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.3em; }
.nv-month-empty { margin: 0; padding: 1rem 0; border-top: 1px solid var(--novara-color-border); color: var(--novara-color-textMuted); line-height: 1.55; }
.nv-month :is(a, button):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -2px; }
.nv-month-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@container (min-width: 46rem) {
  .nv-month-grid { grid-template-columns: 7fr 5fr; }
  .nv-month td, .nv-month-day { height: 5.25rem; }
  .nv-month-day { min-height: 5.25rem; }
}
@media (prefers-reduced-motion: reduce) { .nv-month * { transition: none !important; } }`;

const LANES = 3;

/** What is on, as a month to look at. Bars run across the days things last, and pressing a day shows only that one. */
export function MonthEvents({ headline, events, month: asked, weekStart = 1, empty = "Nothing on this month.", locale = "en-GB" }: MonthEventsProps) {
  const today = useToday();
  const [moved, setMoved] = React.useState<string | null>(null);
  const [day, setDay] = React.useState<string | null>(null);
  const [over, setOver] = React.useState<number | null>(null);

  const listed = React.useMemo(() => [...events]
    .map((event) => ({ ...event, from: event.start.slice(0, 10), to: (event.end ?? event.start).slice(0, 10) }))
    // Something that ends in the small hours belongs to the night before.
    .map((event) => (event.to > event.from && event.end!.includes("T") && event.end!.slice(11, 13) < "06" ? { ...event, to: shiftDay(event.to, -1) } : event))
    .sort((one, two) => one.start.localeCompare(two.start)), [events]);
  const coming = today ? listed.find((event) => event.to >= today) : undefined;
  const month = moved ?? asked ?? (coming ?? listed.at(-1))?.from.slice(0, 7) ?? today?.slice(0, 7) ?? "2027-01";
  const first = `${month}-01`;
  const last = shiftDay(shiftMonth(first, 1), -1);
  const here = listed.map((event, index) => ({ ...event, index })).filter((event) => event.from <= last && event.to >= first);

  // Two things on the same day never share a line.
  const lanes = new Map<number, number>();
  for (const event of here) {
    const busy = here.filter((other) => lanes.has(other.index) && other.from <= event.to && other.to >= event.from).map((other) => lanes.get(other.index));
    let lane = 0;
    while (busy.includes(lane)) lane++;
    lanes.set(event.index, lane);
  }
  const lead = (new Date(`${first}T00:00:00Z`).getUTCDay() - weekStart + 7) % 7;
  const weeks: string[][] = [];
  for (let at = shiftDay(first, -lead); at <= last; at = shiftDay(at, 7)) weeks.push(Array.from({ length: 7 }, (_, index) => shiftDay(at, index)));

  const say = (text: string, options: Intl.DateTimeFormatOptions) => dayWords(text, locale, options);
  const clock = (text: string) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", hour: "numeric", minute: "2-digit" }).format(new Date(`${text.slice(0, 16)}:00Z`));
  const shown = day ? here.filter((event) => event.from <= day && event.to >= day) : here;
  const when = (event: (typeof here)[number]) => {
    const short = { weekday: "short", day: "numeric", month: "short" } as const;
    const days = event.to > event.from ? `${say(event.from, short)} to ${say(event.to, short)}` : day ? "" : say(event.from, short);
    return [days, event.start.includes("T") ? clock(event.start) : event.to > event.from ? "" : "all day", event.place ?? ""].filter(Boolean).join(", ");
  };
  const move = (by: number) => {
    setMoved(shiftMonth(first, by).slice(0, 7));
    setDay(null);
  };
  const ends = { back: !listed.some((event) => event.from < first), on: !listed.some((event) => event.to > last) };
  const title = say(first, { month: "long", year: "numeric" });
  return (
    <section className="nv-month" aria-label={headline ?? "What is on"}>
      <style href="nv-month-events" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-month-title">{headline}</h2> : null}
      <div className="nv-month-grid">
        <div>
          <div className="nv-month-bar">
            <h3 aria-live="polite">{title}</h3>
            {([[-1, "Earlier month", "M8 1L2 7l6 6", ends.back], [1, "Later month", "M2 1l6 6-6 6", ends.on]] as const).map(([by, label, path, end]) => <button key={by} type="button" aria-label={label} aria-disabled={end || undefined} onClick={() => end || move(by)}><svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d={path} /></svg></button>)}
          </div>
          <table aria-label={title}>
            <thead><tr>{weeks[0]!.map((name) => <th key={name} scope="col" abbr={say(name, { weekday: "long" })}>{say(name, { weekday: "short" })}</th>)}</tr></thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={week[0]}>
                  {week.map((date) => {
                    if (date < first || date > last) return <td key={date} data-off="" />;
                    const on = here.filter((event) => event.from <= date && event.to >= date);
                    const inside = (
                      <>
                        <span>{Number(date.slice(8))}</span>
                        {on.filter((event) => lanes.get(event.index)! < LANES).map((event) => <i key={event.index} data-first={event.from === date || undefined} data-last={event.to === date || undefined} data-dim={(over !== null && over !== event.index) || undefined} style={{ "--lane": lanes.get(event.index) } as React.CSSProperties} />)}
                      </>
                    );
                    return (
                      <td key={date}>
                        {on.length
                          ? <button type="button" className="nv-month-day" data-today={date === today || undefined} aria-pressed={date === day} aria-label={`${say(date, { weekday: "long", day: "numeric", month: "long" })}: ${on.map((event) => event.title).join(", ")}`} onClick={() => setDay(date === day ? null : date)}>{inside}</button>
                          : <div className="nv-month-day" data-today={date === today || undefined}>{inside}</div>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="nv-month-list">
          <header>
            <h4>{day ? say(day, { weekday: "long", day: "numeric", month: "long" }) : here.length === 1 ? "One thing on" : here.length ? `${here.length} things on` : title}</h4>
            {day ? <button type="button" onClick={() => setDay(null)}>All of {say(first, { month: "long" })}</button> : null}
          </header>
          {shown.length ? (
            <ul>
              {shown.map((event) => (
                <li key={event.index} onPointerEnter={() => setOver(event.index)} onPointerLeave={() => setOver(null)}>
                  <strong data-off={event.soldOut || undefined}>{event.title}</strong>
                  <p>{when(event)}</p>
                  {event.soldOut ? <em>Sold out</em> : event.href ? <a href={event.href} aria-label={`${event.linkLabel ?? "Book"}: ${event.title}`}>{event.linkLabel ?? (event.price ? `Book, ${event.price}` : "Book")}</a> : event.price ? <em>{event.price}</em> : null}
                </li>
              ))}
            </ul>
          ) : <p className="nv-month-empty">{empty}</p>}
          <span className="nv-month-say" role="status">{day ? `${shown.length} on ${say(day, { day: "numeric", month: "long" })}` : ""}</span>
        </div>
      </div>
    </section>
  );
}
