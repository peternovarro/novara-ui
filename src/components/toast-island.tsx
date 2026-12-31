"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export interface IslandMessage {
  text: string;
  /** Which mark it shows, and whether it waits. */
  state?: "busy" | "done" | "failed" | "note";
  /** One button, such as undo. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds on screen. Busy messages stay until replaced. */
  duration?: number;
}

export interface Island {
  /** Shows a message, replacing whatever was there. */
  show: (message: IslandMessage) => void;
  /** Puts it away early. */
  hide: () => void;
  /** Follows a promise from start to finish. */
  track: <T>(work: Promise<T>, words: { busy: string; done: string; failed: string }) => Promise<T>;
}

const css = `
.nv-tisland { position: fixed; z-index: 118; top: calc(0.75rem + env(safe-area-inset-top, 0px)); left: 50%; display: flex; align-items: center; box-sizing: border-box; height: 2.875rem; max-width: calc(100vw - 2rem); overflow: hidden; border-radius: 1.5rem; background: #07090d; color: #fff; font: 600 var(--novara-text-sm)/1.2 var(--novara-font-body); box-shadow: 0 0 0 1px rgb(255 255 255 / 0.14), 0 20px 40px -18px rgb(0 0 0 / 0.7); transform: translate(-50%, 0); transition: width 560ms var(--novara-ease), transform 560ms var(--novara-ease), opacity 260ms; }
.nv-tisland[data-off] { opacity: 0; transform: translate(-50%, -4.5rem) scale(0.6); pointer-events: none; }
.nv-tisland-row { display: flex; align-items: center; gap: 0.625rem; width: max-content; max-width: calc(100vw - 2rem); box-sizing: border-box; padding: 0 1.125rem 0 0.875rem; animation: nv-tisland-row 420ms 80ms var(--novara-ease) backwards; }
.nv-tisland-row > span:nth-child(2) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.nv-tisland-mark { flex: none; position: relative; width: 1.25rem; height: 1.25rem; }
.nv-tisland-mark svg { display: block; width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; }
[data-state="busy"] .nv-tisland-mark svg { animation: nv-tisland-spin 800ms linear infinite; }
[data-state="done"] .nv-tisland-mark { color: hsl(152 60% 62%); }
[data-state="failed"] .nv-tisland-mark { color: hsl(8 88% 70%); }
[data-state="note"] .nv-tisland-mark { color: hsl(208 74% 72%); }
:is([data-state="done"], [data-state="failed"]) .nv-tisland-mark path { stroke-dasharray: 40; animation: nv-tisland-draw 520ms 160ms var(--novara-ease) backwards; }
.nv-tisland button { flex: none; height: 1.875rem; margin-right: -0.625rem; padding: 0 0.875rem; border: 0; border-radius: 1rem; background: rgb(255 255 255 / 0.16); color: inherit; font: inherit; font-weight: 700; cursor: pointer; }
.nv-tisland button:hover { background: rgb(255 255 255 / 0.3); }
.nv-tisland button:focus-visible { outline: 2px solid #fff; outline-offset: 1px; }
@keyframes nv-tisland-row { from { opacity: 0; filter: blur(4px); } }
@keyframes nv-tisland-spin { to { transform: rotate(1turn); } }
@keyframes nv-tisland-draw { from { stroke-dashoffset: 40; } }
@media (prefers-reduced-motion: reduce) { .nv-tisland, .nv-tisland * { transition-duration: 1ms !important; } .nv-tisland-row, .nv-tisland-mark path { animation: none !important; } }`;

const MARKS = { busy: "M12 3a9 9 0 019 9", done: "M5 12.5l4.5 4.5L19 7.5", failed: "M7 7l10 10M17 7L7 17", note: "M12 11v6M12 7v.01" };
const IslandContext = React.createContext<Island | null>(null);

/** One pill at the top of the screen that reshapes itself as things happen: saving, saved, or not. */
export function ToastIslandProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = React.useState<(IslandMessage & { id: number }) | null>(null);
  const [on, setOn] = React.useState(false);
  const [width, setWidth] = React.useState(48);
  const [mounted, setMounted] = React.useState(false);
  const row = React.useRef<HTMLDivElement>(null);
  const count = React.useRef(0);
  React.useEffect(() => setMounted(true), []);

  const island = React.useMemo<Island>(() => {
    const show = (next: IslandMessage) => {
      setMessage({ ...next, id: ++count.current });
      setOn(true);
    };
    return {
      show,
      hide: () => setOn(false),
      track: async (work, words) => {
        show({ text: words.busy, state: "busy" });
        try {
          const result = await work;
          show({ text: words.done, state: "done" });
          return result;
        } catch (error) {
          show({ text: words.failed, state: "failed" });
          throw error;
        }
      },
    };
  }, []);
  React.useEffect(() => {
    if (!message) return;
    setWidth(row.current?.offsetWidth ?? 48);
    if (message.state === "busy") return;
    const timer = window.setTimeout(() => setOn(false), message.duration ?? (message.action ? 6000 : 2800));
    return () => window.clearTimeout(timer);
  }, [message]);

  const state = message?.state ?? "note";
  return (
    <IslandContext.Provider value={island}>
      {children}
      {mounted ? createPortal(
        <div className="nv-tisland" data-off={!on || undefined} data-state={state} style={{ width }} role={state === "failed" ? "alert" : "status"} inert={!on}>
          <style href="nv-toast-island" precedence="novara">{css}</style>
          {message ? (
            <div ref={row} key={message.id} className="nv-tisland-row">
              <span className="nv-tisland-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={MARKS[state]} /></svg></span>
              <span>{message.text}</span>
              {message.action ? <button type="button" onClick={() => { setOn(false); message.action!.onClick(); }}>{message.action.label}</button> : null}
            </div>
          ) : null}
        </div>,
        document.body,
      ) : null}
    </IslandContext.Provider>
  );
}

export function useToastIsland() {
  const island = React.useContext(IslandContext);
  if (!island) throw new Error("useToastIsland needs a <ToastIslandProvider> above it.");
  return island;
}
