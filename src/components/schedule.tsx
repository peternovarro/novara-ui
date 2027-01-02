"use client";

import * as React from "react";

export interface ScheduleSession {
  title: string;
  /** Local time where it happens, such as 2027-06-14T19:30. */
  start: string;
  /** When it finishes, written the same way. */
  end: string;
  /** Which room or stage. */
  place?: string;
  /** Who is speaking or playing. */
  who?: string;
  text?: string;
}

export interface ScheduleProps {
  headline?: string;
  /** In any order. They are sorted into days and times. */
  sessions: readonly ScheduleSession[];
  /** Where it happens, so what is on now is right for everyone. */
  timeZone?: string;
  /** Lets people pick what they want to see, and remembers it on their device under this name. */
  saveAs?: string;
  locale?: string;
}

const css = `
.nv-sched { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-sched h2 { max-width: 18ch; margin: 0 0 1.75rem; font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-sched-days { display: flex; gap: 0.5rem; margin: 0 -0.25rem; padding: 0.25rem; overflow-x: auto; scrollbar-width: none; }
.nv-sched-days::-webkit-scrollbar { display: none; }
.nv-sched-days button { flex: 1 0 auto; max-width: 14rem; min-height: 4rem; padding: 0.625rem 1.125rem; border: 1px solid var(--novara-color-border); border-radius: calc(var(--novara-radius-md) + 4px); background: none; color: inherit; font: 500 var(--novara-text-sm)/1.3 var(--novara-font-body); text-align: left; cursor: pointer; transition: background-color 180ms, color 180ms, border-color 180ms; }
.nv-sched-days button b { display: block; font: var(--novara-weight-title, 400) 1.375rem/1.2 var(--novara-font-display); }
.nv-sched-days button:hover { border-color: var(--novara-color-text); }
.nv-sched-days button[aria-pressed="true"] { border-color: transparent; background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-sched-filter { display: flex; flex-wrap: wrap; gap: 0 1.25rem; margin: 0.75rem 0 1.25rem; }
.nv-sched-filter button { display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.75rem; padding: 0; border: 0; background: none; color: var(--novara-color-textMuted); font: 600 0.9375rem/1 var(--novara-font-body); text-underline-offset: 0.45em; cursor: pointer; }
.nv-sched-filter button:hover { color: var(--novara-color-text); }
.nv-sched-filter button[aria-pressed="true"] { color: var(--novara-color-text); text-decoration: underline; text-decoration-thickness: 2px; }
.nv-sched i { flex: none; display: inline-block; width: 0.625rem; height: 0.625rem; border-radius: 50%; background: var(--dot); }
.nv-sched-slots { margin: 0; padding: 0; list-style: none; }
.nv-sched-slot { display: grid; grid-template-columns: 3.75rem 1fr; gap: 0 0.75rem; padding: 1rem 0; border-top: 1px solid var(--novara-color-border); }
.nv-sched-slot > time { padding-top: 0.875rem; font-weight: 700; font-variant-numeric: tabular-nums; line-height: 1.3; }
.nv-sched-slot ul { display: grid; gap: 0.5rem; min-width: 0; margin: 0; padding: 0; list-style: none; }
.nv-sched-card { position: relative; display: grid; grid-template-columns: 1fr auto; gap: 0 0.5rem; min-width: 0; padding: 0.875rem 0.375rem 0.875rem 1rem; border-radius: calc(var(--novara-radius-lg) + 2px); background: var(--novara-color-surface); box-shadow: inset 0 0 0 1px var(--novara-color-border); overflow: hidden; }
.nv-sched-card[data-picked] { box-shadow: inset 0 0 0 2px var(--novara-color-accent); }
.nv-sched-card[data-over] { opacity: 0.5; }
.nv-sched-card h3 { margin: 0; font: var(--novara-weight-title, 400) 1.3125rem/1.25 var(--novara-font-display); text-wrap: balance; }
.nv-sched-card p { margin: 0.25rem 0 0; font-weight: 600; line-height: 1.45; }
.nv-sched-card p.nv-sched-more { color: var(--novara-color-textMuted); font-weight: 500; }
.nv-sched-where i { margin-right: 0.5rem; }
.nv-sched-where { margin-top: 0.5rem !important; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
.nv-sched-clash { color: var(--novara-color-danger); font-size: var(--novara-text-sm); }
.nv-sched-pick { grid-row: 1; grid-column: 2; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; margin: -0.5rem 0; padding: 0; border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; }
.nv-sched-pick svg { fill: transparent; stroke: currentColor; transition: fill 200ms, stroke 200ms, scale 420ms var(--novara-ease); }
.nv-sched-pick[aria-pressed="true"] svg { fill: var(--novara-color-accent); stroke: var(--novara-color-accent); }
.nv-sched-pick:active svg { scale: 0.76; }
.nv-sched button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-sched-now { display: inline-block; margin-bottom: 0.375rem; padding: 0.25rem 0.5rem; border-radius: 4px; background: var(--novara-color-accent); color: var(--novara-color-bg); font-size: var(--novara-text-xs); font-weight: 700; line-height: 1.2; }
.nv-sched-bar { position: absolute; inset: auto 0 0; height: 3px; background: var(--novara-color-accent); transform: scaleX(var(--gone)); transform-origin: 0 50%; }
.nv-sched-none { margin: 0; padding: 2.5rem 0; border-top: 1px solid var(--novara-color-border); color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); }
@container (min-width: 46rem) { .nv-sched-slot { grid-template-columns: 7rem 1fr; } .nv-sched-slot > time { font-size: var(--novara-text-lg); } .nv-sched-slot ul { grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); } }
@media (prefers-reduced-motion: reduce) { .nv-sched * { transition: none !important; } }`;

/** The wall clock in that place, written the same way as the times in the data so the two can be compared as they are. */
const clock = (timeZone: string) => {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const part = (type: string) => parts.find((entry) => entry.type === type)!.value;
  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}`;
};
const minutes = (time: string) => Date.parse(`${time.slice(0, 16)}:00Z`) / 60000;
/** A late one belongs to the night it started, so a set at one in the morning is listed under the day before. */
const dayOf = (time: string) => new Date(Date.parse(`${time.slice(0, 16)}:00Z`) - 4 * 36e5).toISOString().slice(0, 10);
const key = (session: ScheduleSession) => `${session.start} ${session.title}`;

/** What is on, by day and by stage. People pick what they want to see, and it warns them when two overlap. */
export function Schedule({ headline, sessions, timeZone = "Europe/London", saveAs, locale = "en-GB" }: ScheduleProps) {
  const sorted = [...sessions].sort((a, b) => a.start.localeCompare(b.start) || (a.place ?? "").localeCompare(b.place ?? ""));
  const days = [...new Set(sorted.map((session) => dayOf(session.start)))];
  const places = [...new Set(sessions.flatMap((session) => session.place ?? []))];
  const [chosen, setChosen] = React.useState<string | null>(null);
  const [only, setOnly] = React.useState<string | null>(null);
  const [mine, setMine] = React.useState(false);
  const [picks, setPicks] = React.useState<readonly string[]>([]);
  const [now, setNow] = React.useState("");
  const store = saveAs ? `novara-schedule:${saveAs}` : "";

  React.useEffect(() => {
    const tick = () => setNow(clock(timeZone));
    tick();
    const timer = window.setInterval(tick, 30000);
    return () => window.clearInterval(timer);
  }, [timeZone]);
  React.useEffect(() => {
    if (!store) return;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(store) ?? "[]");
      if (Array.isArray(saved)) setPicks(saved.filter((entry) => typeof entry === "string"));
    } catch {
      // Private windows may refuse. Picking still works until the page is closed.
    }
  }, [store]);

  const day = chosen ?? (now && days.includes(dayOf(now)) ? dayOf(now) : days[0]);
  const say = (text: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(new Date(`${text}T00:00:00Z`));
  const pick = (name: string) => {
    const next = picks.includes(name) ? picks.filter((entry) => entry !== name) : [...picks, name];
    setPicks(next);
    try {
      localStorage.setItem(store, JSON.stringify(next));
    } catch {
      // As above.
    }
  };
  const clash = (session: ScheduleSession) => (picks.includes(key(session)) ? sorted.find((other) => other !== session && picks.includes(key(other)) && other.start < session.end && session.start < other.end) : undefined);
  const shown = sorted.filter((session) => dayOf(session.start) === day && (!only || session.place === only) && (!mine || picks.includes(key(session))));
  const slots = [...new Set(shown.map((session) => session.start))];
  const dot = (place: string) => ({ "--dot": `var(--novara-chart-${Math.min(places.indexOf(place), 4) + 1}, var(--novara-color-accent))` }) as React.CSSProperties;
  const held = picks.filter((name) => sessions.some((session) => key(session) === name)).length;

  return (
    <section className="nv-sched" aria-label={headline ?? "Programme"}>
      <style href="nv-schedule" precedence="novara">{css}</style>
      {headline ? <h2>{headline}</h2> : null}
      {days.length > 1 ? (
        <div className="nv-sched-days" role="group" aria-label="Day">
          {days.map((entry) => <button key={entry} type="button" aria-pressed={entry === day} onClick={() => setChosen(entry)}>{say(entry, { weekday: "long" })}<b>{say(entry, { day: "numeric", month: "long" })}</b></button>)}
        </div>
      ) : null}
      {places.length > 1 || saveAs ? (
        <div className="nv-sched-filter" role="group" aria-label="Show">
          <button type="button" aria-pressed={!only && !mine} onClick={() => { setOnly(null); setMine(false); }}>Everything</button>
          {places.length > 1 ? places.map((place) => <button key={place} type="button" aria-pressed={only === place} onClick={() => setOnly(only === place ? null : place)}><i style={dot(place)} aria-hidden="true" />{place}</button>) : null}
          {saveAs ? <button type="button" aria-pressed={mine} onClick={() => setMine(!mine)}>My picks ({held})</button> : null}
        </div>
      ) : null}
      {slots.length ? (
        <ol className="nv-sched-slots">
          {slots.map((slot) => (
            <li key={slot} className="nv-sched-slot">
              <time dateTime={slot}>{slot.slice(11, 16)}</time>
              <ul>
                {shown.filter((session) => session.start === slot).map((session) => {
                  const picked = picks.includes(key(session));
                  const other = clash(session);
                  const on = !!now && session.start <= now && now < session.end;
                  return (
                    <li key={key(session)} className="nv-sched-card" data-picked={picked || undefined} data-over={(!!now && session.end <= now) || undefined}>
                      <div>
                        {on ? <span className="nv-sched-now">On now</span> : null}
                        <h3>{session.title}</h3>
                        {session.who ? <p>{session.who}</p> : null}
                        {session.text ? <p className="nv-sched-more">{session.text}</p> : null}
                        <p className="nv-sched-where">{session.place ? <><i style={dot(session.place)} aria-hidden="true" />{session.place}, until {session.end.slice(11, 16)}</> : <>Until {session.end.slice(11, 16)}</>}</p>
                        {other ? <p className="nv-sched-clash">Overlaps with {other.title}</p> : null}
                      </div>
                      {saveAs ? (
                        <button type="button" className="nv-sched-pick" aria-pressed={picked} aria-label={`Pick ${session.title}`} onClick={() => pick(key(session))}>
                          <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true"><path d="M12 2.6l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.6l-5.9 3.2 1.2-6.6L2.5 9.6l6.6-.9z" /></svg>
                        </button>
                      ) : null}
                      {on ? <span className="nv-sched-bar" style={{ "--gone": (minutes(now) - minutes(session.start)) / Math.max(1, minutes(session.end) - minutes(session.start)) } as React.CSSProperties} /> : null}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      ) : <p className="nv-sched-none">{mine && !held ? "Press a star to keep something here." : "Nothing here on this day."}</p>}
    </section>
  );
}
