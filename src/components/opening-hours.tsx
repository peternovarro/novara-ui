"use client";

import * as React from "react";

export interface OpeningHoursProps {
  /** Seven days from Monday. Each is a list of [opens, closes] pairs in 24-hour time. An empty list means closed. */
  week: readonly (readonly (readonly [opens: string, closes: string])[])[];
  /** Where the business is, so visitors elsewhere still see the right answer. */
  timeZone?: string;
  /** Pass an empty string when a heading already stands beside it. */
  headline?: string;
  /** Holiday hours, or how to get in touch out of hours. */
  note?: string;
}

const css = `
.nv-hours { container-type: inline-size; width: 100%; max-width: 34rem; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-hours-title { margin: 0 0 0.5rem; font: var(--novara-weight-title, 400) 1.75rem/1.2 var(--novara-font-display); }
.nv-hours-now { display: flex; align-items: center; gap: 0.625rem; min-height: 1.6em; margin: 0 0 1rem; font-weight: 700; }
.nv-hours-now::before { content: ""; flex: none; width: 0.625rem; height: 0.625rem; border-radius: 50%; background: var(--novara-color-danger); }
.nv-hours-now[data-open]::before { background: var(--novara-color-success); }
.nv-hours-now:empty::before { opacity: 0; }
.nv-hours-list { margin: 0; padding: 0; list-style: none; }
.nv-hours-day { display: grid; grid-template-columns: 6.5rem 1fr; gap: 0 1rem; align-items: center; padding: 0.625rem 0.75rem; border-top: 1px solid var(--novara-color-border); font-variant-numeric: tabular-nums; }
.nv-hours-day[data-today] { border-color: transparent; border-radius: var(--novara-radius-md); background: var(--novara-color-surface); font-weight: 700; }
.nv-hours-day[data-today] + .nv-hours-day { border-color: transparent; }
.nv-hours-times { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.125rem 1rem; text-align: right; white-space: nowrap; }
.nv-hours-shut { color: var(--novara-color-textMuted); }
.nv-hours-bar { position: relative; grid-column: 1 / -1; height: 0.375rem; margin-top: 0.5rem; border-radius: 1rem; background: var(--novara-color-border); }
.nv-hours-bar i { position: absolute; top: 0; bottom: 0; border-radius: inherit; background: var(--novara-color-accent); }
.nv-hours-bar b { position: absolute; top: -0.25rem; width: 0.1875rem; height: 0.875rem; margin-left: -0.09rem; border-radius: 1rem; background: var(--novara-color-text); }
.nv-hours-note { margin: 1rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); line-height: 1.5; }`;

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

function read(timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value ?? "";
  return { day: DAYS.indexOf(part("weekday")), minute: Number(part("hour")) * 60 + Number(part("minute")) };
}

function status(week: OpeningHoursProps["week"], now: { day: number; minute: number }) {
  const span = (week[now.day] ?? []).find(([opens, closes]) => now.minute >= minutes(opens) && now.minute < minutes(closes));
  if (span) {
    const left = minutes(span[1]) - now.minute;
    return { open: true, text: left <= 45 ? `Open, closing in ${left} ${left === 1 ? "minute" : "minutes"}` : `Open until ${span[1]}` };
  }
  for (let ahead = 0; ahead < 8; ahead++) {
    const day = (now.day + ahead) % 7;
    const next = (week[day] ?? []).find(([opens]) => ahead > 0 || minutes(opens) > now.minute);
    if (next) return { open: false, text: `Closed. Opens ${ahead === 0 ? "today" : ahead === 1 ? "tomorrow" : DAYS[day]} at ${next[0]}` };
  }
  return { open: false, text: "Closed" };
}

/** Says whether you are open right now, in your own time zone, and marks today on the list. */
export function OpeningHours({ week, timeZone = "Europe/London", headline = "Opening hours", note }: OpeningHoursProps) {
  // Set after mount: the server does not know what time the visitor will read this.
  const [now, setNow] = React.useState<{ day: number; minute: number } | null>(null);
  React.useEffect(() => {
    const tick = () => setNow(read(timeZone));
    tick();
    const timer = window.setInterval(tick, 20000);
    return () => window.clearInterval(timer);
  }, [timeZone]);
  const state = now ? status(week, now) : null;
  return (
    <section className="nv-hours" aria-label={headline || "Opening hours"}>
      <style href="nv-opening-hours" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-hours-title">{headline}</h2> : null}
      <p className="nv-hours-now" data-open={state?.open || undefined}>{state?.text}</p>
      <ul className="nv-hours-list">
        {DAYS.map((day, index) => {
          const spans = week[index] ?? [];
          const today = now?.day === index;
          return (
            <li key={day} className="nv-hours-day" data-today={today || undefined}>
              <span>{day}</span>
              <span className={`nv-hours-times ${spans.length ? "" : "nv-hours-shut"}`}>{spans.length ? spans.map(([opens, closes]) => <span key={opens}>{opens} to {closes}</span>) : "Closed"}</span>
              {today && spans.length ? (
                <span className="nv-hours-bar" aria-hidden="true">
                  {spans.map(([opens, closes]) => <i key={opens} style={{ left: `${minutes(opens) / 14.4}%`, right: `${100 - minutes(closes) / 14.4}%` }} />)}
                  <b style={{ left: `${now.minute / 14.4}%` }} />
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
      {note ? <p className="nv-hours-note">{note}</p> : null}
    </section>
  );
}
