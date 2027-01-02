"use client";

import * as React from "react";

export interface CountdownProps {
  headline?: string;
  /** Local time where it happens, such as 2027-06-14T19:30. */
  to: string;
  /** Where that time is, so the count is right for visitors abroad. */
  timeZone?: string;
  /** The date in words, under the count. */
  text?: string;
  /** What to say once it has happened. */
  done?: string;
  cta?: { label: string; href: string };
  locale?: string;
}

const css = `
.nv-count { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); text-align: center; }
.nv-count-title { max-width: 22ch; margin: 0 auto 1.75rem; font: var(--novara-weight-display, 300) clamp(1.75rem, 5cqw, 3rem)/1.1 var(--novara-font-display); text-wrap: balance; }
.nv-count-row { display: flex; justify-content: center; gap: 5cqw; min-height: calc(min(16cqw, 8.5rem) + 2rem); margin: 0; padding: 0; list-style: none; }
.nv-count-row li { display: grid; justify-items: center; }
.nv-count-number { position: relative; display: flex; overflow: hidden; font: var(--novara-weight-display, 300) min(calc(72cqw / var(--chars) / 0.64), 8.5rem)/1.05 var(--novara-font-display); font-variant-numeric: tabular-nums lining-nums; letter-spacing: -0.04em; }
.nv-count-digit { position: relative; display: inline-grid; justify-items: center; min-width: 0.6em; }
.nv-count-digit span { grid-area: 1 / 1; animation: nv-count-in 520ms var(--novara-ease); }
.nv-count-digit span[data-old] { animation: nv-count-out 520ms var(--novara-ease) forwards; }
.nv-count-row small { margin-top: 0.375rem; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 600; }
.nv-count-done { margin: 0; font: var(--novara-weight-display, 300) clamp(2.5rem, 10cqw, 6rem)/1.05 var(--novara-font-display); text-wrap: balance; }
.nv-count-text { margin: 1.25rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); line-height: 1.5; }
.nv-count-cta { display: inline-flex; align-items: center; min-height: 3.25rem; margin-top: 1.75rem; padding: 0 1.5rem; border-radius: var(--novara-radius-md); background: var(--novara-color-accent); color: var(--novara-color-bg); font-size: var(--novara-text-lg); font-weight: 600; text-decoration: none; }
.nv-count-cta:hover { background: color-mix(in oklab, var(--novara-color-accent) 82%, var(--novara-color-text)); }
.nv-count-cta:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-count-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@keyframes nv-count-in { from { opacity: 0; transform: translateY(-60%); } }
@keyframes nv-count-out { to { opacity: 0; transform: translateY(60%); } }
@media (prefers-reduced-motion: reduce) { .nv-count-digit span { animation: none; } .nv-count-digit span[data-old] { display: none; } }`;

/** The real moment a wall clock in that zone shows that time. */
function moment(text: string, timeZone: string) {
  const guess = new Date(`${text.slice(0, 16)}:00Z`).getTime();
  const shown = (time: number) => {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(time);
    const part = (type: string) => Number(parts.find((entry) => entry.type === type)!.value);
    return Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute"));
  };
  const first = guess - (shown(guess) - guess);
  return first - (shown(first) - guess);
}

/** One digit that drops away as the next one lands. */
function Digit({ value }: { value: string }) {
  const [pair, setPair] = React.useState<{ now: string; old?: string }>({ now: value });
  if (pair.now !== value) setPair({ now: value, old: pair.now });
  return <span className="nv-count-digit">{pair.old !== undefined ? <span key={`old-${pair.old}-${value}`} data-old="">{pair.old}</span> : null}<span key={value}>{pair.now}</span></span>;
}

/** Days, hours, minutes and seconds to a real date, and something to say when it comes. */
export function Countdown({ headline, to, timeZone = "Europe/London", text, done = "It is today.", cta, locale = "en-GB" }: CountdownProps) {
  // Set after mount: the server cannot know how long is left when the page is read.
  const [left, setLeft] = React.useState<number | null>(null);
  React.useEffect(() => {
    const end = moment(to, timeZone);
    let timer = 0;
    const tick = () => {
      const now = end - Date.now();
      setLeft(Math.max(0, now));
      // Land just after each whole second, so none is skipped.
      if (now > 0) timer = window.setTimeout(tick, (now % 1000) + 15);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [to, timeZone]);

  const seconds = Math.floor((left ?? 0) / 1000);
  const units = [
    { name: "day", value: Math.floor(seconds / 86400) }, { name: "hour", value: Math.floor(seconds / 3600) % 24 },
    { name: "minute", value: Math.floor(seconds / 60) % 60 }, { name: "second", value: seconds % 60 },
  ];
  const digits = (value: number) => String(value).padStart(2, "0").split("");
  const date = new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(`${to.slice(0, 16)}:00Z`));

  return (
    <section className="nv-count" aria-label={headline ?? "Countdown"}>
      <style href="nv-countdown" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-count-title">{headline}</h2> : null}
      {left === 0 ? <p className="nv-count-done">{done}</p> : (
        <ul className="nv-count-row" aria-hidden="true" style={{ "--chars": units.reduce((sum, unit) => sum + digits(unit.value).length, 0) } as React.CSSProperties}>
          {left === null ? null : units.map(({ name, value }) => (
            <li key={name}>
              <span className="nv-count-number">{digits(value).map((digit, index, all) => <Digit key={all.length - index} value={digit} />)}</span>
              <small>{value === 1 ? name : `${name}s`}</small>
            </li>
          ))}
        </ul>
      )}
      <p className="nv-count-text"><time dateTime={to}>{text ?? date}</time></p>
      {cta ? <a className="nv-count-cta" href={cta.href}>{cta.label}</a> : null}
    </section>
  );
}
