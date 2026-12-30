"use client";

import * as React from "react";

export interface TypewriterProps {
  /** Typed one after another. The last one stays. */
  lines: readonly string[];
  /** Milliseconds per key, on average. */
  speed?: number;
  /** Milliseconds a finished line waits before it is rubbed out. */
  hold?: number;
  /** Start again after the last line. */
  loop?: boolean;
  className?: string;
}

const css = `
.nv-type { display: inline-grid; white-space: pre-wrap; }
.nv-type > span { grid-area: 1 / 1; }
.nv-type-ghost { visibility: hidden; }
.nv-type-caret { display: inline-block; width: 0.09em; height: 0.95em; margin-left: 0.06em; vertical-align: -0.12em; background: var(--novara-color-accent); animation: nv-type-blink 1.05s steps(1) infinite; }
.nv-type-caret[data-busy] { animation: none; }
@keyframes nv-type-blink { 50% { opacity: 0; } }`;

/** Types at an uneven, human pace and keeps what two lines share instead of rubbing out everything. */
export function Typewriter({ lines, speed = 62, hold = 1700, loop = false, className = "" }: TypewriterProps) {
  const [text, setText] = React.useState(lines[0] ?? "");
  const [busy, setBusy] = React.useState(false);
  const root = React.useRef<HTMLSpanElement>(null);
  const joined = lines.join("\n");

  React.useEffect(() => {
    const list = joined.split("\n");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setText(list[list.length - 1]!);
    let timer = 0;
    let line = 0;
    let shown = "";
    setText("");
    const step = () => {
      const target = list[line]!;
      let wait = speed * (0.55 + Math.random() * 0.9);
      if (target.startsWith(shown)) {
        if (shown === target) {
          setBusy(false);
          if (line === list.length - 1 && !loop) return;
          line = (line + 1) % list.length;
          timer = window.setTimeout(step, hold);
          return;
        }
        shown = target.slice(0, shown.length + 1);
        // People pause after punctuation.
        if (/[,.!?]$/.test(shown)) wait += 260;
      } else {
        shown = shown.slice(0, -1);
        wait = speed * 0.45;
      }
      setBusy(true);
      setText(shown);
      timer = window.setTimeout(step, wait);
    };
    const watch = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry?.isIntersecting) timer = window.setTimeout(step, 350);
    });
    watch.observe(root.current!);
    return () => {
      watch.disconnect();
      window.clearTimeout(timer);
    };
  }, [joined, speed, hold, loop]);

  const longest = lines.reduce((long, line) => (line.length > long.length ? line : long), "");
  return (
    <span ref={root} className={`nv-type ${className}`}>
      <style href="nv-typewriter" precedence="novara">{css}</style>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{lines[lines.length - 1]}</span>
      {/* Holds the space of the longest line, so nothing below it jumps. */}
      <span className="nv-type-ghost" aria-hidden="true">{longest} </span>
      <span aria-hidden="true">{text}<i className="nv-type-caret" data-busy={busy || undefined} /></span>
    </span>
  );
}
