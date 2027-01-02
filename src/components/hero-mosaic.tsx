"use client";

import * as React from "react";
import { LinkButton } from "./button";

export interface HeroMosaicProps {
  headline: string;
  sub?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** Six or more, in any shape. */
  images: readonly { src: string; alt: string }[];
  /** Seconds for one column to go all the way round. */
  seconds?: number;
  as?: "h1" | "h2";
}

const css = `
.nv-mosaic { position: relative; container-type: inline-size; width: 100%; overflow: hidden; background: var(--novara-color-bg); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-mosaic-grid { display: grid; }
.nv-mosaic-text { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; padding: clamp(3rem, 8cqw, 5rem) var(--novara-gutter, 1.25rem) 2rem; }
.nv-mosaic-title { margin: 0; font: var(--novara-weight-display, 300) clamp(2.75rem, 7.4cqw, 5.5rem)/1.03 var(--novara-font-display); text-wrap: balance; }
.nv-mosaic-text p { max-width: 42ch; margin: 1.25rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); line-height: 1.6; text-wrap: pretty; }
.nv-mosaic-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.75rem; }
.nv-mosaic-wall { position: relative; height: 25rem; overflow: hidden; -webkit-mask: linear-gradient(transparent, black 16%, black 84%, transparent); mask: linear-gradient(transparent, black 16%, black 84%, transparent); }
.nv-mosaic-lean { position: absolute; inset: -18% -9%; display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(0.625rem, 1.4cqw, 1.125rem); transform: rotate(-8deg); }
.nv-mosaic-column { display: grid; gap: clamp(0.625rem, 1.4cqw, 1.125rem); align-content: start; animation: nv-mosaic-rise var(--time) linear infinite; }
.nv-mosaic-column:nth-child(2) { animation-direction: reverse; animation-duration: calc(var(--time) * 1.25); }
.nv-mosaic-column img { display: block; width: 100%; aspect-ratio: 4 / 5; border-radius: var(--novara-radius-lg); object-fit: cover; }
.nv-mosaic-column img:nth-child(odd) { aspect-ratio: 1; }
.nv-mosaic[data-stopped] .nv-mosaic-column { animation-play-state: paused; }
.nv-mosaic-stop { position: absolute; z-index: 2; right: var(--novara-gutter, 1.25rem); bottom: 1rem; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 0; border-radius: 50%; background: rgb(7 9 13 / 0.66); color: #fff; cursor: pointer; transition: background-color 180ms; }
.nv-mosaic-stop:hover { background: #07090d; }
.nv-mosaic-stop:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@keyframes nv-mosaic-rise { to { transform: translateY(calc(-50% - clamp(0.625rem, 1.4cqw, 1.125rem) / 2)); } }
@container (min-width: 52rem) {
  .nv-mosaic-grid { grid-template-columns: 1fr 1.05fr; min-height: min(46rem, 62cqw); }
  .nv-mosaic-text { padding-right: clamp(2rem, 4cqw, 4rem); padding-bottom: clamp(3rem, 8cqw, 5rem); }
  .nv-mosaic-wall { height: auto; }
}
@media (prefers-reduced-motion: reduce) { .nv-mosaic-column { animation: none; } .nv-mosaic-stop { display: none; } }`;

/** Words beside a leaning wall of photographs that never stops rolling past. For places, portfolios and anyone with good pictures. */
export function HeroMosaic({ headline, sub, primary, secondary, images, seconds = 48, as: Title = "h1" }: HeroMosaicProps) {
  const [stopped, setStopped] = React.useState(false);
  // Dealt out like cards, so neighbours are never the same picture.
  const columns = [0, 1, 2].map((column) => images.filter((_, index) => index % 3 === column)).map((column) => (column.length ? column : images));
  return (
    <section className="nv-mosaic" data-stopped={stopped || undefined} style={{ "--time": `${seconds}s` } as React.CSSProperties}>
      <style href="nv-hero-mosaic" precedence="novara">{css}</style>
      <div className="nv-mosaic-grid">
        <div className="nv-mosaic-text">
          <Title className="nv-mosaic-title">{headline}</Title>
          {sub ? <p>{sub}</p> : null}
          {primary || secondary ? (
            <div className="nv-mosaic-actions">
              {primary ? <LinkButton size="lg" href={primary.href}>{primary.label}</LinkButton> : null}
              {secondary ? <LinkButton size="lg" variant="secondary" href={secondary.href}>{secondary.label}</LinkButton> : null}
            </div>
          ) : null}
        </div>
        <div className="nv-mosaic-wall">
          <div className="nv-mosaic-lean">
            {columns.map((column, at) => {
              // Enough pictures to cover the wall, then the same again so the loop has no seam.
              const run = Array.from({ length: Math.ceil(4 / column.length) }, () => column).flat();
              const even = run.length % 2 ? [...run, ...column] : run;
              return <div key={at} className="nv-mosaic-column">{[...even, ...even].map((image, index) => <img key={index} src={image.src} alt={index < column.length && columns.length ? image.alt : ""} decoding="async" />)}</div>;
            })}
          </div>
        </div>
      </div>
      <button type="button" className="nv-mosaic-stop" aria-label={stopped ? "Play" : "Pause"} onClick={() => setStopped(!stopped)}><svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d={stopped ? "M3 1l9 6-9 6z" : "M2 1h3.5v12H2zM8.5 1H12v12H8.5z"} /></svg></button>
    </section>
  );
}
