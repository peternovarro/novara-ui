"use client";

import * as React from "react";

export interface ScrollHighlightProps {
  children: string;
  as?: "p" | "h2" | "blockquote";
  className?: string;
}

const css = `
.nv-slight { margin: 0; color: var(--novara-color-text); font: var(--novara-weight-display, 300) clamp(1.625rem, 4.5vw, 3.25rem)/1.28 var(--novara-font-display); text-wrap: pretty; }
.nv-slight span { opacity: calc(0.2 + 0.8 * clamp(0, (var(--p, 1) * (var(--of) + 4) - var(--n)) / 4, 1)); }
@media (prefers-reduced-motion: reduce) { .nv-slight span { opacity: 1; } }`;

/** A paragraph that lights up word by word at the pace you scroll. */
export function ScrollHighlight({ children, as: Element = "p", className = "" }: ScrollHighlightProps) {
  const ref = React.useRef<HTMLElement>(null);
  const words = children.split(" ");
  React.useEffect(() => {
    const element = ref.current!;
    let queued = 0;
    // Measure against whichever box scrolls: the page, or a panel inside it.
    let box: HTMLElement | null = element.parentElement;
    while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    const read = () => {
      queued = 0;
      const text = element.getBoundingClientRect();
      const inner = box && box !== document.body && box !== document.documentElement ? box.getBoundingClientRect() : { top: 0, height: window.innerHeight };
      const from = inner.top + inner.height * 0.86;
      const to = inner.top + inner.height * 0.42;
      element.style.setProperty("--p", String(Math.min(1, Math.max(0, (from - text.top) / (from - to + text.height * 0.6)))));
    };
    const queue = () => (queued ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", queue, { passive: true, capture: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", queue, { capture: true });
      window.removeEventListener("resize", queue);
    };
  }, [children]);
  return React.createElement(
    Element,
    { ref, className: `nv-slight ${className}`, style: { "--of": words.length } as React.CSSProperties },
    <style key="css" href="nv-scroll-highlight" precedence="novara">{css}</style>,
    ...words.map((word, index) => <React.Fragment key={index}><span style={{ "--n": index } as React.CSSProperties}>{word}</span>{index < words.length - 1 ? " " : ""}</React.Fragment>),
  );
}
