"use client";

import * as React from "react";

export interface TearTicketProps {
  title: string;
  /** Facts along the ticket, such as date, time and seat. */
  details: readonly { label: string; value: string }[];
  stub?: { title: string; code?: string };
  /** Runs once the stub comes off. */
  onTear?: () => void;
  /** Label for the keyboard button. */
  tearLabel?: string;
  className?: string;
}

const css = `
.nv-ticket { --paper: #efe7d3; --ink: #1f2330; display: flex; width: min(33rem, 100%); height: 11.5rem; color: var(--ink); font-family: var(--novara-font-body); filter: drop-shadow(0 18px 22px rgb(0 0 0 / 0.35)); user-select: none; -webkit-user-select: none; }
.nv-ticket-main, .nv-ticket-stub { box-sizing: border-box; background: var(--paper); }
.nv-ticket-main { flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-width: 0; padding: 1.125rem 1.25rem; clip-path: polygon(0 0, 100% 0, calc(100% - 3px) 4%, 100% 8%, calc(100% - 3px) 12%, 100% 16%, calc(100% - 3px) 20%, 100% 24%, calc(100% - 3px) 28%, 100% 32%, calc(100% - 3px) 36%, 100% 40%, calc(100% - 3px) 44%, 100% 48%, calc(100% - 3px) 52%, 100% 56%, calc(100% - 3px) 60%, 100% 64%, calc(100% - 3px) 68%, 100% 72%, calc(100% - 3px) 76%, 100% 80%, calc(100% - 3px) 84%, 100% 88%, calc(100% - 3px) 92%, 100% 96%, 100% 100%, 0 100%); }
.nv-ticket-main h3 { margin: 0; font: var(--novara-weight-title, 400) clamp(1.375rem, 6vw, 2.125rem)/1.05 var(--novara-font-display); text-wrap: balance; }
.nv-ticket dl { display: flex; flex-wrap: wrap; gap: 0.25rem 1.5rem; margin: 0; }
.nv-ticket dt { font-size: var(--novara-text-xs); font-weight: 600; opacity: 0.72; }
.nv-ticket dd { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; }
.nv-ticket-stub { position: relative; flex: none; display: flex; flex-direction: column; justify-content: space-between; align-items: center; width: 7rem; padding: 1.125rem 0.75rem; border: 0; border-left: 2px dashed color-mix(in oklab, var(--ink) 45%, transparent); color: inherit; font: inherit; text-align: center; cursor: grab; touch-action: pan-y; -webkit-touch-callout: none; transform-origin: 0 100%; transform: translate(calc(var(--off, 0) * 1px), calc(var(--off, 0) * 0.12px)) rotate(calc(var(--pull, 0) * 13deg)); transition: transform 520ms var(--novara-ease), opacity 420ms; }
.nv-ticket-stub[data-held] { transition: none; cursor: grabbing; }
.nv-ticket-stub[data-torn] { border-left-color: transparent; opacity: 0; cursor: default; }
.nv-ticket-stub strong { font: var(--novara-weight-title, 400) 1.125rem/1.15 var(--novara-font-display); }
.nv-ticket-stub:focus-visible { outline: 3px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-ticket-bars { width: 100%; height: 3.25rem; background: repeating-linear-gradient(90deg, var(--ink) 0 2px, transparent 2px 4px, var(--ink) 4px 5px, transparent 5px 9px, var(--ink) 9px 12px, transparent 12px 13px); }
.nv-ticket-stub small { font-size: var(--novara-text-xs); font-weight: 700; font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) { .nv-ticket-stub { transition: none; } }`;

/** A ticket whose stub really tears off. Pull it away: the perforation gives from the top, then lets go. */
export function TearTicket({ title, details, stub = { title: "Admit one" }, onTear, tearLabel = "Tear off the stub", className = "" }: TearTicketProps) {
  const [pull, setPull] = React.useState(0);
  const [torn, setTorn] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const from = React.useRef(0);
  const gone = React.useRef(false);
  const tear = () => {
    if (gone.current) return;
    gone.current = true;
    setHeld(false);
    setTorn(true);
    onTear?.();
  };
  return (
    <div className={`nv-ticket ${className}`}>
      <style href="nv-tear-ticket" precedence="novara">{css}</style>
      <div className="nv-ticket-main">
        <h3>{title}</h3>
        <dl>{details.map((detail) => <div key={detail.label}><dt>{detail.label}</dt><dd>{detail.value}</dd></div>)}</dl>
      </div>
      <button
        type="button"
        className="nv-ticket-stub"
        aria-label={torn ? "Stub torn off" : tearLabel}
        disabled={torn}
        data-held={held || undefined}
        data-torn={torn || undefined}
        style={{ "--pull": torn ? 1.6 : pull, "--off": torn ? 150 : Math.max(0, pull - 0.65) * 40 } as React.CSSProperties}
        onClick={(event) => event.detail === 0 && tear()}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          from.current = event.clientX;
          setHeld(true);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!held) return;
          // Paper resists at first, then goes all at once.
          const next = Math.min(1, Math.max(0, (event.clientX - from.current) / 95)) ** 1.35;
          setPull(next);
          if (next >= 1) tear();
        }}
        onPointerUp={() => { setHeld(false); setPull(0); }}
        onPointerCancel={() => { setHeld(false); setPull(0); }}
      >
        <strong>{stub.title}</strong>
        <span className="nv-ticket-bars" aria-hidden="true" />
        <small>{stub.code ?? "\u00a0"}</small>
      </button>
    </div>
  );
}
