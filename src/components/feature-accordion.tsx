"use client";

import * as React from "react";

export interface FeatureAccordionProps {
  headline?: string;
  /** Three to five. Each has its own picture. */
  items: readonly { title: string; text: string; image: { src: string; alt: string }; link?: { label: string; href: string } }[];
  /** Seconds on each before the next one opens. 0 leaves it to the reader. */
  seconds?: number;
}

const css = `
.nv-facc { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-facc > h2 { max-width: 18ch; margin: 0 0 clamp(1.75rem, 4cqw, 3rem); font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-facc-item h3 { margin: 0; }
.nv-facc-item button { position: relative; display: block; width: 100%; padding: 1.25rem 0; border: 0; background: none; color: var(--novara-color-textMuted); font: var(--novara-weight-title, 400) clamp(1.375rem, 3.4cqw, 1.875rem)/1.2 var(--novara-font-display); text-align: left; cursor: pointer; transition: color 260ms; }
.nv-facc-item button:is(:hover, [aria-expanded="true"]) { color: var(--novara-color-text); }
.nv-facc-item button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-facc-line { position: relative; display: block; height: 2px; overflow: hidden; background: var(--novara-color-border); }
.nv-facc-line i { position: absolute; inset: 0; background: var(--novara-color-accent); transform-origin: 0 50%; transform: scaleX(0); }
.nv-facc-item[data-open] .nv-facc-line i { transform: none; }
.nv-facc[data-auto] .nv-facc-item[data-open] .nv-facc-line i { animation: nv-facc-fill var(--seconds) linear both; }
.nv-facc[data-auto][data-hold] .nv-facc-line i { animation-play-state: paused !important; }
.nv-facc-more { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 520ms var(--novara-ease), visibility 520ms; }
.nv-facc-item[data-open] .nv-facc-more { grid-template-rows: 1fr; visibility: visible; }
.nv-facc-more > div { min-height: 0; overflow: hidden; }
.nv-facc-more p { max-width: 46ch; margin: 0; padding-bottom: 1.25rem; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-facc-more a { display: inline-flex; align-items: center; min-height: 2.75rem; margin: -0.75rem 0 1rem; color: inherit; font-weight: 700; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.3em; }
.nv-facc-more a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-facc-more img { display: block; width: 100%; aspect-ratio: 3 / 2; margin-bottom: 1.5rem; border-radius: var(--novara-radius-lg); object-fit: cover; }
.nv-facc-side { display: none; }
@container (min-width: 54rem) {
  .nv-facc-grid { display: grid; grid-template-columns: 5fr 6fr; gap: clamp(2.5rem, 6cqw, 6rem); align-items: center; }
  .nv-facc-list { min-height: var(--nv-facc-tall, 30rem); }
  .nv-facc-more img { display: none; }
  .nv-facc-side { position: relative; display: block; aspect-ratio: 1 / 1; max-height: 42rem; width: 100%; overflow: hidden; border-radius: calc(var(--novara-radius-lg) + 6px); }
  .nv-facc-side img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; clip-path: inset(100% 0 0); scale: 1.14; transition: clip-path 0s 900ms, scale 0s 900ms; }
  .nv-facc-side img[data-was] { clip-path: inset(0); scale: 1; }
  .nv-facc-side img[data-on] { z-index: 1; clip-path: inset(0); scale: 1; transition: clip-path 900ms var(--novara-ease), scale 1400ms var(--novara-ease); }
}
@keyframes nv-facc-fill { from { transform: scaleX(0); } to { transform: none; } }
@media (prefers-reduced-motion: reduce) { .nv-facc * { transition: none !important; } .nv-facc-line i { animation: none !important; } }`;

/** A list that opens one at a time with a picture to match. It moves on by itself until somebody takes over. */
export function FeatureAccordion({ headline, items, seconds = 7 }: FeatureAccordionProps) {
  const [[open, was], setOpen] = React.useState<readonly [number, number]>([0, -1]);
  const [auto, setAuto] = React.useState(seconds > 0);
  const [seen, setSeen] = React.useState(false);
  const [over, setOver] = React.useState(false);
  const root = React.useRef<HTMLElement>(null);
  const id = React.useId();
  React.useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setSeen(!!entry?.isIntersecting), { threshold: 0.35 });
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, []);
  const go = (to: number) => setOpen([to, open]);
  return (
    <section ref={root} className="nv-facc" aria-label={headline ?? "Features"} data-auto={(auto && items.length > 1) || undefined} data-hold={!seen || over || undefined} style={{ "--seconds": `${seconds}s` } as React.CSSProperties}>
      <style href="nv-feature-accordion" precedence="novara">{css}</style>
      {headline ? <h2>{headline}</h2> : null}
      <div className="nv-facc-grid" onPointerEnter={(event) => event.pointerType === "mouse" && setOver(true)} onPointerLeave={() => setOver(false)} onFocus={(event) => event.target.matches(":focus-visible") && setAuto(false)}>
        <div className="nv-facc-list">
          {items.map((item, index) => (
            <div key={item.title} className="nv-facc-item" data-open={index === open || undefined}>
              {/* The line filling up is the clock: when it is full, the next one opens. */}
              <span className="nv-facc-line"><i onAnimationEnd={() => go((index + 1) % items.length)} /></span>
              <h3>
                <button type="button" id={`${id}-t${index}`} aria-expanded={index === open} aria-controls={`${id}-p${index}`} onClick={() => { setAuto(false); if (index !== open) go(index); }}>{item.title}</button>
              </h3>
              <div className="nv-facc-more" id={`${id}-p${index}`} role="region" aria-labelledby={`${id}-t${index}`}>
                <div>
                  <p>{item.text}</p>
                  {item.link ? <a href={item.link.href}>{item.link.label}</a> : null}
                  <img src={item.image.src} alt={item.image.alt} loading="lazy" />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="nv-facc-side">{items.map((item, index) => <img key={item.title} src={item.image.src} alt={index === open ? item.image.alt : ""} loading="lazy" data-on={index === open || undefined} data-was={index === was || undefined} />)}</div>
      </div>
    </section>
  );
}
