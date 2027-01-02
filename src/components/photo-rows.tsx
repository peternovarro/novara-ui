"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { PhotoViewer } from "./lightbox";

export interface PhotoRowsProps {
  headline?: string;
  text?: string;
  /** width and height are the picture's own, in pixels. They keep every picture its own shape. */
  photos: readonly { src: string; alt: string; width: number; height: number; caption?: string; /** Smaller file for the rows. */ thumb?: string }[];
  /** About how tall a row is on a wide screen, in pixels. Each one grows or shrinks a little to fill its line. */
  rowHeight?: number;
}

const css = `
.nv-rows { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-rows h2 { margin: 0; font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-rows-text { max-width: 46ch; margin: 1rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
/* Which pictures share a row is worked out beforehand for four widths of page, so nothing moves when they arrive. */
.nv-rows-list { --gap: 0.5rem; display: flex; flex-wrap: wrap; gap: var(--gap); margin: 0; padding: 0; list-style: none; }
.nv-rows-list li { --share: var(--a); --gaps: var(--ag); flex: none; width: calc((100% - var(--gaps) * var(--gap)) * var(--share) - 0.05px); }
@container (min-width: 30rem) { .nv-rows-list li { --share: var(--b); --gaps: var(--bg); } }
@container (min-width: 48rem) { .nv-rows-list li { --share: var(--c); --gaps: var(--cg); } }
@container (min-width: 72rem) { .nv-rows-list li { --share: var(--d); --gaps: var(--dg); } }
:is(.nv-rows h2, .nv-rows-text) + .nv-rows-list { margin-top: clamp(1.5rem, 4cqw, 3rem); }
.nv-rows-list button { position: relative; display: block; width: 100%; padding: 0; overflow: hidden; border: 0; border-radius: var(--novara-radius-md); background: color-mix(in oklab, var(--novara-color-text) 10%, transparent); color: #fff; font: inherit; text-align: left; cursor: zoom-in; }
.nv-rows-list img { display: block; width: 100%; height: auto; aspect-ratio: var(--shape); object-fit: cover; transition: scale 900ms var(--novara-ease); }
.nv-rows-list button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-rows-list span { position: absolute; inset: auto 0 0; padding: 2.5rem 1rem 0.875rem; background: linear-gradient(transparent, rgb(6 9 14 / 0.82)); font-weight: 600; line-height: 1.4; opacity: 0; transition: opacity 260ms; }
@media (hover: hover) { .nv-rows-list button:hover img { scale: 1.035; } .nv-rows-list button:hover span { opacity: 1; } }
.nv-rows-list button:focus-visible span { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .nv-rows-list img { transition: none; } }`;

/** Splits pictures into rows that come as near as they can to being reach times as wide as they are tall. Gives the share of its row that each one takes. */
export function fillRows(shapes: readonly number[], reach: number) {
  // best[n] is the neatest way to set out the first n of them.
  const best: { cost: number; from: number }[] = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= shapes.length; end++) {
    best[end] = { cost: Infinity, from: 0 };
    let wide = 0;
    for (let from = end - 1; from >= 0; from--) {
      wide += shapes[from]!;
      const cost = best[from]!.cost + Math.log(wide / reach) ** 2;
      if (cost < best[end]!.cost) best[end] = { cost, from };
    }
  }
  const shares: { share: number; gaps: number }[] = [];
  for (let end = shapes.length; end > 0; end = best[end]!.from) {
    const row = shapes.slice(best[end]!.from, end);
    const wide = row.reduce((sum, shape) => sum + shape, 0);
    shares.unshift(...row.map((shape) => ({ share: shape / wide, gaps: row.length - 1 })));
  }
  return shares;
}

/** Widths of page the rows are worked out for, and how much of the full height they have on each. */
const PAGES = [["a", 350, 0.62], ["b", 620, 0.72], ["c", 940, 0.85], ["d", 1240, 1]] as const;

/** A wall of photographs in full rows, where nothing is cropped. Press one to see it large. */
export function PhotoRows({ headline, text, photos, rowHeight = 290 }: PhotoRowsProps) {
  const [open, setOpen] = React.useState<number | null>(null);
  const shapes = photos.map((photo) => photo.width / photo.height);
  const pages = PAGES.map(([name, width, part]) => ({ name, rows: fillRows(shapes, width / (rowHeight * part)) }));
  return (
    <section className="nv-rows" aria-label={headline ?? "Photographs"}>
      <style href="nv-photo-rows" precedence="novara">{css}</style>
      {headline ? <h2>{headline}</h2> : null}
      {text ? <p className="nv-rows-text">{text}</p> : null}
      <ul className="nv-rows-list">
        {photos.map((photo, index) => (
          <li key={photo.src + index} style={{ "--shape": shapes[index], ...Object.fromEntries(pages.flatMap(({ name, rows }) => [[`--${name}`, rows[index]!.share.toFixed(5)], [`--${name}g`, rows[index]!.gaps]])) } as React.CSSProperties}>
            <button type="button" aria-label={`Open photo: ${photo.alt}`} onClick={() => setOpen(index)}>
              <img src={photo.thumb ?? photo.src} alt="" width={photo.width} height={photo.height} loading="lazy" />
              {photo.caption ? <span aria-hidden="true">{photo.caption}</span> : null}
            </button>
          </li>
        ))}
      </ul>
      {open === null ? null : createPortal(<PhotoViewer photos={photos} start={open} close={() => setOpen(null)} />, document.body)}
    </section>
  );
}
