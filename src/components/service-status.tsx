"use client";

import * as React from "react";

export type ServiceState = "good" | "late" | "off";

export interface ServiceStatusProps {
  /** Everything people rely on. note says what is wrong and until when. */
  lines: readonly { name: string; state: ServiceState; note?: string }[];
  /** When this was last checked, with its time zone. */
  updated?: string;
  /** The words for each state. */
  words?: Partial<Record<ServiceState, string>>;
  /** Said when nothing is wrong. */
  allGood?: string;
  /** Somewhere to find out more, shown when it is unfolded. */
  link?: { label: string; href: string };
  /** Starts unfolded. Left out, it unfolds by itself only when something is off. */
  defaultOpen?: boolean;
  locale?: string;
}

const css = `
.nv-status { container-type: inline-size; width: 100%; border-block: 1px solid var(--novara-color-border); background: var(--novara-color-surface); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-status-top { display: flex; align-items: center; gap: 0.75rem; box-sizing: border-box; width: 100%; min-height: 3.25rem; padding: 0.625rem var(--novara-gutter, 1.25rem); border: 0; background: none; color: inherit; font: 700 1rem/1.4 var(--novara-font-body); text-align: left; cursor: pointer; }
.nv-status-top:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -3px; }
.nv-status-when { margin-left: auto; color: var(--novara-color-textMuted); font-size: 0.9375rem; font-weight: 500; text-align: right; }
.nv-status-top > svg:last-child { flex: none; transition: rotate 320ms var(--novara-ease); }
.nv-status-top[aria-expanded="true"] > svg:last-child { rotate: 180deg; }
.nv-status-mark { flex: none; width: 1.25rem; height: 1.25rem; }
.nv-status-mark path, .nv-status-mark circle { stroke: var(--novara-color-surface); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; fill: none; }
.nv-status-mark .nv-status-shape { fill: var(--novara-color-success); stroke: none; }
.nv-status-mark[data-state="late"] .nv-status-shape { fill: hsl(38 92% 46%); }
.nv-status-mark[data-state="off"] .nv-status-shape { fill: var(--novara-color-danger); }
.nv-status-fold { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 420ms var(--novara-ease), visibility 420ms; }
.nv-status-fold[data-open] { grid-template-rows: 1fr; visibility: visible; }
.nv-status-fold > div { min-height: 0; overflow: hidden; }
.nv-status ul { margin: 0; padding: 0 var(--novara-gutter, 1.25rem); list-style: none; }
.nv-status li { display: grid; grid-template-columns: 1.25rem 1fr auto; align-items: start; gap: 0.125rem 0.75rem; padding: 0.75rem 0; border-top: 1px solid var(--novara-color-border); font-weight: 600; line-height: 1.45; }
.nv-status li svg { margin-top: 0.125rem; }
.nv-status li span { color: var(--novara-color-textMuted); }
.nv-status li p { grid-column: 2 / -1; max-width: 60ch; margin: 0; color: var(--novara-color-textMuted); font-weight: 500; line-height: 1.55; }
.nv-status-link { display: inline-flex; align-items: center; min-height: 2.75rem; margin: 0 var(--novara-gutter, 1.25rem) 0.625rem; color: inherit; font-weight: 700; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.3em; }
.nv-status-link:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-status-top > svg:last-child { margin-left: auto; }
@container (max-width: 30rem) { .nv-status-when { display: none; } }
@container (min-width: 31rem) { .nv-status-late { display: none; } }
.nv-status-late { margin: 0; padding: 0 var(--novara-gutter, 1.25rem) 0.75rem; color: var(--novara-color-textMuted); font-size: 0.9375rem; font-weight: 500; }
@media (prefers-reduced-motion: reduce) { .nv-status * { transition: none !important; } }`;

const WORDS: Record<ServiceState, string> = { good: "Running", late: "Delayed", off: "Not running" };

/** A different shape for each state as well as a different colour. */
function Mark({ state }: { state: ServiceState }) {
  return (
    <svg className="nv-status-mark" data-state={state} viewBox="0 0 20 20" aria-hidden="true">
      {state === "good" ? <><circle className="nv-status-shape" cx="10" cy="10" r="10" /><path d="M5.8 10.4l2.8 2.8 5.6-6" /></> : state === "late" ? <><path className="nv-status-shape" d="M10 .8a2 2 0 011.7 1l8 14a2 2 0 01-1.7 3H2a2 2 0 01-1.7-3l8-14A2 2 0 0110 .8z" /><path d="M10 7v4.6M10 15v.01" /></> : <><rect className="nv-status-shape" width="20" height="20" rx="4" /><path d="M6.2 6.2l7.6 7.6M13.8 6.2l-7.6 7.6" /></>}
    </svg>
  );
}

/** One line that says whether everything is running, and unfolds to say what is not. */
export function ServiceStatus({ lines, updated, words, allGood = "Everything is running", link, defaultOpen, locale = "en-GB" }: ServiceStatusProps) {
  const wrong = lines.filter((line) => line.state !== "good");
  const worst: ServiceState = lines.some((line) => line.state === "off") ? "off" : wrong.length ? "late" : "good";
  const [open, setOpen] = React.useState(defaultOpen ?? worst === "off");
  const [now, setNow] = React.useState<number | null>(null);
  const id = React.useId();
  const say = { ...WORDS, ...words };
  React.useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const title = !wrong.length ? allGood : wrong.length === 1 ? `${wrong[0]!.name}: ${say[wrong[0]!.state].toLowerCase()}` : `${wrong.length} of ${lines.length} have problems`;
  const ago = (() => {
    if (!updated || now === null) return "";
    const minutes = Math.round((now - Date.parse(updated)) / 60000);
    if (minutes < 1) return "Checked just now";
    const [count, unit] = minutes < 60 ? [minutes, "minute"] as const : minutes < 1440 ? [Math.round(minutes / 60), "hour"] as const : [Math.round(minutes / 1440), "day"] as const;
    return `Checked ${new Intl.RelativeTimeFormat(locale, { numeric: "always" }).format(-count, unit)}`;
  })();
  return (
    <section className="nv-status" aria-label="Service status">
      <style href="nv-service-status" precedence="novara">{css}</style>
      <button type="button" className="nv-status-top" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <Mark state={worst} />
        <span>{title}</span>
        <span className="nv-status-when">{ago}</span>
        <svg width="14" height="9" viewBox="0 0 14 9" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M1 1l6 6 6-6" /></svg>
      </button>
      <div className="nv-status-fold" id={id} data-open={open || undefined}>
        <div>
          <ul>
            {lines.map((line) => <li key={line.name}><Mark state={line.state} />{line.name}<span>{say[line.state]}</span>{line.note ? <p>{line.note}</p> : null}</li>)}
          </ul>
          {ago ? <p className="nv-status-late">{ago}</p> : null}
          {link ? <a className="nv-status-link" href={link.href}>{link.label}</a> : null}
        </div>
      </div>
    </section>
  );
}
