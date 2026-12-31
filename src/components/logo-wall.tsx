"use client";

import * as React from "react";

export interface LogoWallProps {
  /** Give a picture for each, or leave src out and the name is set in type. */
  logos: readonly { name: string; src?: string }[];
  /** How many show at once. The rest take turns. */
  slots?: number;
  /** Milliseconds between swaps. */
  interval?: number;
  label?: string;
}

const css = `
.nv-logos { container-type: inline-size; width: 100%; color: var(--novara-color-text); }
.nv-logos-grid { display: grid; grid-template-columns: repeat(2, 1fr); margin: 0; padding: 1px 0 0 1px; list-style: none; }
.nv-logos-cell { position: relative; height: 5.5rem; margin: -1px 0 0 -1px; border: 1px solid var(--novara-color-border); perspective: 40rem; }
.nv-logos-face { position: absolute; inset: 0; display: grid; place-items: center; padding: 0.75rem; font: var(--novara-weight-title, 400) 1.25rem/1.15 var(--novara-font-display); text-align: center; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.nv-logos-face img { max-width: 78%; max-height: 2.25rem; object-fit: contain; }
.nv-logos-face[data-in] { animation: nv-logos-in 620ms 260ms var(--novara-ease) backwards; }
.nv-logos-face[data-out] { animation: nv-logos-out 320ms ease-in forwards; }
@keyframes nv-logos-in { from { opacity: 0; transform: rotateX(88deg) translateY(35%); } }
@keyframes nv-logos-out { to { opacity: 0; transform: rotateX(-88deg) translateY(-35%); } }
@container (min-width: 34rem) { .nv-logos-grid { grid-template-columns: repeat(4, 1fr); } }`;

/** More clients than space. One name turns over at a time, so there is never a moving strip to chase. */
export function LogoWall({ logos, slots = 8, interval = 2200, label = "Clients" }: LogoWallProps) {
  const count = Math.min(slots, logos.length);
  const [cells, setCells] = React.useState(() => Array.from({ length: count }, (_, index) => ({ now: index, was: -1 })));
  const root = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    if (logos.length <= count || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let turn = 0;
    let timer = 0;
    const swap = () => setCells((list) => {
      // Step through the cells in a scattered order, and through the hidden names in a fixed one.
      const cell = (turn * 5 + 2) % count;
      const shown = new Set(list.map(({ now }) => now));
      let next = (list[cell]!.now + 1) % logos.length;
      while (shown.has(next)) next = (next + 1) % logos.length;
      return list.map((entry, index) => (index === cell ? { now: next, was: entry.now } : entry));
    });
    const watch = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry?.isIntersecting) timer = window.setInterval(() => { swap(); turn++; }, interval);
    });
    watch.observe(root.current!);
    return () => {
      watch.disconnect();
      window.clearInterval(timer);
    };
  }, [logos.length, count, interval]);

  const face = (index: number) => {
    const logo = logos[index]!;
    return logo.src ? <img src={logo.src} alt="" /> : logo.name;
  };
  return (
    <section ref={root} className="nv-logos" aria-label={label}>
      <style href="nv-logo-wall" precedence="novara">{css}</style>
      <ul style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{logos.map((logo) => <li key={logo.name}>{logo.name}</li>)}</ul>
      <div className="nv-logos-grid" aria-hidden="true">
        {cells.map((cell, index) => (
          <div key={index} className="nv-logos-cell">
            {cell.was >= 0 ? <span key={`out${cell.was}`} className="nv-logos-face" data-out>{face(cell.was)}</span> : null}
            <span key={`in${cell.now}`} className="nv-logos-face" data-in={cell.was >= 0 || undefined}>{face(cell.now)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
