"use client";

import * as React from "react";

export interface OfflineNoticeProps {
  /** Said while there is no connection. */
  lost?: string;
  /** Said for a moment when it returns. */
  back?: string;
  /** How many changes are waiting to be sent. */
  waiting?: number;
  /** Which edge of the screen it slides in from. */
  side?: "top" | "bottom";
  /** Sits where you put it, always showing, instead of sliding in from the edge. For previews. */
  inline?: boolean;
  /** Set this if you know better than the browser, for example when your own server stops answering. */
  online?: boolean;
}

const css = `
.nv-offline { z-index: 105; display: flex; align-items: center; justify-content: center; gap: 0.875rem; box-sizing: border-box; width: 100%; min-height: 3.25rem; padding: 0.625rem var(--novara-gutter, 1.25rem); background: var(--novara-color-text); color: var(--novara-color-bg); font: 600 1rem/1.4 var(--novara-font-body); text-wrap: balance; }
.nv-offline:not([data-inline]) { position: fixed; right: 0; left: 0; transition: transform 460ms var(--novara-ease); }
.nv-offline[data-side="top"] { top: 0; padding-top: calc(0.625rem + env(safe-area-inset-top, 0px)); transform: translateY(-101%); }
.nv-offline[data-side="bottom"] { bottom: 0; padding-bottom: calc(0.625rem + env(safe-area-inset-bottom, 0px)); transform: translateY(101%); }
.nv-offline:is([data-on], [data-inline]) { transform: none; }
.nv-offline svg { flex: none; width: 2rem; height: 1.75rem; overflow: visible; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.nv-offline-wave { opacity: 0.25; }
.nv-offline[data-state="lost"] .nv-offline-wave { animation: nv-offline-search 2.1s infinite; animation-delay: calc(var(--n) * 260ms); }
.nv-offline[data-state="back"] .nv-offline-wave { opacity: 1; transition: opacity 260ms calc(var(--n) * 140ms); }
.nv-offline b { font-weight: 600; opacity: 0.72; white-space: nowrap; }
@keyframes nv-offline-search { 0%, 60%, 100% { opacity: 0.2; } 22% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .nv-offline, .nv-offline * { animation: none !important; transition-duration: 1ms !important; } }`;

const subscribe = (tell: () => void) => {
  window.addEventListener("online", tell);
  window.addEventListener("offline", tell);
  return () => {
    window.removeEventListener("online", tell);
    window.removeEventListener("offline", tell);
  };
};

/** Says when the connection drops and when it is back, so nobody types into a page that has stopped listening. */
export function OfflineNotice({ lost = "No connection. Keep going, we will send it when you are back.", back = "You are back online", waiting = 0, side = "bottom", inline = false, online }: OfflineNoticeProps) {
  const browser = React.useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const up = online ?? browser;
  const was = React.useRef(up);
  const [returned, setReturned] = React.useState(false);
  React.useEffect(() => {
    if (was.current === up) return;
    was.current = up;
    setReturned(up);
    if (!up) return;
    const timer = window.setTimeout(() => setReturned(false), 3200);
    return () => window.clearTimeout(timer);
  }, [up]);

  const on = !up || returned;
  const text = up ? back : lost;
  return (
    <div className="nv-offline" role="status" data-state={up ? "back" : "lost"} data-side={side} data-inline={inline || undefined} data-on={on || undefined}>
      <style href="nv-offline-notice" precedence="novara">{css}</style>
      {on || inline ? (
        <>
          <svg viewBox="0 0 32 28" aria-hidden="true">
            <path d="M16 12v14M11 26h10" /><circle cx="16" cy="9" r="2.5" />
            {[0, 1].map((n) => <path key={n} className="nv-offline-wave" style={{ "--n": n } as React.CSSProperties} d={n ? "M7.5 1.5a12 12 0 000 15M24.5 1.5a12 12 0 010 15" : "M11 4.5a7 7 0 000 9M21 4.5a7 7 0 010 9"} />)}
          </svg>
          <span>{text}{!up && waiting > 0 ? <> <b>{waiting} waiting</b></> : null}</span>
        </>
      ) : null}
    </div>
  );
}
