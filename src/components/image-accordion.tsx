"use client";

import * as React from "react";

export interface ImageAccordionProps {
  items: readonly { src: string; alt: string; title: string; text?: string; href?: string }[];
  /** Panel open at the start. */
  start?: number;
  className?: string;
}

const css = `
.nv-panels { container-type: inline-size; width: 100%; height: 100%; min-height: 26rem; color: #fff; font-family: var(--novara-font-body); }
.nv-panels-row { display: flex; flex-direction: column; gap: 0.5rem; height: 100%; min-height: inherit; margin: 0; padding: 0; list-style: none; }
.nv-panels-item { position: relative; flex: 1 1 0; min-width: 0; min-height: 3.25rem; overflow: hidden; border-radius: var(--novara-radius-lg); background: #0b0e13; transition: flex-grow 720ms var(--novara-ease); }
.nv-panels-item[data-on] { flex-grow: 5.5; }
.nv-panels-item img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.55; transition: opacity 420ms; }
.nv-panels-item[data-on] img { opacity: 1; }
.nv-panels-item::after { content: ""; position: absolute; inset: 0; background: linear-gradient(transparent 45%, rgb(5 8 13 / 0.8)); pointer-events: none; }
.nv-panels-button { position: absolute; inset: 0; z-index: 1; width: 100%; padding: 0; border: 0; border-radius: inherit; background: none; color: inherit; cursor: pointer; }
.nv-panels-button:focus-visible { outline: 3px solid var(--novara-color-accent); outline-offset: -3px; }
.nv-panels-text { position: absolute; z-index: 2; inset: auto auto 0.875rem 1rem; width: min(24rem, 80cqw); pointer-events: none; }
.nv-panels-title { margin: 0; font: var(--novara-weight-title, 400) 1.375rem/1.2 var(--novara-font-display); white-space: nowrap; }
.nv-panels-more { margin: 0.25rem 0 0; font-size: var(--novara-text-sm); line-height: 1.5; opacity: 0; transform: translateY(8px); transition: opacity 180ms, transform 420ms var(--novara-ease); position: absolute; top: 100%; }
.nv-panels-more a { color: inherit; pointer-events: auto; }
.nv-panels-item[data-on] .nv-panels-more { position: static; opacity: 1; transform: none; transition-delay: 160ms; }
@container (min-width: 38rem) {
  .nv-panels-row { flex-direction: row; }
  .nv-panels-item:not([data-on]) .nv-panels-text { inset: auto auto 1rem 50%; width: auto; writing-mode: vertical-rl; transform: translateX(-50%) rotate(180deg); }
}
@media (prefers-reduced-motion: reduce) { .nv-panels * { transition: none !important; } }`;

/** Photographs squeezed into panels. The one you point at, tap or tab to opens up. They stack on a phone. */
export function ImageAccordion({ items, start = 0, className = "" }: ImageAccordionProps) {
  const [open, setOpen] = React.useState(start);
  return (
    <div className={`nv-panels ${className}`}>
      <style href="nv-image-accordion" precedence="novara">{css}</style>
      <ul className="nv-panels-row">
        {items.map((item, index) => (
          <li key={item.title} className="nv-panels-item" data-on={index === open || undefined} onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(index)}>
            <img src={item.src} alt={item.alt} loading="lazy" />
            <button type="button" className="nv-panels-button" aria-expanded={index === open} aria-label={item.title} onClick={() => setOpen(index)} onFocus={() => setOpen(index)} />
            <div className="nv-panels-text">
              <h3 className="nv-panels-title">{item.title}</h3>
              {item.text ? <p className="nv-panels-more" aria-hidden={index !== open}>{item.text}{item.href ? <> <a href={item.href} tabIndex={index === open ? 0 : -1}>See more</a></> : null}</p> : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
