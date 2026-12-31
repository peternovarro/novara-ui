"use client";

import * as React from "react";

export interface QuoteSpotlightProps {
  quotes: readonly { quote: string; name: string; role?: string; src?: string }[];
  label?: string;
}

const css = `
.nv-quote { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-quote-stack { display: grid; }
.nv-quote-item { grid-area: 1 / 1; margin: 0; visibility: hidden; opacity: 0; transition: opacity 260ms, visibility 260ms; }
.nv-quote-item[data-on] { visibility: visible; opacity: 1; }
.nv-quote-item blockquote { max-width: 26ch; margin: 0; font: var(--novara-weight-display, 300) clamp(1.625rem, 5.2cqw, 3.25rem)/1.2 var(--novara-font-display); text-wrap: pretty; }
.nv-quote-item[data-on] blockquote span { animation: nv-quote-word 700ms calc(120ms + var(--n) * 38ms) backwards; }
.nv-quote-by { display: flex; align-items: center; gap: 0.75rem; margin-top: 1.5rem; font-weight: 700; line-height: 1.4; }
.nv-quote-by img { width: 2.75rem; height: 2.75rem; border-radius: 50%; object-fit: cover; }
.nv-quote-by small { display: block; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 500; }
.nv-quote-keys { display: flex; gap: 0.5rem; margin-top: 1.75rem; }
.nv-quote-keys button { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 1px solid var(--novara-color-borderStrong); border-radius: 50%; background: none; color: inherit; cursor: pointer; transition: background-color 180ms, color 180ms; }
.nv-quote-keys button:hover { background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-quote-keys button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@keyframes nv-quote-word { from { opacity: 0; filter: blur(6px); } }
@media (prefers-reduced-motion: reduce) { .nv-quote-item[data-on] blockquote span { animation: none; } }`;

/** One quote at a time, set large, arriving word by word. It moves only when asked. */
export function QuoteSpotlight({ quotes, label = "What people say" }: QuoteSpotlightProps) {
  const [at, setAt] = React.useState(0);
  const go = (step: number) => setAt((at + step + quotes.length) % quotes.length);
  return (
    <section className="nv-quote" aria-roledescription="carousel" aria-label={label}>
      <style href="nv-quote-spotlight" precedence="novara">{css}</style>
      <div className="nv-quote-stack" aria-live="polite">
        {quotes.map((entry, index) => (
          <figure key={entry.name} className="nv-quote-item" data-on={index === at || undefined} aria-hidden={index !== at}>
            <blockquote>“{entry.quote.split(" ").map((word, n) => <React.Fragment key={n}><span style={{ "--n": n } as React.CSSProperties}>{word}</span>{n < entry.quote.split(" ").length - 1 ? " " : ""}</React.Fragment>)}”</blockquote>
            <figcaption className="nv-quote-by">{entry.src ? <img src={entry.src} alt="" /> : null}<span>{entry.name}{entry.role ? <small>{entry.role}</small> : null}</span></figcaption>
          </figure>
        ))}
      </div>
      {quotes.length > 1 ? (
        <div className="nv-quote-keys">
          <button type="button" aria-label="Previous quote" onClick={() => go(-1)}><svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M6 1L1 6l5 5M1 6h15" /></svg></button>
          <button type="button" aria-label="Next quote" onClick={() => go(1)}><svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M10 1l5 5-5 5M15 6H0" /></svg></button>
        </div>
      ) : null}
    </section>
  );
}
