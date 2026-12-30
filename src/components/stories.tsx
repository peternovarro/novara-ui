"use client";

import * as React from "react";

export interface Story {
  src: string;
  alt: string;
  caption?: string;
}

export interface StoriesProps {
  stories: readonly Story[];
  /** Milliseconds each story stays up. */
  duration?: number;
  /** Names the group for screen readers. */
  label?: string;
  className?: string;
}

const css = `
.nv-stories { position: relative; overflow: hidden; aspect-ratio: 9 / 14; border-radius: var(--novara-radius-lg); background: #0b0e13; color: #fff; font-family: var(--novara-font-body); touch-action: pan-y; }
.nv-stories-slide { position: absolute; inset: 0; opacity: 0; transition: opacity 420ms; }
.nv-stories-slide[data-on] { opacity: 1; }
.nv-stories-slide img { display: block; width: 100%; height: 100%; object-fit: cover; }
.nv-stories-slide[data-on] img { animation: nv-stories-drift calc(var(--time) * 1.3) linear both; }
.nv-stories::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(rgb(0 0 0 / 0.5), transparent 24%, transparent 58%, rgb(0 0 0 / 0.72)); }
.nv-stories-bars { position: absolute; z-index: 2; inset: 0.75rem 3.25rem auto 0.75rem; display: flex; gap: 0.3rem; height: 1.75rem; align-items: center; }
.nv-stories-bar { flex: 1; height: 3px; overflow: hidden; border-radius: 2px; background: rgb(255 255 255 / 0.35); }
.nv-stories-bar i { display: block; height: 100%; background: #fff; transform: scaleX(0); transform-origin: left; }
.nv-stories-bar[data-seen] i { transform: none; }
.nv-stories-bar[data-on] i { animation: nv-stories-fill var(--time) linear both; }
.nv-stories[data-paused] :is(.nv-stories-bar i, img) { animation-play-state: paused; }
.nv-stories button { position: absolute; z-index: 1; padding: 0; border: 0; background: none; color: inherit; cursor: pointer; }
.nv-stories button:focus-visible { outline: 2px solid #fff; outline-offset: -4px; }
.nv-stories-side { inset: 0 auto 0 0; width: 35%; }
.nv-stories-side[data-next] { inset: 0 0 0 auto; width: 65%; }
.nv-stories .nv-stories-pause { z-index: 3; top: 0.75rem; right: 0.75rem; display: grid; place-items: center; width: 1.75rem; height: 1.75rem; }
.nv-stories-caption { position: absolute; z-index: 1; inset: auto 1.125rem 1.125rem; margin: 0; font-weight: 600; line-height: 1.45; pointer-events: none; }
@keyframes nv-stories-fill { to { transform: none; } }
@keyframes nv-stories-drift { from { transform: scale(1.09); } to { transform: none; } }
@media (prefers-reduced-motion: reduce) { .nv-stories-slide { transition: none; } .nv-stories-slide[data-on] img, .nv-stories-bar[data-on] i { animation: none; transform: none; } }`;

/** Full-frame photos with progress bars. Tap the right to go on, the left to go back. Holding or hovering pauses it. */
export function Stories({ stories, duration = 5000, label = "Stories", className = "" }: StoriesProps) {
  const [index, setIndex] = React.useState(0);
  const [stopped, setStopped] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const go = (step: number) => setIndex((now) => (now + step + stories.length) % stories.length);
  const current = stories[index];

  return (
    <div
      className={`nv-stories ${className}`}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      data-paused={stopped || held || undefined}
      style={{ "--time": `${duration}ms` } as React.CSSProperties}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
      onPointerDown={() => setHeld(true)}
      onPointerUp={(event) => event.pointerType !== "mouse" && setHeld(false)}
      onPointerCancel={() => setHeld(false)}
      onPointerLeave={() => setHeld(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(1);
        if (event.key === "ArrowLeft") go(-1);
      }}
    >
      <style href="nv-stories" precedence="novara">{css}</style>
      {stories.map((story, n) => (
        <div key={story.src} className="nv-stories-slide" data-on={n === index || undefined} aria-hidden={n !== index}>
          <img src={story.src} alt={story.alt} draggable={false} />
        </div>
      ))}
      <div className="nv-stories-bars" aria-hidden="true">
        {stories.map((story, n) => (
          <span key={story.src} className="nv-stories-bar" data-seen={n < index || undefined} data-on={n === index || undefined}>
            {/* The bar is the clock: when it fills, the next story comes up. */}
            <i onAnimationEnd={() => go(1)} />
          </span>
        ))}
      </div>
      <button type="button" className="nv-stories-side" aria-label="Previous story" onClick={() => go(-1)} />
      <button type="button" className="nv-stories-side" data-next aria-label="Next story" onClick={() => go(1)} />
      <button type="button" className="nv-stories-pause" aria-label={stopped ? "Play" : "Pause"} onClick={() => setStopped(!stopped)}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
          <path d={stopped ? "M3 1l10 6-10 6z" : "M2 1h3.5v12H2zM8.5 1H12v12H8.5z"} />
        </svg>
      </button>
      {current?.caption ? <p className="nv-stories-caption">{current.caption}</p> : null}
    </div>
  );
}
