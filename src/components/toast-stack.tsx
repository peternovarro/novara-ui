"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export interface StackToast {
  title: string;
  text?: string;
  tone?: "info" | "success" | "error";
  action?: { label: string; onClick: () => void };
  /** Milliseconds on screen. Pass 0 to keep it until dismissed. */
  duration?: number;
}

export interface ToastStackProviderProps {
  children: React.ReactNode;
  /** How many stay in the pile. */
  max?: number;
  position?: "bottom" | "top";
}

const css = `
.nv-tstack { position: fixed; z-index: 115; right: 1rem; bottom: calc(1rem + env(safe-area-inset-bottom, 0px)); width: min(23rem, calc(100vw - 2rem)); height: var(--open-height, 0px); margin: 0; padding: 0; list-style: none; pointer-events: none; }
.nv-tstack[data-position="top"] { top: calc(1rem + env(safe-area-inset-top, 0px)); bottom: auto; }
.nv-tstack-item { --lift: -1; position: absolute; right: 0; bottom: 0; left: 0; display: flex; align-items: flex-start; gap: 0.75rem; box-sizing: border-box; padding: 0.875rem 1rem; border: 1px solid var(--novara-color-borderStrong); border-radius: calc(var(--novara-radius-lg) + 6px); background: var(--novara-color-surface); color: var(--novara-color-text); font: 500 var(--novara-text-sm)/1.45 var(--novara-font-body); box-shadow: 0 18px 36px -20px rgb(0 0 0 / 0.65); pointer-events: auto; touch-action: pan-y; user-select: none; -webkit-user-select: none; transform: translate3d(var(--x, 0px), calc(var(--deep) * 0.7rem * var(--lift)), 0) scale(calc(1 - var(--deep) * 0.05)); transition: transform 460ms var(--novara-ease), opacity 260ms; animation: nv-tstack-in 460ms var(--novara-ease); }
[data-position="top"] .nv-tstack-item { --lift: 1; top: 0; bottom: auto; }
.nv-tstack[data-open] .nv-tstack-item { transform: translate3d(var(--x, 0px), calc(var(--offset) * var(--lift)), 0); }
.nv-tstack-item[data-held] { transition: none; }
.nv-tstack-item[data-leaving] { opacity: 0; transform: translate3d(calc(var(--exit, 1) * 110%), calc(var(--deep) * 0.7rem * var(--lift)), 0); }
.nv-tstack-item > i { flex: none; width: 0.625rem; height: 0.625rem; margin-top: 0.35rem; border-radius: 50%; background: var(--novara-color-accent); }
.nv-tstack-item[data-tone="success"] > i { background: var(--novara-color-success); }
.nv-tstack-item[data-tone="error"] > i { border-radius: 1px; background: var(--novara-color-danger); transform: rotate(45deg); }
.nv-tstack-item div { flex: 1; min-width: 0; }
.nv-tstack-item strong { display: block; font-weight: 700; }
.nv-tstack-item p { margin: 0.125rem 0 0; color: var(--novara-color-textMuted); }
.nv-tstack-item button { flex: none; min-height: 1.75rem; margin: -0.2rem -0.25rem -0.2rem 0; padding: 0 0.625rem; border: 0; border-radius: 6px; background: color-mix(in oklab, currentColor 12%, transparent); color: inherit; font: 700 var(--novara-text-sm)/1 var(--novara-font-body); cursor: pointer; }
.nv-tstack-item button:hover { background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-tstack-item button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@keyframes nv-tstack-in { from { opacity: 0; transform: translateY(calc(var(--lift) * -110%)); } }
@media (prefers-reduced-motion: reduce) { .nv-tstack-item { animation: none; transition: opacity 200ms; } }`;

type Entry = StackToast & { id: number; leaving?: number };
const StackContext = React.createContext<((toast: StackToast) => number) | null>(null);

/** Toasts that pile up behind each other. Hover or tap the pile to fan it out, and swipe one sideways to throw it away. */
export function ToastStackProvider({ children, max = 4, position = "bottom" }: ToastStackProviderProps) {
  const [entries, setEntries] = React.useState<Entry[]>([]);
  const [open, setOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [heights, setHeights] = React.useState<Record<number, number>>({});
  const nextId = React.useRef(0);
  React.useEffect(() => setMounted(true), []);

  const push = React.useCallback((toast: StackToast) => {
    const id = ++nextId.current;
    setEntries((list) => [{ ...toast, id }, ...list].slice(0, max));
    return id;
  }, [max]);
  const dismiss = React.useCallback((id: number, side = 1) => {
    setEntries((list) => list.map((entry) => (entry.id === id ? { ...entry, leaving: side } : entry)));
    window.setTimeout(() => setEntries((list) => list.filter((entry) => entry.id !== id)), 260);
  }, []);
  const measure = React.useCallback((id: number, height: number) => setHeights((now) => (now[id] === height ? now : { ...now, [id]: height })), []);

  // Where each one starts, and last of all where the pile ends.
  const offsets = entries.reduce((list, entry) => [...list, list[list.length - 1]! + (heights[entry.id] ?? 64) + 8], [0]);
  return (
    <StackContext.Provider value={push}>
      {children}
      {mounted ? createPortal(
        <section aria-label="Notifications">
          <style href="nv-toast-stack" precedence="novara">{css}</style>
          <ol
            className="nv-tstack"
            data-position={position}
            data-open={open || undefined}
            style={{ "--open-height": `${open ? offsets[entries.length]! : 0}px` } as React.CSSProperties}
            onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
            onPointerLeave={(event) => event.pointerType === "mouse" && setOpen(false)}
            onFocus={() => setOpen(true)}
            onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
          >
            {entries.map((entry, index) => <Item key={entry.id} entry={entry} index={index} offset={offsets[index]!} open={open} dismiss={dismiss} measure={measure} onTap={() => setOpen((now) => !now)} />)}
          </ol>
        </section>,
        document.body,
      ) : null}
    </StackContext.Provider>
  );
}

function Item({ entry, index, offset, open, dismiss, measure, onTap }: { entry: Entry; index: number; offset: number; open: boolean; dismiss: (id: number, side?: number) => void; measure: (id: number, height: number) => void; onTap: () => void }) {
  const ref = React.useRef<HTMLLIElement>(null);
  const from = React.useRef<{ x: number; time: number } | null>(null);
  const [pull, setPull] = React.useState(0);
  const { id, duration = 5000 } = entry;

  React.useEffect(() => measure(id, ref.current!.offsetHeight), [id, measure]);
  React.useEffect(() => {
    if (!duration || open || entry.leaving) return;
    const timer = window.setTimeout(() => dismiss(id), duration);
    return () => window.clearTimeout(timer);
  }, [id, duration, open, entry.leaving, dismiss]);

  const release = (event: React.PointerEvent) => {
    const start = from.current;
    from.current = null;
    if (!start) return;
    const speed = Math.abs(pull) / Math.max(1, event.timeStamp - start.time);
    if (Math.abs(pull) > 110 || (speed > 0.4 && Math.abs(pull) > 20)) dismiss(id, Math.sign(pull));
    else if (Math.abs(pull) < 5 && event.pointerType !== "mouse" && !(event.target as HTMLElement).closest("button")) onTap();
    setPull(0);
  };
  return (
    <li
      ref={ref}
      className="nv-tstack-item"
      role={entry.tone === "error" ? "alert" : "status"}
      data-tone={entry.tone}
      data-held={pull !== 0 || undefined}
      data-leaving={entry.leaving ? true : undefined}
      style={{ "--deep": index, "--offset": `${offset}px`, "--x": `${pull}px`, "--exit": entry.leaving, zIndex: 100 - index, opacity: index > 2 && !open ? 0 : undefined } as React.CSSProperties}
      onPointerDown={(event) => {
        if (event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
        from.current = { x: event.clientX, time: event.timeStamp };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => from.current && setPull(event.clientX - from.current.x)}
      onPointerUp={release}
      onPointerCancel={() => { from.current = null; setPull(0); }}
    >
      <i aria-hidden="true" />
      <div><strong>{entry.title}</strong>{entry.text ? <p>{entry.text}</p> : null}</div>
      {entry.action ? <button type="button" onClick={() => { entry.action!.onClick(); dismiss(id); }}>{entry.action.label}</button> : null}
      <button type="button" aria-label="Dismiss" onClick={() => dismiss(id)}>×</button>
    </li>
  );
}

export function useToastStack() {
  const push = React.useContext(StackContext);
  if (!push) throw new Error("useToastStack needs a <ToastStackProvider> above it.");
  return push;
}
