"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export type ToastTone = "info" | "success" | "error";

export interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: ToastTone;
}

export interface ToastOptions {
  message: string;
  tone?: ToastTone;
  /** For example, an undo button. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds on screen. Pass 0 to keep it until dismissed. */
  duration?: number;
}

const css = `
.nv-toast {
  --tone: var(--novara-color-accent);
  position: relative; display: flex; align-items: center; gap: 0.75rem; box-sizing: border-box; width: 100%; overflow: hidden;
  padding: 0.875rem 1rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md);
  background: var(--novara-color-surface); color: var(--novara-color-text);
  font: 500 var(--novara-text-sm)/1.45 var(--novara-font-body);
}
.nv-toast[data-tone="success"] { --tone: var(--novara-color-success); }
.nv-toast[data-tone="error"] { --tone: var(--novara-color-danger); }
.nv-toast::before { content: ""; flex: none; width: 0.6rem; height: 0.6rem; border-radius: 50%; background: var(--tone); }
.nv-toast[data-tone="error"]::before { border-radius: 1px; transform: rotate(45deg); }
.nv-toast-message { flex: 1; }
.nv-toast button { min-height: 1.75rem; padding: 0 0.5rem; border: 0; border-radius: 4px; background: none; color: inherit; font: inherit; font-weight: 700; cursor: pointer; }
.nv-toast button:hover { background: color-mix(in oklab, currentColor 12%, transparent); }
.nv-toast button:focus-visible { outline: 2px solid var(--novara-color-accent); }
.nv-toast-timer { position: absolute; inset: auto 0 0; height: 2px; background: var(--tone); transform-origin: left; animation: nv-toast-timer linear forwards; }
.nv-toast-region { display: flex; flex-direction: column; gap: 0.5rem; }
.nv-toaster { position: fixed; z-index: 110; right: 1rem; bottom: calc(1rem + env(safe-area-inset-bottom, 0px)); width: min(24rem, calc(100vw - 2rem)); }
.nv-toaster .nv-toast { box-shadow: 0 20px 40px -20px rgb(0 0 0 / 0.6); animation: nv-toast-in 420ms var(--novara-ease); }
.nv-toaster:is(:hover, :focus-within) .nv-toast-timer { animation-play-state: paused; }
@keyframes nv-toast-timer { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@keyframes nv-toast-in { from { opacity: 0; transform: translateY(24px); } }
@media (prefers-reduced-motion: reduce) { .nv-toaster .nv-toast { animation: none; } .nv-toast-timer { opacity: 0; } }`;

/** One message, placed wherever you render it. */
export function Toast({ tone = "info", className = "", children, ...rest }: ToastProps) {
  return (
    <>
      <style href="nv-toast" precedence="novara">{css}</style>
      <div {...rest} className={`nv-toast ${className}`} data-tone={tone} role={tone === "error" ? "alert" : "status"}>
        {children}
      </div>
    </>
  );
}

export function ToastRegion({ children, label = "Notifications", className = "" }: { children?: React.ReactNode; label?: string; className?: string }) {
  return <div className={`nv-toast-region ${className}`} role="region" aria-label={label}>{children}</div>;
}

type Entry = ToastOptions & { id: number };
const ToastContext = React.createContext<((options: ToastOptions) => void) | null>(null);

/** Wrap your app once, then call useToast() anywhere inside it. */
export function ToastProvider({ children, max = 3 }: { children: React.ReactNode; max?: number }) {
  const [entries, setEntries] = React.useState<Entry[]>([]);
  const [mounted, setMounted] = React.useState(false);
  const nextId = React.useRef(0);
  React.useEffect(() => setMounted(true), []);

  const push = React.useCallback(
    (options: ToastOptions) => setEntries((list) => [...list, { ...options, id: ++nextId.current }].slice(-max)),
    [max],
  );
  const dismiss = (id: number) => setEntries((list) => list.filter((entry) => entry.id !== id));

  return (
    <ToastContext.Provider value={push}>
      {children}
      {mounted
        ? createPortal(
            <ToastRegion className="nv-toaster">
              {entries.map(({ id, message, tone, action, duration = 5000 }) => (
                <Toast key={id} tone={tone}>
                  <span className="nv-toast-message">{message}</span>
                  {action ? (
                    <button type="button" onClick={() => { action.onClick(); dismiss(id); }}>{action.label}</button>
                  ) : null}
                  <button type="button" aria-label="Dismiss" onClick={() => dismiss(id)}>×</button>
                  {duration > 0 ? (
                    // The bar is the timer, so pausing it on hover pauses the dismissal too.
                    <span className="nv-toast-timer" style={{ animationDuration: `${duration}ms` }} onAnimationEnd={() => dismiss(id)} />
                  ) : null}
                </Toast>
              ))}
            </ToastRegion>,
            document.body,
          )
        : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const push = React.useContext(ToastContext);
  if (!push) throw new Error("useToast needs a <ToastProvider> above it.");
  return push;
}
