"use client";

import * as React from "react";

export interface TextRevealProps {
  children: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** Rise by the word or by the letter. */
  by?: "word" | "letter";
  /** Milliseconds between one piece and the next. */
  stagger?: number;
  className?: string;
  /** Inline styles, such as a size. */
  style?: React.CSSProperties;
}

const css = `
.nv-treveal-clip { display: inline-block; overflow: hidden; vertical-align: top; padding: 0.08em 0.04em 0.16em; margin: -0.08em -0.04em -0.16em; }
.nv-treveal-clip i { display: inline-block; font-style: inherit; white-space: pre; }
.nv-treveal[data-wait] i { transform: translateY(120%) rotate(5deg); }
.nv-treveal[data-go] i { transition: transform 1000ms calc(var(--n) * var(--gap)) var(--novara-ease); }`;

/** Words climb out of their own line the first time they are seen. Without JavaScript they are simply there. */
export function TextReveal({ children, as: Element = "p", by = "word", stagger = by === "word" ? 60 : 22, className = "", style }: TextRevealProps) {
  const ref = React.useRef<HTMLElement>(null);
  const [state, setState] = React.useState<"plain" | "wait" | "go">("plain");
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setState("wait");
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      watch.disconnect();
      requestAnimationFrame(() => requestAnimationFrame(() => setState("go")));
    }, { threshold: 0.4 });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, [children]);
  let n = 0;
  const words = children.split(" ");
  return React.createElement(
    Element,
    { ref, className: `nv-treveal ${className}`, "data-wait": state === "wait" || undefined, "data-go": state === "go" || undefined, style: { ...style, "--gap": `${stagger}ms` } as React.CSSProperties },
    <style key="css" href="nv-text-reveal" precedence="novara">{css}</style>,
    <span key="sr" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{children}</span>,
    <span key="words" aria-hidden="true">
      {words.map((word, index) => (
        <React.Fragment key={index}>
          <span className="nv-treveal-clip">{(by === "word" ? [word] : [...word]).map((piece, at) => <i key={at} style={{ "--n": n++ } as React.CSSProperties}>{piece}</i>)}</span>
          {index < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </span>,
  );
}
