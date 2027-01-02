"use client";

import * as React from "react";

export interface LetterProps {
  /** How it opens, such as Dear neighbours. */
  greeting: string;
  /** One paragraph each. Three or four is enough. */
  paragraphs: readonly string[];
  /** Who it is from. */
  from: { name: string; role?: string; photo?: { src: string; alt: string } };
  /** A picture of a real signature, on a clear background. Without one the name is written out by hand. */
  signature?: string;
  /** Added after the name, the way people do. */
  ps?: string;
}

const css = `
.nv-letter { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-letter-sheet { position: relative; box-sizing: border-box; max-width: 46rem; margin: 0 auto; padding: clamp(1.75rem, 8cqw, 5rem) clamp(1.375rem, 8cqw, 5.5rem) clamp(2rem, 7cqw, 4.5rem); border-radius: 3px; background: var(--novara-color-surface); box-shadow: 0 1px 2px rgb(0 0 0 / 0.16), 0 40px 70px -46px rgb(0 0 0 / 0.55); }
.nv-letter-photo { position: relative; float: right; width: clamp(7rem, 30cqw, 13rem); margin: -0.5rem -0.5rem 1rem 1.25rem; padding: 0.5rem 0.5rem 1.75rem; background: #fdfcf8; box-shadow: 0 2px 4px rgb(0 0 0 / 0.2), 0 18px 30px -18px rgb(0 0 0 / 0.55); rotate: 3.5deg; transition: rotate 620ms var(--novara-ease); }
.nv-letter-photo:hover { rotate: 0deg; }
.nv-letter-photo img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; }
/* The paper clip that holds the photograph on. */
.nv-letter-photo svg { position: absolute; top: -1.25rem; left: 22%; width: 1.25rem; height: 3.25rem; color: #8b949f; filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.35)); }
.nv-letter-hello { margin: 0 0 1.25rem; font: var(--novara-weight-display, 300) clamp(1.875rem, 6cqw, 3rem)/1.12 var(--novara-font-display); text-wrap: balance; }
.nv-letter-sheet p { margin: 0 0 1.25rem; font-size: clamp(1.0625rem, 2.6cqw, 1.1875rem); font-weight: 500; line-height: 1.75; text-wrap: pretty; }
.nv-letter-end { clear: both; padding-top: 0.5rem; }
.nv-letter-sign { display: block; width: fit-content; max-width: 100%; margin: 0 0 0.5rem -0.25rem; padding: 0 0.5rem 0.25rem 0.25rem; font: italic 400 clamp(2rem, 7cqw, 2.875rem)/1.35 "Snell Roundhand", "Segoe Script", "Bradley Hand", "Apple Chancery", "URW Chancery L", cursive; }
.nv-letter-sign img { display: block; width: auto; max-width: 100%; height: 5.5rem; }
[data-novara-theme="dark"] .nv-letter-sign img { filter: invert(1); }
.nv-letter-sign[data-wait] { clip-path: inset(0 100% 0 0); }
.nv-letter-sign { clip-path: inset(0 -1rem 0 0); transition: clip-path 1500ms cubic-bezier(0.5, 0.1, 0.3, 1); }
.nv-letter-end strong { display: block; line-height: 1.4; }
.nv-letter-end span { color: var(--novara-color-textMuted); font-weight: 500; }
.nv-letter-ps { margin: 1.5rem 0 0 !important; }
@media (prefers-reduced-motion: reduce) { .nv-letter * { transition: none !important; } }`;

/** A note from the person behind it, on paper, with their picture clipped to the corner. It is signed as it comes into view. */
export function Letter({ greeting, paragraphs, from, signature, ps }: LetterProps) {
  const sign = React.useRef<HTMLDivElement>(null);
  const [wait, setWait] = React.useState(false);
  React.useEffect(() => {
    const element = sign.current!;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || element.getBoundingClientRect().top < window.innerHeight) return;
    setWait(true);
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setWait(false);
      watch.disconnect();
    }, { threshold: 0.9 });
    watch.observe(element.parentElement!);
    return () => watch.disconnect();
  }, []);
  return (
    <section className="nv-letter" aria-label={`A letter from ${from.name}`}>
      <style href="nv-letter" precedence="novara">{css}</style>
      <div className="nv-letter-sheet">
        {from.photo ? (
          <div className="nv-letter-photo">
            <img {...from.photo} />
            <svg viewBox="0 0 20 52" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 15v25a5 5 0 0010 0V9A7 7 0 001.5 9v32" /></svg>
          </div>
        ) : null}
        <h2 className="nv-letter-hello">{greeting}</h2>
        {paragraphs.map((text) => <p key={text}>{text}</p>)}
        <div className="nv-letter-end">
          <div ref={sign} className="nv-letter-sign" data-wait={wait || undefined} aria-hidden="true">{signature ? <img src={signature} alt="" /> : from.name}</div>
          <strong>{from.name}</strong>
          {from.role ? <span>{from.role}</span> : null}
          {ps ? <p className="nv-letter-ps">PS. {ps}</p> : null}
        </div>
      </div>
    </section>
  );
}
