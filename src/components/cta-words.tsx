"use client";

import * as React from "react";

export interface CtaWordsProps {
  /** Two to four words, such as Book a table. */
  words: string;
  href: string;
  /** A sentence underneath. */
  note?: string;
  /** Your router's link component. */
  linkAs?: React.ElementType;
}

const css = `
.nv-ctaw { container-type: inline-size; width: 100%; overflow: hidden; background: var(--novara-color-accent); color: var(--novara-color-bg); font-family: var(--novara-font-body); }
.nv-ctaw a { display: block; padding: clamp(2rem, 5cqw, 4rem) 0; color: inherit; text-decoration: none; }
.nv-ctaw a:focus-visible { outline: 3px solid var(--novara-color-bg); outline-offset: -8px; }
.nv-ctaw-row { display: flex; width: max-content; font: var(--novara-weight-display, 300) clamp(4rem, 17cqw, 15rem)/1.12 var(--novara-font-display); letter-spacing: -0.02em; white-space: pre; transform: translate3d(calc(var(--way) * var(--go, 0) * 22cqw + var(--start)), 0, 0); }
.nv-ctaw-row + .nv-ctaw-row { color: transparent; -webkit-text-stroke: 1.5px var(--novara-color-bg); }
.nv-ctaw-row span { display: inline-flex; align-items: center; transition: color 360ms; }
.nv-ctaw-row svg { width: 0.62em; height: 0.62em; margin: 0 0.28em; stroke: var(--novara-color-bg); transition: transform 620ms var(--novara-ease); }
@media (hover: hover) {
  .nv-ctaw a:hover .nv-ctaw-row span { color: transparent; -webkit-text-stroke: 1.5px var(--novara-color-bg); }
  .nv-ctaw a:hover .nv-ctaw-row + .nv-ctaw-row span { color: var(--novara-color-bg); }
  .nv-ctaw a:hover svg { transform: rotate(45deg); }
}
.nv-ctaw-note { max-width: 46ch; margin: clamp(1rem, 2.5cqw, 2rem) 0 0; padding: 0 var(--novara-gutter, 1.25rem); font-size: clamp(1.0625rem, 1.8cqw, 1.25rem); font-weight: 600; line-height: 1.5; text-wrap: pretty; }
.nv-ctaw-read { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .nv-ctaw * { transition: none !important; } }`;

/** One link the width of the page. The words slide past each other as you scroll, and swap ink when you point at them. */
export function CtaWords({ words, href, note, linkAs: Link = "a" }: CtaWordsProps) {
  const root = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const element = root.current!;
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      // 0 as it enters at the bottom of the window, 1 as it leaves at the top.
      element.style.setProperty("--go", Math.min(1, Math.max(0, 1 - (box.top + box.height) / (window.innerHeight + box.height))).toFixed(4));
    };
    const ask = () => (frame ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", ask, { passive: true, capture: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask, { capture: true });
      window.removeEventListener("resize", ask);
    };
  }, []);
  // Enough copies to reach across a wide screen whatever the length of the words.
  const copies = Math.max(3, Math.ceil(44 / (words.length + 3)) + 1);
  return (
    <section ref={root} className="nv-ctaw" aria-label={words}>
      <style href="nv-cta-words" precedence="novara">{css}</style>
      <Link href={href}>
        <span className="nv-ctaw-read">{words}. </span>
        {[-1, 1].map((way) => (
          <div key={way} className="nv-ctaw-row" aria-hidden="true" style={{ "--way": way, "--start": way < 0 ? "4cqw" : "-34cqw" } as React.CSSProperties}>
            {Array.from({ length: copies }, (_, index) => (
              <span key={index}>
                {words}
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"><path d="M6 18L18 6M8 6h10v10" /></svg>
              </span>
            ))}
          </div>
        ))}
        {note ? <p className="nv-ctaw-note">{note}</p> : null}
      </Link>
    </section>
  );
}
