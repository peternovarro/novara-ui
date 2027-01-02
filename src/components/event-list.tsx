"use client";

import * as React from "react";

export interface EventEntry {
  title: string;
  /** Local time where it happens, such as 2027-06-14T19:30. A date on its own means all day. */
  start: string;
  /** When it ends. A date on its own means the whole of that day. */
  end?: string;
  /** Where it is. */
  place?: string;
  text?: string;
  /** Price, or anything else worth a few words. */
  price?: string;
  /** Where to book or read more. */
  href?: string;
  /** Words on the link. */
  linkLabel?: string;
  /** Crosses it out and takes the link away. */
  soldOut?: boolean;
}

export interface EventListProps {
  headline?: string;
  /** In any order. They are sorted by date. */
  events: readonly EventEntry[];
  /** Where the events happen, so the calendar entry is right for visitors abroad. */
  timeZone?: string;
  locale?: string;
  /** Keep events that are over, faded, instead of dropping them. */
  showPast?: boolean;
  /** Shown when nothing is coming up. */
  empty?: string;
}

const css = `
.nv-events { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-events-title { max-width: 18ch; margin: 0 0 2rem; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.5rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-events-month { position: sticky; z-index: 1; top: 0; margin: 0; padding: 0.875rem 0; background: var(--novara-color-bg); color: var(--novara-color-textMuted); font-size: var(--novara-text-base); font-weight: 600; }
.nv-events ol { margin: 0 0 2rem; padding: 0; list-style: none; }
.nv-events-item { position: relative; display: grid; grid-template-columns: 4.25rem 1fr; gap: 0 1rem; padding: 1.375rem 0; border-top: 1px solid var(--novara-color-border); }
.nv-events-item[data-past] { opacity: 0.45; }
.nv-events-day { display: grid; align-content: start; line-height: 1; }
.nv-events-day b { font: var(--novara-weight-display, 300) 3.25rem/0.95 var(--novara-font-display); font-variant-numeric: tabular-nums lining-nums; letter-spacing: -0.03em; }
.nv-events-day span { margin-top: 0.25rem; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 600; }
.nv-events-what h4 { margin: 0; font: var(--novara-weight-title, 400) 1.5rem/1.2 var(--novara-font-display); }
.nv-events-what h4[data-off] { text-decoration: line-through; text-decoration-thickness: 1px; }
.nv-events-what p { max-width: 52ch; margin: 0.375rem 0 0; color: var(--novara-color-textMuted); line-height: 1.55; }
.nv-events-what p:first-of-type { color: inherit; font-weight: 600; }
.nv-events-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1.25rem; grid-column: 2; margin-top: 0.875rem; }
.nv-events-acts strong { font-variant-numeric: tabular-nums; }
.nv-events-acts a { display: inline-flex; align-items: center; min-height: 2.75rem; color: inherit; font-size: 0.9375rem; font-weight: 600; text-underline-offset: 0.3em; }
.nv-events-book { padding: 0 1.125rem; border-radius: var(--novara-radius-md); background: var(--novara-color-accent); color: var(--novara-color-bg) !important; text-decoration: none; }
.nv-events-book:hover { background: color-mix(in oklab, var(--novara-color-accent) 82%, var(--novara-color-text)); }
.nv-events a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-events-empty { margin: 0; padding: 2rem 0; border-top: 1px solid var(--novara-color-border); color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); }
@container (min-width: 50rem) {
  .nv-events-group { display: grid; grid-template-columns: 11rem 1fr; gap: 0 2rem; }
  .nv-events-month { align-self: start; top: 5.5rem; padding-top: 1.5rem; }
  .nv-events-item { grid-template-columns: 6rem 1fr auto; gap: 0 1.5rem; }
  .nv-events-day b { font-size: 4rem; }
  .nv-events-acts { flex-direction: column; align-items: flex-end; grid-column: 3; gap: 0.25rem; margin: 0; }
}`;

const whole = (text: string) => !text.includes("T");
/** The wall clock time as if it were UTC, so a server and a visitor in another country write the same date. */
const wall = (text: string) => new Date(whole(text) ? `${text}T00:00:00Z` : `${text.slice(0, 16)}:00Z`);

/** The real moment a wall clock in that zone shows that time. */
function moment(text: string, timeZone: string) {
  const guess = wall(text).getTime();
  const shown = (time: number) => {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(time);
    const part = (type: string) => Number(parts.find((entry) => entry.type === type)!.value);
    return Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute"));
  };
  const first = guess - (shown(guess) - guess);
  // Once more, for the days when the clocks change.
  return new Date(first - (shown(first) - guess));
}

/** When it is over. Without an end, a timed event is given two hours and a whole day lasts until midnight. */
function finish({ start, end }: EventEntry, timeZone: string) {
  if (end) return whole(end) ? moment(next(end), timeZone) : moment(end, timeZone);
  return whole(start) ? moment(next(start), timeZone) : new Date(moment(start, timeZone).getTime() + 7200000);
}
const next = (day: string) => `${new Date(wall(day).getTime() + 86400000).toISOString().slice(0, 10)}T00:00`;

function calendar(event: EventEntry, timeZone: string) {
  const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const day = (text: string) => text.slice(0, 10).replaceAll("-", "");
  const clean = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
  const times = whole(event.start)
    ? [`DTSTART;VALUE=DATE:${day(event.start)}`, `DTEND;VALUE=DATE:${day(next(event.end ?? event.start))}`]
    : [`DTSTART:${stamp(moment(event.start, timeZone))}`, `DTEND:${stamp(finish(event, timeZone))}`];
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Novara UI//Event list//EN", "BEGIN:VEVENT", `UID:${day(event.start)}-${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}@novara-ui`, `DTSTAMP:${stamp(moment(event.start, timeZone))}`,
    ...times, `SUMMARY:${clean(event.title)}`, ...(event.place ? [`LOCATION:${clean(event.place)}`] : []), ...(event.text ? [`DESCRIPTION:${clean(event.text)}`] : []), "END:VEVENT", "END:VCALENDAR",
  ];
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`;
}

/** What is on, by month. Anything that is over drops off by itself, and the rest can go straight into a calendar. */
export function EventList({ headline, events, timeZone = "Europe/London", locale = "en-GB", showPast = false, empty = "Nothing in the diary just now." }: EventListProps) {
  // Set after mount: a page built last week does not know what is over.
  const [now, setNow] = React.useState<number | null>(null);
  React.useEffect(() => setNow(Date.now()), []);
  const say = (text: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(wall(text));

  const listed = [...events]
    .sort((one, two) => wall(one.start).getTime() - wall(two.start).getTime())
    .map((event) => ({ ...event, past: now !== null && finish(event, timeZone).getTime() < now }))
    .filter((event) => showPast || !event.past);
  const months = [...new Set(listed.map((event) => event.start.slice(0, 7)))];
  const time = (event: EventEntry) => {
    const clock = { hour: "numeric", minute: "2-digit" } as const;
    const last = event.end && event.end.slice(0, 10) !== event.start.slice(0, 10) ? `${whole(event.start) ? "Until" : "until"} ${say(event.end, { weekday: "short", day: "numeric", month: "short" })}` : "";
    if (whole(event.start)) return last || "All day";
    return [say(event.start, clock), last || (event.end ? `to ${say(event.end, clock)}` : "")].filter(Boolean).join(" ");
  };

  return (
    <section className="nv-events" aria-label={headline ?? "Events"}>
      <style href="nv-event-list" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-events-title">{headline}</h2> : null}
      {months.map((month) => (
        <div key={month} className="nv-events-group">
          <h3 className="nv-events-month">{say(`${month}-01`, { month: "long", year: "numeric" })}</h3>
          <ol>
            {listed.filter((event) => event.start.startsWith(month)).map((event) => (
              <li key={event.start + event.title} className="nv-events-item" data-past={event.past || undefined}>
                <time className="nv-events-day" dateTime={event.start}><b>{say(event.start, { day: "numeric" })}</b><span>{say(event.start, { weekday: "long" })}</span></time>
                <div className="nv-events-what">
                  <h4 data-off={event.soldOut || undefined}>{event.title}</h4>
                  <p>{[time(event), event.place].filter(Boolean).join(", ")}</p>
                  {event.text ? <p>{event.text}</p> : null}
                </div>
                <div className="nv-events-acts">
                  {event.soldOut || event.price ? <strong>{event.soldOut ? "Sold out" : event.price}</strong> : null}
                  {event.href && !event.soldOut && !event.past ? <a className="nv-events-book" href={event.href} aria-label={`${event.linkLabel ?? "Book"}: ${event.title}`}>{event.linkLabel ?? "Book"}</a> : null}
                  {event.past ? null : <a href={calendar(event, timeZone)} download={`${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`} aria-label={`Add ${event.title} to your calendar`}>Add to calendar</a>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
      {listed.length ? null : <p className="nv-events-empty">{empty}</p>}
    </section>
  );
}
