"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export interface Receipt {
  title: string;
  /** What was bought or booked, one line each. */
  lines?: readonly { label: string; value: string }[];
  /** The line that matters, in large type. */
  total?: { label: string; value: string };
  /** A last word, such as where the full receipt went. */
  note?: string;
  /** A link, such as to the booking. */
  link?: { label: string; href: string };
  /** Milliseconds on screen once printed. Pass 0 to keep it until dismissed. */
  duration?: number;
}

const css = `
.nv-receipt { position: fixed; z-index: 117; top: calc(0.875rem + env(safe-area-inset-top, 0px)); right: 1rem; width: min(18rem, calc(100vw - 2rem)); font-family: var(--novara-font-body); transition: transform 420ms var(--novara-ease), opacity 300ms; animation: nv-receipt-in 360ms var(--novara-ease); }
.nv-receipt-slot { position: relative; z-index: 1; height: 0.875rem; border-radius: 0.5rem; background: #07090d; box-shadow: inset 0 -3px 0 #2b313c, 0 0 0 1px rgb(255 255 255 / 0.16), 0 8px 18px -8px rgb(0 0 0 / 0.7); transition: transform 380ms var(--novara-ease), opacity 260ms; }
.nv-receipt-mouth { overflow: hidden; margin: -0.4375rem 0.625rem 0; padding-bottom: 2.5rem; filter: drop-shadow(0 12px 12px rgb(0 0 0 / 0.35)); pointer-events: none; }
.nv-receipt-paper { --tooth: 0.3125rem; position: relative; box-sizing: border-box; padding: 1.625rem 1.25rem 1.5rem; background: #fbfaf6; color: #16191f; font-size: 0.9375rem; line-height: 1.45; pointer-events: auto; touch-action: pan-x; transform-origin: 50% 0; -webkit-mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / calc(var(--tooth) * 2) 51% repeat-x, linear-gradient(#000 0 0) top / 100% calc(100% - var(--tooth)) no-repeat; mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / calc(var(--tooth) * 2) 51% repeat-x, linear-gradient(#000 0 0) top / 100% calc(100% - var(--tooth)) no-repeat; }
.nv-receipt[data-torn] .nv-receipt-mouth { overflow: visible; }
.nv-receipt[data-torn] .nv-receipt-slot { opacity: 0; transform: translateY(-2.5rem); }
.nv-receipt[data-torn] .nv-receipt-paper { transform: translateY(var(--y, 0px)) rotate(-1.4deg); transition: transform 420ms var(--novara-ease); }
.nv-receipt[data-held] .nv-receipt-paper { transition: none; }
.nv-receipt[data-gone] { opacity: 0; transform: translateY(-5rem) rotate(3deg); pointer-events: none; }
.nv-receipt strong { display: block; padding-right: 2rem; font-weight: 700; font-size: 1.0625rem; }
.nv-receipt dl { display: grid; gap: 0.3rem; margin: 0.875rem 0 0; padding: 0.875rem 0 0; border-top: 1px dashed #9a9a94; }
.nv-receipt dl div { display: flex; justify-content: space-between; gap: 1rem; }
.nv-receipt dt, .nv-receipt dd { margin: 0; }
.nv-receipt dd { font-variant-numeric: tabular-nums lining-nums; text-align: right; }
.nv-receipt-total { align-items: baseline; margin-top: 0.375rem; font-weight: 700; }
.nv-receipt-total dd { font-size: 1.5rem; line-height: 1.2; }
.nv-receipt p { margin: 0.875rem 0 0; color: #5a5c5e; font-size: var(--novara-text-sm); }
.nv-receipt a { display: inline-block; margin-top: 0.75rem; padding: 0.25rem 0; color: inherit; font-weight: 700; text-underline-offset: 0.25em; }
.nv-receipt button { position: absolute; top: 1.125rem; right: 0.625rem; display: grid; place-items: center; width: 2.25rem; height: 2.25rem; padding: 0; border: 0; border-radius: 50%; background: none; color: inherit; font: 500 1.625rem/1 var(--novara-font-body); cursor: pointer; }
.nv-receipt button:hover { background: rgb(0 0 0 / 0.09); }
.nv-receipt :is(a, button):focus-visible { outline: 2px solid #16191f; outline-offset: 1px; }
@keyframes nv-receipt-in { from { opacity: 0; transform: translateY(-2.5rem); } }
@media (max-width: 30rem) { .nv-receipt { right: 50%; margin-right: max(-9rem, calc(-50vw + 1rem)); } }
@media (prefers-reduced-motion: reduce) { .nv-receipt, .nv-receipt * { animation: none !important; transition-duration: 1ms !important; } }`;

const ReceiptContext = React.createContext<((receipt: Receipt) => void) | null>(null);

/** Prints a small receipt from the top of the screen, line by line, then tears it off. For payments, bookings and orders. */
export function ReceiptProvider({ children }: { children: React.ReactNode }) {
  const [receipt, setReceipt] = React.useState<(Receipt & { id: number }) | null>(null);
  const [mounted, setMounted] = React.useState(false);
  const count = React.useRef(0);
  React.useEffect(() => setMounted(true), []);
  const print = React.useCallback((next: Receipt) => setReceipt({ ...next, id: ++count.current }), []);
  return (
    <ReceiptContext.Provider value={print}>
      {children}
      {mounted ? createPortal(
        <div role="status">
          <style href="nv-toast-receipt" precedence="novara">{css}</style>
          {receipt ? <Paper key={receipt.id} {...receipt} onDone={() => setReceipt((now) => (now?.id === receipt.id ? null : now))} /> : null}
        </div>,
        document.body,
      ) : null}
    </ReceiptContext.Provider>
  );
}

function Paper({ title, lines = [], total, note, link, duration = 7000, onDone }: Receipt & { onDone: () => void }) {
  const paper = React.useRef<HTMLDivElement>(null);
  const [stage, setStage] = React.useState<"printing" | "torn" | "gone">("printing");
  const [resting, setResting] = React.useState(false);
  const [pull, setPull] = React.useState(0);
  const from = React.useRef<number | null>(null);
  const feeds = 3 + lines.length + (total ? 1 : 0) + (note ? 1 : 0) + (link ? 1 : 0);
  const done = React.useRef(onDone);
  done.current = onDone;

  React.useEffect(() => {
    const sheet = paper.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !sheet.animate) return setStage("torn");
    // A printer moves one line, waits, then moves the next.
    const frames = Array.from({ length: feeds }, (_, feed) => [
      { transform: `translateY(${-100 + (feed / feeds) * 100}%)`, offset: feed / feeds, easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
      { transform: `translateY(${-100 + ((feed + 1) / feeds) * 100}%)`, offset: (feed + 0.62) / feeds, easing: "linear" },
    ]).flat();
    const print = sheet.animate([...frames, { transform: "none", offset: 1 }], { duration: feeds * 170, delay: 260, fill: "backwards" });
    print.onfinish = () => setStage("torn");
    return () => print.cancel();
  }, [feeds]);
  React.useEffect(() => {
    if (stage === "printing" || (stage === "torn" && (!duration || resting))) return;
    const timer = window.setTimeout(() => (stage === "torn" ? setStage("gone") : done.current()), stage === "torn" ? duration : 420);
    return () => window.clearTimeout(timer);
  }, [stage, resting, duration]);

  const close = () => setStage("gone");
  const drop = () => {
    if (from.current === null) return;
    from.current = null;
    if (pull < -40) close();
    setPull(0);
  };
  return (
    <div
      className="nv-receipt"
      data-torn={stage !== "printing" || undefined}
      data-gone={stage === "gone" || undefined}
      data-held={pull !== 0 || undefined}
      style={{ "--y": `${pull}px` } as React.CSSProperties}
      onPointerEnter={(event) => event.pointerType === "mouse" && setResting(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setResting(false)}
      onFocus={() => setResting(true)}
      onBlur={() => setResting(false)}
    >
      <div className="nv-receipt-slot" aria-hidden="true" />
      <div className="nv-receipt-mouth">
        <div
          ref={paper}
          className="nv-receipt-paper"
          onPointerDown={(event) => {
            if (stage !== "torn" || (event.target as HTMLElement).closest("a, button")) return;
            from.current = event.clientY;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => from.current !== null && setPull(Math.min(12, event.clientY - from.current))}
          onPointerUp={drop}
          onPointerCancel={drop}
        >
          <strong>{title}</strong>
          {lines.length || total ? (
            <dl>
              {lines.map((line) => <div key={line.label}><dt>{line.label}</dt><dd>{line.value}</dd></div>)}
              {total ? <div className="nv-receipt-total"><dt>{total.label}</dt><dd>{total.value}</dd></div> : null}
            </dl>
          ) : null}
          {note ? <p>{note}</p> : null}
          {link ? <a href={link.href}>{link.label}</a> : null}
          <button type="button" aria-label="Dismiss" onClick={close}>×</button>
        </div>
      </div>
    </div>
  );
}

export function useReceipt() {
  const print = React.useContext(ReceiptContext);
  if (!print) throw new Error("useReceipt needs a <ReceiptProvider> above it.");
  return print;
}
