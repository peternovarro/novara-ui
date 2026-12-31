"use client";

import * as React from "react";
import { LinkButton } from "./button";

export interface HeroReelProps {
  headline: string;
  sub?: string;
  primary?: { label: string; href: string };
  slides: readonly { src: string; alt: string; label: string }[];
  /** Milliseconds each picture stays up. */
  duration?: number;
  as?: "h1" | "h2";
}

const css = `
.nv-reel { position: relative; isolation: isolate; container-type: inline-size; display: flex; flex-direction: column; justify-content: flex-end; width: 100%; min-height: min(46rem, 88svh); overflow: hidden; background: #0b0e13; color: #fff; font-family: var(--novara-font-body); }
.nv-reel-frame { position: absolute; inset: 0; z-index: -2; opacity: 0; transition: opacity 1200ms; }
.nv-reel-frame[data-on] { opacity: 1; }
.nv-reel-frame img { width: 100%; height: 100%; object-fit: cover; }
.nv-reel-frame:is([data-on], [data-leaving]) img { animation: nv-reel-drift calc(var(--time) + 1400ms) linear both; }
.nv-reel::before { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, rgb(6 9 14 / 0.25), transparent 30%, rgb(6 9 14 / 0.82)); }
.nv-reel-text { padding: 6rem var(--novara-gutter, 1.25rem) 1.75rem; }
.nv-reel-title { max-width: 15ch; margin: 0; font: var(--novara-weight-display, 300) clamp(2.75rem, 8cqw, 6rem)/1 var(--novara-font-display); text-wrap: balance; }
.nv-reel-sub { max-width: 46ch; margin: 1rem 0 1.5rem; font-size: var(--novara-text-lg); line-height: 1.55; }
.nv-reel .nv-button[data-variant] { background: #fff; color: #10151d; }
.nv-reel .nv-button[data-variant]:hover { background: #dbe5ee; }
.nv-reel-index { display: flex; gap: 0.75rem; padding: 0 var(--novara-gutter, 1.25rem) 1.25rem; }
.nv-reel-index button { flex: 1; min-width: 0; min-height: 2.75rem; padding: 0.625rem 0 0; border: 0; background: linear-gradient(rgb(255 255 255 / 0.35), rgb(255 255 255 / 0.35)) no-repeat 0 0 / 100% 2px; color: inherit; font: 600 var(--novara-text-sm)/1.3 var(--novara-font-body); text-align: left; cursor: pointer; position: relative; }
.nv-reel-index button span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; opacity: 0.72; }
.nv-reel-index button:is(:hover, [aria-current]) span { opacity: 1; }
.nv-reel-index button i { position: absolute; top: 0; left: 0; width: 100%; height: 2px; background: #fff; transform: scaleX(0); transform-origin: left; }
.nv-reel-index button[aria-current] i { animation: nv-reel-fill var(--time) linear both; }
.nv-reel[data-paused] :is(i, img) { animation-play-state: paused; }
.nv-reel-index .nv-reel-pause { flex: none; display: grid; place-items: center; width: 2.75rem; padding: 0; background: none; }
.nv-reel-index button:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
@container (max-width: 34rem) {
  .nv-reel-index button > span { visibility: hidden; }
  .nv-reel-index button[aria-current] > span { overflow: visible; visibility: visible; }
}
@keyframes nv-reel-drift { from { transform: scale(1); } to { transform: scale(1.09); } }
@keyframes nv-reel-fill { to { transform: none; } }
@media (prefers-reduced-motion: reduce) { .nv-reel-frame { transition: none; } .nv-reel-frame img { animation: none !important; } .nv-reel-index button[aria-current] i { animation: none; transform: none; } }`;

/** Full-width photographs that fade into each other, with a labelled index to jump between them. */
export function HeroReel({ headline, sub, primary, slides, duration = 6000, as: Title = "h1" }: HeroReelProps) {
  const [{ at, before }, setState] = React.useState({ at: 0, before: -1 });
  const [paused, setPaused] = React.useState(false);
  const go = (next: number) => setState((now) => (next === now.at ? now : { at: next, before: now.at }));
  return (
    <section className="nv-reel" data-paused={paused || undefined} style={{ "--time": `${duration}ms` } as React.CSSProperties}>
      <style href="nv-hero-reel" precedence="novara">{css}</style>
      {slides.map((slide, index) => (
        <div key={slide.src} className="nv-reel-frame" data-on={index === at || undefined} data-leaving={index === before || undefined} aria-hidden={index !== at}>
          <img src={slide.src} alt={slide.alt} loading={index ? "lazy" : undefined} fetchPriority={index ? undefined : "high"} />
        </div>
      ))}
      <div className="nv-reel-text">
        <Title className="nv-reel-title">{headline}</Title>
        {sub ? <p className="nv-reel-sub">{sub}</p> : null}
        {primary ? <LinkButton size="lg" href={primary.href}>{primary.label}</LinkButton> : null}
      </div>
      <div className="nv-reel-index" role="group" aria-label="Choose a picture">
        {slides.map((slide, index) => (
          <button key={slide.src} type="button" aria-current={index === at || undefined} onClick={() => go(index)}>
            {/* The line is the clock: when it fills, the next picture comes up. */}
            <i aria-hidden="true" onAnimationEnd={() => go((at + 1) % slides.length)} /><span>{slide.label}</span>
          </button>
        ))}
        <button type="button" className="nv-reel-pause" aria-label={paused ? "Play" : "Pause"} onClick={() => setPaused(!paused)}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d={paused ? "M3 1l10 6-10 6z" : "M2 1h3.5v12H2zM8.5 1H12v12H8.5z"} /></svg>
        </button>
      </div>
    </section>
  );
}
