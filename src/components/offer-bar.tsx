"use client";

import * as React from "react";

export interface OfferBarProps {
  text: string;
  /** When it really ends, with its time zone, such as 2027-03-31T23:59:00+01:00. The bar takes itself away then. */
  ends: string;
  /** A code to copy. */
  code?: string;
  /** Where to go to use it. */
  link?: { label: string; href: string };
  /** Remembers that it was closed, in this browser, under this key. */
  storageKey?: string;
  locale?: string;
  className?: string;
}

const css = `
.nv-offer { container-type: inline-size; width: 100%; background: var(--novara-color-text); color: var(--novara-color-bg); font: 600 1rem/1.45 var(--novara-font-body); }
.nv-offer-in { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 0.25rem 1rem; padding: 0.875rem var(--novara-gutter, 1.25rem); }
.nv-offer p { margin: 0; text-wrap: balance; }
.nv-offer-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 0 1.25rem; grid-row: 2; grid-column: 1 / -1; }
.nv-offer-time { display: inline-flex; gap: 0.625rem; font-variant-numeric: tabular-nums; white-space: nowrap; }
.nv-offer-time b { font: var(--novara-weight-title, 400) 1.375rem/1.2 var(--novara-font-display); font-variant-numeric: tabular-nums lining-nums; }
.nv-offer-time span { display: inline-flex; align-items: baseline; gap: 0.1875rem; }
/* On a phone the days are enough, and everything stays on one line. */
@container (max-width: 26rem) { .nv-offer-time[data-days] span + span { display: none; } .nv-offer-acts { column-gap: 1rem; } }
.nv-offer :is(button, a) { display: inline-flex; align-items: center; min-height: 2.75rem; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.nv-offer a { font-weight: 700; text-underline-offset: 0.3em; text-decoration-thickness: 2px; }
.nv-offer-code > span { display: inline-flex; align-items: center; min-height: 2rem; padding: 0 0.75rem; border: 1.5px dashed color-mix(in oklab, currentColor 62%, transparent); border-radius: var(--novara-radius-sm); font-weight: 700; }
.nv-offer-code:hover > span { border-style: solid; }
.nv-offer .nv-offer-shut { justify-content: center; width: 2.75rem; margin: -0.5rem -0.75rem -0.5rem 0; grid-row: 1; grid-column: 2; }
.nv-offer :is(button, a):focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
.nv-offer-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@container (min-width: 52rem) {
  .nv-offer-in { grid-template-columns: 1fr auto auto; padding-block: 0.375rem; }
  .nv-offer-acts { grid-row: 1; grid-column: 2; gap: 0 1.75rem; }
  .nv-offer .nv-offer-shut { grid-column: 3; margin-block: 0; }
}`;

/** An offer with a real end to it: how long is left, a code to copy and a way to put it away. */
export function OfferBar({ text, ends, code, link, storageKey, locale = "en-GB", className = "" }: OfferBarProps) {
  const [now, setNow] = React.useState<number | null>(null);
  const [shut, setShut] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const end = Date.parse(ends);

  React.useEffect(() => {
    try {
      if (storageKey && localStorage.getItem(storageKey)) setShut(true);
    } catch {
      // Storage can be blocked. It simply shows again next time.
    }
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [storageKey]);
  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const left = now === null ? null : end - now;
  if (shut || (left !== null && left <= 0)) return null;
  // Counting down from months away only makes people anxious, so until the last fortnight it gives the date.
  const far = left !== null && left > 14 * 86400000;
  const date = far ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", ...(new Date(end).getFullYear() === new Date(now!).getFullYear() ? {} : { year: "numeric" }) }).format(end) : "";
  const parts = (() => {
    if (left === null || far) return [];
    const [days, hours, minutes, seconds] = [Math.floor(left / 86400000), Math.floor(left / 3600000) % 24, Math.floor(left / 60000) % 60, Math.floor(left / 1000) % 60];
    // Seconds only matter in the last hour. Before that they are just something flickering.
    if (days) return [[days, days === 1 ? "day" : "days"], [hours, hours === 1 ? "hour" : "hours"]] as const;
    if (hours) return [[hours, hours === 1 ? "hour" : "hours"], [minutes, "min"]] as const;
    return [[minutes, "min"], [seconds, "sec"]] as const;
  })();
  return (
    <aside className={`nv-offer ${className}`} aria-label="Offer">
      <style href="nv-offer-bar" precedence="novara">{css}</style>
      <div className="nv-offer-in">
        <p>{text}</p>
        <div className="nv-offer-acts">
          {far ? <span>Until {date}</span> : null}
          {parts.length ? <span className="nv-offer-time" data-days={left! >= 86400000 || undefined} role="timer" aria-label={`Ends in ${parts.map((part) => part.join(" ")).join(" ")}`}>{parts.map(([count, unit]) => <span key={unit}><b>{count}</b> {unit}</span>)}</span> : null}
          {code ? (
            <button
              type="button"
              className="nv-offer-code"
              aria-label={`Copy the code ${code}`}
              onClick={() => void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => undefined)}
            >
              <span>{copied ? "Copied" : code}</span>
            </button>
          ) : null}
          {link ? <a href={link.href}>{link.label}</a> : null}
        </div>
        <button
          type="button"
          className="nv-offer-shut"
          aria-label="Close this offer"
          onClick={() => {
            setShut(true);
            try {
              if (storageKey) localStorage.setItem(storageKey, "1");
            } catch {
              // As above.
            }
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M1.5 1.5l11 11M12.5 1.5l-11 11" /></svg>
        </button>
        <span className="nv-offer-say" role="status">{copied ? `${code} copied` : ""}</span>
      </div>
    </aside>
  );
}
