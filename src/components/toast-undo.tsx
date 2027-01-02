"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export interface UndoOptions {
  message: string;
  /** Puts it back on screen. */
  onUndo: () => void;
  /** Runs when the time is up, or when they leave the page. Do the real deleting here. */
  onCommit?: () => void;
}

export interface UndoProviderProps {
  children: React.ReactNode;
  /** How long there is to change your mind. */
  seconds?: number;
  /** Words on the button. */
  undoLabel?: string;
  /** Said for a moment after an undo. */
  backLabel?: string;
  /** What to say when several went in a row. */
  many?: (count: number) => string;
}

const css = `
.nv-undo { position: fixed; z-index: 116; bottom: calc(1.25rem + env(safe-area-inset-bottom, 0px)); left: 50%; display: flex; align-items: center; gap: 0.875rem; box-sizing: border-box; width: max-content; max-width: calc(100vw - 2rem); height: 56px; padding: 0 0.5rem 0 1.5rem; border-radius: 28px; background: var(--novara-color-text); color: var(--novara-color-bg); font: 600 1rem/1.3 var(--novara-font-body); box-shadow: 0 24px 44px -20px rgb(0 0 0 / 0.7); transform: translateX(-50%); animation: nv-undo-in 520ms var(--novara-ease); }
.nv-undo[data-gone] { opacity: 0; transform: translate(-50%, 1.25rem) scale(0.94); transition: opacity 220ms, transform 220ms; pointer-events: none; }
.nv-undo svg { position: absolute; inset: 1.5px; width: calc(100% - 3px); height: calc(100% - 3px); overflow: visible; fill: none; stroke: var(--novara-color-accent); stroke-width: 3; pointer-events: none; }
.nv-undo rect { stroke-dasharray: 1; animation: nv-undo-drain var(--time) linear both; }
.nv-undo[data-held] rect { animation-play-state: paused; }
.nv-undo[data-back] rect { animation: none; stroke: var(--novara-color-success); }
.nv-undo > span { overflow: hidden; min-width: 0; text-overflow: ellipsis; white-space: nowrap; }
.nv-undo button { flex: none; height: 40px; padding: 0 1.125rem; border: 0; border-radius: 20px; background: color-mix(in oklab, currentColor 16%, transparent); color: inherit; font: inherit; font-weight: 700; cursor: pointer; transition: background-color 160ms, color 160ms; }
.nv-undo button:hover { background: var(--novara-color-bg); color: var(--novara-color-text); }
.nv-undo button:focus-visible { outline: 2px solid var(--novara-color-bg); outline-offset: -5px; }
.nv-undo[data-back] { padding-right: 1.5rem; }
@keyframes nv-undo-drain { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 1; } }
@keyframes nv-undo-in { from { opacity: 0; transform: translate(-50%, 130%) scale(0.9); } }
@media (prefers-reduced-motion: reduce) { .nv-undo { animation: none; } .nv-undo[data-gone] { transform: translateX(-50%); } }`;

const UndoContext = React.createContext<((options: UndoOptions) => void) | null>(null);

/** Lets people take it back. The edge of the pill drains away while they still can, and nothing is really deleted until it has. */
export function UndoProvider({ children, seconds = 6, undoLabel = "Undo", backLabel = "Put back", many = (count) => `${count} things removed` }: UndoProviderProps) {
  const waiting = React.useRef<UndoOptions[]>([]);
  const timer = React.useRef(0);
  const clock = React.useRef({ left: 0, from: 0 });
  const [pill, setPill] = React.useState<{ text: string; run: number; stage: "open" | "back" | "gone" } | null>(null);
  const [held, setHeld] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const leave = React.useCallback((after: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setPill((now) => now && { ...now, stage: "gone" });
      timer.current = window.setTimeout(() => setPill(null), 240);
    }, after);
  }, []);
  const commit = React.useCallback(() => {
    const done = waiting.current;
    waiting.current = [];
    done.forEach((entry) => entry.onCommit?.());
    setHeld(false);
    leave(0);
  }, [leave]);
  const run = React.useCallback((time: number) => {
    window.clearTimeout(timer.current);
    clock.current = { left: time, from: Date.now() };
    timer.current = window.setTimeout(commit, time);
  }, [commit]);

  const push = React.useCallback((options: UndoOptions) => {
    waiting.current = [...waiting.current, options];
    const count = waiting.current.length;
    setPill((now) => ({ text: count > 1 ? many(count) : options.message, run: (now?.run ?? 0) + 1, stage: "open" }));
    setHeld(false);
    run(seconds * 1000);
  }, [many, run, seconds]);

  const undo = React.useCallback(() => {
    const back = waiting.current.reverse();
    if (!back.length) return;
    waiting.current = [];
    back.forEach((entry) => entry.onUndo());
    setHeld(false);
    setPill((now) => now && { ...now, text: backLabel, stage: "back" });
    leave(1400);
  }, [backLabel, leave]);

  // Reading it, or reaching for the button, stops the clock.
  const hold = (on: boolean) => {
    if (on === held || pill?.stage !== "open") return;
    setHeld(on);
    if (!on) return run(clock.current.left);
    window.clearTimeout(timer.current);
    clock.current.left = Math.max(800, clock.current.left - (Date.now() - clock.current.from));
  };

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "z" || event.shiftKey || !(event.metaKey || event.ctrlKey) || !waiting.current.length) return;
      // In a field the same keys undo typing, and that should win.
      if ((event.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      undo();
    };
    const onLeave = () => {
      const done = waiting.current;
      waiting.current = [];
      done.forEach((entry) => entry.onCommit?.());
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pagehide", onLeave);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pagehide", onLeave);
    };
  }, [undo]);

  return (
    <UndoContext.Provider value={push}>
      {children}
      {mounted ? createPortal(
        <div role="status">
          <style href="nv-toast-undo" precedence="novara">{css}</style>
          {pill ? (
            <div
              className="nv-undo"
              data-held={held || undefined}
              data-back={pill.stage === "back" || undefined}
              data-gone={pill.stage === "gone" || undefined}
              style={{ "--time": `${seconds}s` } as React.CSSProperties}
              onPointerEnter={(event) => event.pointerType === "mouse" && hold(true)}
              onPointerLeave={(event) => event.pointerType === "mouse" && hold(false)}
              onFocus={() => hold(true)}
              onBlur={() => hold(false)}
            >
              <svg key={pill.run} aria-hidden="true"><rect width="100%" height="100%" rx="26.5" pathLength="1" /></svg>
              <span>{pill.text}</span>
              {pill.stage === "open" ? <button type="button" onClick={undo}>{undoLabel}</button> : null}
            </div>
          ) : null}
        </div>,
        document.body,
      ) : null}
    </UndoContext.Provider>
  );
}

export function useUndo() {
  const push = React.useContext(UndoContext);
  if (!push) throw new Error("useUndo needs an <UndoProvider> above it.");
  return push;
}
