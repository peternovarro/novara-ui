"use client";

import * as React from "react";
import { Icon, type IconName } from "./icon";

export interface ActivityEntry {
  id: string;
  /** Their name. */
  who: string;
  /** What they did, to follow their name. */
  did: string;
  /** The thing they did it to. */
  what?: { label: string; href?: string };
  /** When, such as 2027-06-14T09:30:00Z. */
  at: string;
  /** Anything they wrote. */
  note?: string;
  /** A photograph of them. Without one, their initials are used. */
  image?: string;
  /** A small mark on their picture that says what sort of thing happened. A name from Icon, or your own path. */
  icon?: IconName | (string & {});
}

export interface ActivityFeedProps {
  /** In any order. The newest goes to the top, and new ones slide in. */
  entries: readonly ActivityEntry[];
  /** How many to show before the button for more. */
  show?: number;
  /** Words on the button for more. */
  moreLabel?: string;
  /** Shown when nothing has happened yet. */
  empty?: string;
  label?: string;
  locale?: string;
}

const css = `
.nv-feed { width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); font-weight: 500; line-height: 1.5; }
.nv-feed h3 { margin: 0 0 1rem; color: var(--novara-color-textMuted); font: 600 0.9375rem/1.3 var(--novara-font-body); }
.nv-feed-day + .nv-feed-day { margin-top: 1rem; }
.nv-feed ul { margin: 0; padding: 0; list-style: none; }
.nv-feed li { position: relative; display: grid; grid-template-columns: 2.5rem minmax(0, 1fr); gap: 0.875rem; padding-bottom: 1.375rem; }
.nv-feed li:not(:last-child)::before { content: ""; position: absolute; top: 3rem; bottom: 0.375rem; left: calc(1.25rem - 0.5px); width: 1px; background: var(--novara-color-border); }
.nv-feed li[data-new] { animation: nv-feed-in 600ms var(--novara-ease); }
.nv-feed-face { position: relative; display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 50%; background: color-mix(in oklab, var(--novara-color-accent) 26%, var(--novara-color-surface)); font-size: 0.875rem; font-weight: 700; }
.nv-feed-face img { width: 100%; height: 100%; border-radius: inherit; object-fit: cover; }
.nv-feed-face > span { position: absolute; right: -0.3125rem; bottom: -0.3125rem; display: grid; place-items: center; width: 1.25rem; height: 1.25rem; border-radius: 50%; background: var(--novara-color-text); color: var(--novara-color-bg); box-shadow: 0 0 0 2px var(--novara-color-bg); }
.nv-feed p { margin: 0; padding-top: 0.125rem; overflow-wrap: anywhere; }
.nv-feed p b { font-weight: 700; }
.nv-feed p a { color: inherit; font-weight: 700; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.25em; }
.nv-feed p a:focus-visible, .nv-feed-more:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-feed time { display: block; color: var(--novara-color-textMuted); font-size: 0.9375rem; }
.nv-feed blockquote { width: fit-content; margin: 0.625rem 0 0; padding: 0.625rem 0.875rem; border-radius: 0.25rem var(--novara-radius-lg) var(--novara-radius-lg); background: var(--novara-color-surface); box-shadow: 0 0 0 1px var(--novara-color-border); overflow-wrap: anywhere; }
.nv-feed-more { min-height: 2.75rem; padding: 0 1.125rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: none; color: inherit; font: 600 1rem/1 var(--novara-font-body); cursor: pointer; }
@keyframes nv-feed-in { from { opacity: 0; transform: translateY(-1rem); } }
@media (prefers-reduced-motion: reduce) { .nv-feed li[data-new] { animation: none; } }`;

const initials = (name: string) => name.split(/\s+/).map((word) => word.slice(0, 1)).filter((_, index, all) => !index || index === all.length - 1).join("").toUpperCase();

/** Who did what and when, newest first and gathered into days. */
export function ActivityFeed({ entries, show = 8, moreLabel = "Show more", empty = "Nothing has happened yet.", label = "Activity", locale = "en-GB" }: ActivityFeedProps) {
  const [limit, setLimit] = React.useState(show);
  // The server cannot know the time where they are, so plain dates come first and "2 hours ago" follows.
  const [now, setNow] = React.useState<number | null>(null);
  const first = React.useRef<Set<string> | null>(null);
  first.current ??= new Set(entries.map((entry) => entry.id));
  React.useEffect(() => {
    setNow(Date.now());
    const clock = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(clock);
  }, []);
  const zone = now === null ? "UTC" : undefined;
  const day = (time: number) => new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: zone }).format(time);
  const clock = (time: number) => new Intl.DateTimeFormat(locale, { timeStyle: "short", timeZone: zone }).format(time);
  const near = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const ago = (time: number) => {
    const minutes = now === null ? -1 : Math.round((now - time) / 60000);
    if (minutes < 0 || day(time) !== day(now!)) return clock(time);
    return minutes < 1 ? near.format(0, "second") : minutes < 60 ? near.format(-minutes, "minute") : near.format(-Math.floor(minutes / 60), "hour");
  };
  const heading = (time: number) => {
    const words = now !== null && day(time) === day(now) ? near.format(0, "day") : now !== null && day(time) === day(now - 86400000) ? near.format(-1, "day") : new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: zone }).format(time);
    return words.slice(0, 1).toUpperCase() + words.slice(1);
  };
  const sorted = entries.map((entry) => ({ ...entry, time: Date.parse(entry.at) })).sort((a, b) => b.time - a.time);
  const days: { key: string; time: number; list: typeof sorted }[] = [];
  for (const entry of sorted.slice(0, limit)) {
    const key = day(entry.time);
    if (days.at(-1)?.key === key) days.at(-1)!.list.push(entry);
    else days.push({ key, time: entry.time, list: [entry] });
  }
  return (
    <section className="nv-feed" aria-label={label}>
      <style href="nv-activity-feed" precedence="novara">{css}</style>
      {days.map(({ key, time, list }) => (
        <div key={key} className="nv-feed-day">
          <h3>{heading(time)}</h3>
          <ul>{list.map((entry) => (
            <li key={entry.id} data-new={first.current!.has(entry.id) ? undefined : ""}>
              <div className="nv-feed-face" aria-hidden="true">{entry.image ? <img src={entry.image} alt="" loading="lazy" /> : initials(entry.who)}{entry.icon ? <span><Icon name={entry.icon} size={12} /></span> : null}</div>
              <div>
                <p><b>{entry.who}</b> {entry.did}{entry.what ? <> {entry.what.href ? <a href={entry.what.href}>{entry.what.label}</a> : <b>{entry.what.label}</b>}</> : null}</p>
                <time dateTime={entry.at} title={new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "short", timeZone: zone }).format(entry.time)}>{ago(entry.time)}</time>
                {entry.note ? <blockquote>{entry.note}</blockquote> : null}
              </div>
            </li>
          ))}</ul>
        </div>
      ))}
      {entries.length ? null : <p>{empty}</p>}
      {sorted.length > limit ? <button type="button" className="nv-feed-more" onClick={() => setLimit(limit + show)}>{moreLabel}</button> : null}
    </section>
  );
}
