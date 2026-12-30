"use client";

import * as React from "react";

export interface RedactProps {
  children: React.ReactNode;
  /** Set this to control the bar yourself. Leave it out and the text clears when it scrolls into view. */
  revealed?: boolean;
  /** Milliseconds before the bar lifts. Stagger several in one paragraph. */
  delay?: number;
}

const css = `
.nv-redact {
  padding: 0.08em 0.12em; margin: 0 -0.12em; box-decoration-break: clone; -webkit-box-decoration-break: clone;
  background: linear-gradient(var(--novara-color-text), var(--novara-color-text)) no-repeat 100% 50% / 0% 100%;
  transition: background-size 620ms var(--novara-ease), color 300ms;
}
.nv-redact[data-covered] { color: transparent; background-size: 100% 100%; background-position: 0 50%; user-select: none; }
@media (prefers-reduced-motion: reduce) { .nv-redact { transition: none; } }`;

/** A visual effect only. The words stay in the page for screen readers and search, so never use it to hide a secret. */
export function Redact({ children, revealed, delay = 0 }: RedactProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [covered, setCovered] = React.useState(false);

  React.useEffect(() => {
    if (revealed !== undefined) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setCovered(true);
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(() => setCovered(false), 500 + delay);
      },
      { threshold: 1 },
    );
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [revealed, delay]);

  const hidden = revealed === undefined ? covered : !revealed;
  return (
    <>
      <style href="nv-redact" precedence="novara">{css}</style>
      <span ref={ref} className="nv-redact" data-covered={hidden || undefined} style={revealed === undefined ? undefined : { transitionDelay: `${delay}ms` }}>
        {children}
      </span>
    </>
  );
}
