"use client";

import * as React from "react";

export interface BentoItem {
  title: string;
  text: string;
  image?: { src: string; alt: string };
  /** Anything live to show instead of a picture. */
  art?: React.ReactNode;
  /** Columns taken up on a wide screen, out of six. */
  span?: 2 | 3 | 4 | 6;
  href?: string;
}

export interface BentoProps {
  items: readonly BentoItem[];
  headline?: string;
  intro?: string;
}

const css = `
.nv-bento { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-bento-title { max-width: 18ch; margin: 0; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.75rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-bento-intro { max-width: 52ch; margin: 0.875rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); line-height: 1.6; }
.nv-bento-grid { display: grid; gap: 0.75rem; margin: 0; padding: 0; list-style: none; }
:is(.nv-bento-title, .nv-bento-intro) + .nv-bento-grid { margin-top: 2rem; }
.nv-bento-cell { position: relative; display: flex; flex-direction: column; min-width: 0; overflow: hidden; border: 1px solid var(--novara-color-border); border-radius: calc(var(--novara-radius-lg) + 6px); background: var(--novara-color-surface); opacity: 0; transform: translateY(26px); transition: opacity 620ms calc(var(--n) * 70ms), transform 900ms calc(var(--n) * 70ms) var(--novara-ease), border-color 180ms; }
.nv-bento[data-seen] .nv-bento-cell, .nv-bento[data-plain] .nv-bento-cell { opacity: 1; transform: none; }
.nv-bento-cell:has(a):hover { border-color: var(--novara-color-accent); }
.nv-bento-art { position: relative; flex: 1; min-height: 11rem; overflow: hidden; }
.nv-bento-art > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 1100ms var(--novara-ease); }
.nv-bento-cell:hover .nv-bento-art > img { transform: scale(1.05); }
.nv-bento-text { padding: 1.125rem 1.25rem 1.25rem; }
.nv-bento-cell:not(:has(.nv-bento-art)) .nv-bento-text { display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 2.5rem; }
.nv-bento-text h3 { margin: 0; font: var(--novara-weight-title, 400) 1.375rem/1.25 var(--novara-font-display); }
.nv-bento-cell:not(:has(.nv-bento-art)) h3 { font-size: 1.875rem; font-weight: var(--novara-weight-display, 300); }
.nv-bento-text p { max-width: 48ch; margin: 0.375rem 0 0; color: var(--novara-color-textMuted); font-size: 0.9375rem; line-height: 1.55; }
.nv-bento-text a { color: inherit; text-decoration: none; }
.nv-bento-text a::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
.nv-bento-text a:focus-visible { outline: none; }
.nv-bento-cell:has(a:focus-visible) { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@container (min-width: 46rem) { .nv-bento-grid { grid-template-columns: repeat(6, 1fr); grid-auto-rows: minmax(20rem, auto); } .nv-bento-cell { grid-column: span var(--span); } }
@media (prefers-reduced-motion: reduce) { .nv-bento-cell { opacity: 1; transform: none; transition: none; } }`;

/** Features in tiles of different widths. Each tile can hold a photo, or something live. */
export function Bento({ items, headline, intro }: BentoProps) {
  const root = React.useRef<HTMLElement>(null);
  const [state, setState] = React.useState<"plain" | "waiting" | "seen">("plain");
  React.useEffect(() => {
    // Tiles start visible, so nothing is lost without JavaScript. Only ones still below the fold get hidden and brought in.
    if (root.current!.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setState("waiting");
    const watch = new IntersectionObserver(([entry]) => entry?.isIntersecting && (setState("seen"), watch.disconnect()), { threshold: 0.12 });
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, []);
  return (
    <section ref={root} className="nv-bento" data-plain={state === "plain" || undefined} data-seen={state === "seen" || undefined}>
      <style href="nv-bento" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-bento-title">{headline}</h2> : null}
      {intro ? <p className="nv-bento-intro">{intro}</p> : null}
      <ul className="nv-bento-grid">
        {items.map((item, index) => (
          <li key={item.title} className="nv-bento-cell" style={{ "--span": item.span ?? 2, "--n": index } as React.CSSProperties}>
            {item.art || item.image ? <div className="nv-bento-art">{item.art ?? <img src={item.image!.src} alt={item.image!.alt} loading="lazy" />}</div> : null}
            <div className="nv-bento-text"><h3>{item.href ? <a href={item.href}>{item.title}</a> : item.title}</h3><p>{item.text}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
