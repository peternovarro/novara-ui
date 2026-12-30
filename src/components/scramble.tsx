"use client";

import * as React from "react";

export interface ScrambleProps {
  /** Change this and the letters shuffle until they spell it. */
  children: string;
  /** Milliseconds for the whole change. */
  duration?: number;
  /** Characters to shuffle through. */
  glyphs?: string;
  /** Also shuffle when pointed at or tapped. */
  hover?: boolean;
  className?: string;
}

const css = `
.nv-scramble { display: inline-grid; }
.nv-scramble > span { grid-area: 1 / 1; white-space: pre-wrap; }
.nv-scramble-ghost { visibility: hidden; }
.nv-scramble i { font-style: normal; color: var(--novara-color-accent); }`;

/** Letters settle from left to right, like a code being cracked. */
export function Scramble({ children, duration = 900, glyphs = "ABCDEFGHKLMNPRSTUVXYZ0123456789#/+", hover = false, className = "" }: ScrambleProps) {
  const [frame, setFrame] = React.useState<{ done: string; loose: string }>({ done: children, loose: "" });
  const run = React.useRef(0);

  const play = React.useCallback(() => {
    cancelAnimationFrame(run.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setFrame({ done: children, loose: "" });
    let start = 0;
    let last = 0;
    const draw = (now: number) => {
      start ||= now;
      const settled = Math.floor(((now - start) / duration) * children.length);
      if (settled >= children.length) return setFrame({ done: children, loose: "" });
      if (now - last > 45) {
        last = now;
        // Only shuffle a few letters ahead. The rest wait as blanks.
        const loose = [...children.slice(settled, settled + 9)].map((letter) => (/\s/.test(letter) ? letter : glyphs[Math.floor(Math.random() * glyphs.length)])).join("");
        setFrame({ done: children.slice(0, settled), loose });
      }
      run.current = requestAnimationFrame(draw);
    };
    run.current = requestAnimationFrame(draw);
  }, [children, duration, glyphs]);

  React.useEffect(() => {
    play();
    return () => cancelAnimationFrame(run.current);
  }, [play]);
  return (
    <span className={`nv-scramble ${className}`} onPointerEnter={hover ? play : undefined}>
      <style href="nv-scramble" precedence="novara">{css}</style>
      <span className="nv-scramble-ghost">{children}</span>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{children}</span>
      <span aria-hidden="true">{frame.done}<i>{frame.loose}</i></span>
    </span>
  );
}
