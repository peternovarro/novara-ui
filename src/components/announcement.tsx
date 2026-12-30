"use client";

import * as React from "react";

export interface AnnouncementProps {
  messages: readonly { text: string; href?: string; link?: string }[];
  /** Milliseconds each message stays up. */
  interval?: number;
  /** Remembers the dismissal in this browser under this key. */
  storageKey?: string;
  className?: string;
}

const css = `
.nv-announce { display: grid; grid-template-rows: 1fr; width: 100%; background: var(--novara-color-accent); color: var(--novara-color-bg); font: 700 var(--novara-text-sm)/1.4 var(--novara-font-body); transition: grid-template-rows 420ms var(--novara-ease); }
.nv-announce[data-gone] { grid-template-rows: 0fr; }
.nv-announce-clip { min-height: 0; overflow: hidden; }
.nv-announce-row { display: grid; grid-template-columns: 2.5rem 1fr 2.5rem; align-items: center; min-height: 2.75rem; }
.nv-announce-lines { display: grid; overflow: hidden; }
.nv-announce-line { grid-area: 1 / 1; padding: 0.375rem 0; text-align: center; opacity: 0; visibility: hidden; transform: translateY(100%); transition: transform 620ms var(--novara-ease), opacity 320ms, visibility 620ms; }
.nv-announce-line[data-past] { transform: translateY(-100%); }
.nv-announce-line[data-on] { opacity: 1; visibility: visible; transform: none; }
.nv-announce a { margin-left: 0.5rem; color: inherit; text-underline-offset: 0.2em; }
.nv-announce button { width: 2.5rem; height: 2.75rem; padding: 0; border: 0; background: none; color: inherit; font: 500 1.25rem/1 var(--novara-font-body); cursor: pointer; grid-column: 3; }
.nv-announce :is(a, button):focus-visible { outline: 2px solid currentColor; outline-offset: -3px; }
@media (prefers-reduced-motion: reduce) { .nv-announce, .nv-announce-line { transition: none; } }`;

/** A strip above the header. Several messages take turns, and pause while someone is reading. */
export function Announcement({ messages, interval = 5000, storageKey, className = "" }: AnnouncementProps) {
  const [at, setAt] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const [gone, setGone] = React.useState(false);

  React.useEffect(() => {
    try {
      if (storageKey && localStorage.getItem(storageKey)) setGone(true);
    } catch {
      // Storage can be blocked. The strip simply shows again next time.
    }
  }, [storageKey]);
  React.useEffect(() => {
    if (held || gone || messages.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setAt((now) => (now + 1) % messages.length), interval);
    return () => window.clearInterval(timer);
  }, [held, gone, interval, messages.length]);

  const dismiss = () => {
    setGone(true);
    try {
      if (storageKey) localStorage.setItem(storageKey, "1");
    } catch {
      // As above.
    }
  };
  return (
    <aside className={`nv-announce ${className}`} aria-label="Announcement" data-gone={gone || undefined} inert={gone} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <style href="nv-announcement" precedence="novara">{css}</style>
      <div className="nv-announce-clip">
        <div className="nv-announce-row">
          <div className="nv-announce-lines" style={{ gridColumn: 2 }}>
            {messages.map((message, index) => (
              <div key={message.text} className="nv-announce-line" data-on={index === at || undefined} data-past={index === (at - 1 + messages.length) % messages.length && index !== at ? true : undefined} aria-hidden={index !== at}>
                {message.text}{message.href ? <a href={message.href}>{message.link ?? "Find out more"}</a> : null}
              </div>
            ))}
          </div>
          <button type="button" aria-label="Dismiss announcement" onClick={dismiss}>×</button>
        </div>
      </div>
    </aside>
  );
}
