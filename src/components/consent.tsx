"use client";

import * as React from "react";
import { Button } from "./button";
import { Switch } from "./switch";

export interface ConsentChoice {
  [purpose: string]: boolean;
}

export interface ConsentProps {
  /** What each optional group of cookies is for. Essential ones need no permission, so leave them out. */
  purposes: readonly { id: string; label: string; about: string }[];
  /** Runs once a choice is made, and again on later visits with the stored choice. Load analytics from here, never before. */
  onChoice: (choice: ConsentChoice) => void;
  policyHref?: string;
  storageKey?: string;
  /** Place it in the page instead of pinning it to the corner. */
  inline?: boolean;
}

const css = `
.nv-consent { box-sizing: border-box; width: min(27rem, 100%); padding: 1.25rem; border: 1px solid var(--novara-color-borderStrong); border-radius: calc(var(--novara-radius-lg) + 4px); background: var(--novara-color-surface); color: var(--novara-color-text); font-family: var(--novara-font-body); box-shadow: 0 30px 60px -30px rgb(0 0 0 / 0.65); animation: nv-consent-in 620ms var(--novara-ease); }
.nv-consent[data-pinned] { position: fixed; z-index: 105; left: 1rem; bottom: calc(1rem + env(safe-area-inset-bottom, 0px)); width: min(27rem, calc(100vw - 2rem)); }
.nv-consent h2 { margin: 0 0 0.375rem; font: var(--novara-weight-title, 400) 1.375rem/1.2 var(--novara-font-display); }
.nv-consent p { margin: 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); line-height: 1.55; }
.nv-consent p a { color: var(--novara-color-text); }
.nv-consent-list { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 420ms var(--novara-ease), visibility 420ms; }
.nv-consent-list[data-open] { grid-template-rows: 1fr; visibility: visible; }
.nv-consent-list > div { min-height: 0; overflow: hidden; }
.nv-consent-purpose { padding: 0.75rem 0; border-bottom: 1px solid var(--novara-color-border); }
.nv-consent-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-top: 1rem; }
.nv-consent-more { grid-column: 1 / -1; min-height: 2.25rem; border: 0; background: none; color: inherit; font: 600 var(--novara-text-sm)/1 var(--novara-font-body); text-decoration: underline; text-underline-offset: 0.25em; cursor: pointer; }
.nv-consent-more:focus-visible { outline: 2px solid var(--novara-color-accent); }
@keyframes nv-consent-in { from { opacity: 0; transform: translateY(30px); } }
@media (prefers-reduced-motion: reduce) { .nv-consent, .nv-consent * { animation: none !important; transition: none !important; } }`;

/** Accept and reject carry equal weight, nothing is switched on in advance, and the choice is remembered. */
export function Consent({ purposes, onChoice, policyHref, storageKey = "cookie-choice", inline = false }: ConsentProps) {
  const [show, setShow] = React.useState(inline);
  const [open, setOpen] = React.useState(false);
  const [picked, setPicked] = React.useState<ConsentChoice>({});
  const report = React.useRef(onChoice);
  React.useEffect(() => void (report.current = onChoice));

  React.useEffect(() => {
    if (inline) return;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) return report.current(JSON.parse(stored) as ConsentChoice);
    } catch {
      // Unreadable storage counts as no choice made.
    }
    setShow(true);
  }, [inline, storageKey]);

  const settle = (choice: ConsentChoice) => {
    try {
      if (!inline) localStorage.setItem(storageKey, JSON.stringify(choice));
    } catch {
      // The choice still holds for this visit.
    }
    setShow(false);
    onChoice(choice);
  };
  const all = (on: boolean) => Object.fromEntries(purposes.map(({ id }) => [id, on]));
  if (!show) return null;
  return (
    <section className="nv-consent" aria-label="Cookie choices" data-pinned={!inline || undefined}>
      <style href="nv-consent" precedence="novara">{css}</style>
      <h2>Cookies, your call</h2>
      <p>Some help us improve this site. None of those are on unless you say so.{policyHref ? <> <a href={policyHref}>Read the policy</a></> : null}</p>
      <div className="nv-consent-list" data-open={open || undefined}>
        <div>{purposes.map((purpose) => <div key={purpose.id} className="nv-consent-purpose"><Switch label={purpose.label} checked={picked[purpose.id] ?? false} onCheckedChange={(on) => setPicked({ ...picked, [purpose.id]: on })} /><p>{purpose.about}</p></div>)}</div>
      </div>
      <div className="nv-consent-actions">
        <Button variant="secondary" onClick={() => settle(all(false))}>Reject all</Button>
        <Button variant="secondary" onClick={() => settle(all(true))}>Accept all</Button>
        <button type="button" className="nv-consent-more" aria-expanded={open} onClick={() => (open ? settle({ ...all(false), ...picked }) : setOpen(true))}>{open ? "Save my choices" : "Choose for myself"}</button>
      </div>
    </section>
  );
}
