"use client";

import * as React from "react";
import { LinkButton } from "./button";

export interface CtaBeamProps {
  headline: string;
  text?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}

const css = `
@property --nv-beam-turn { syntax: "<angle>"; inherits: true; initial-value: 250deg; }
.nv-beam { position: relative; isolation: isolate; container-type: inline-size; box-sizing: border-box; width: 100%; overflow: hidden; background: hsl(218 44% 9%); color: #f3f1ea; font-family: var(--novara-font-body); animation: nv-beam-sweep 9s ease-in-out infinite alternate; }
.nv-beam::before { content: ""; position: absolute; z-index: -1; inset: -40% -20%; background: conic-gradient(from calc(var(--nv-beam-turn) + var(--aim, 0deg)) at var(--lamp-x, 88%) var(--lamp-y, 72%), transparent 0 4deg, rgb(255 226 160 / 0.5) 13deg, rgb(255 236 190 / 0.72) 15deg, rgb(255 226 160 / 0.5) 17deg, transparent 26deg); mask-image: radial-gradient(circle at 88% 72%, black, rgb(0 0 0 / 0.55) 34%, transparent 78%); }
.nv-beam-tower { position: absolute; z-index: -1; right: calc(12% - 0.4cqw - 3.1rem); bottom: 0; width: 7rem; height: auto; }
.nv-beam-inner { padding: clamp(3.5rem, 11cqw, 8rem) var(--novara-gutter, 1.25rem); }
.nv-beam-title { max-width: 13ch; margin: 0; font: var(--novara-weight-display, 300) clamp(2.5rem, 8cqw, 5.5rem)/1.03 var(--novara-font-display); text-wrap: balance; }
.nv-beam-text { max-width: 38ch; margin: 1.125rem 0 0; font-size: var(--novara-text-lg); line-height: 1.6; }
.nv-beam-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2rem; }
.nv-beam .nv-button[data-variant="primary"] { background: #ffe2a0; color: #10182a; }
.nv-beam .nv-button[data-variant="primary"]:hover { background: #fff; }
.nv-beam .nv-button[data-variant="secondary"] { border-color: rgb(243 241 234 / 0.5); background: rgb(12 19 35 / 0.6); color: #f3f1ea; }
.nv-beam .nv-button:focus-visible { outline-color: #ffe2a0; }
@keyframes nv-beam-sweep { from { --nv-beam-turn: 236deg; } to { --nv-beam-turn: 296deg; } }
@container (max-width: 34rem) { .nv-beam-inner { padding-bottom: 15rem; } }
@media (prefers-reduced-motion: reduce) { .nv-beam { animation: none; --nv-beam-turn: 262deg; } }`;

/** A closing call to action lit by a lighthouse. The lamp sweeps across the words. */
export function CtaBeam({ headline, text, primary, secondary }: CtaBeamProps) {
  const root = React.useRef<HTMLElement>(null);
  const [run, setRun] = React.useState(false);
  React.useEffect(() => {
    const element = root.current!;
    // Put the source of the beam exactly on the lamp, whatever size the section is.
    const place = () => {
      const tower = element.querySelector("svg.nv-beam-tower")!.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      const across = (tower.left + tower.width / 2 - box.left) / box.width;
      const down = (tower.top + tower.height * 0.168 - box.top) / box.height;
      // The light layer is bigger than the section: 140% wide and 180% tall, centred.
      element.style.setProperty("--lamp-x", `${((across + 0.2) / 1.4) * 100}%`);
      element.style.setProperty("--lamp-y", `${((down + 0.4) / 1.8) * 100}%`);
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(element);
    const watch = new IntersectionObserver(([entry]) => setRun(!!entry?.isIntersecting));
    watch.observe(element);
    return () => {
      resize.disconnect();
      watch.disconnect();
    };
  }, []);
  return (
    <section ref={root} className="nv-beam" style={{ animationPlayState: run ? "running" : "paused" }}>
      <style href="nv-cta-beam" precedence="novara">{css}</style>
      <svg className="nv-beam-tower" viewBox="0 0 112 220" aria-hidden="true">
        <path d="M0 220c10-22 26-30 44-31h30c16 2 30 12 38 31z" fill="#070b14" />
        <path d="M44 66h24l8 126H36z" fill="#e9e5da" /><path d="M42.4 92h27.2l1.700 26H40.700zM39 144h34l1.700 26H37.300z" fill="#b6452f" />
        <path d="M38 60h36v6H38z" fill="#070b14" /><path d="M44 32h24v28H44z" fill="#ffe9b8" /><path d="M44 32v28M52 32v28M60 32v28M68 32v28" stroke="#070b14" strokeWidth="1.6" /><path d="M40 32l16-15 16 15z" fill="#070b14" /><path d="M56 17v-7" stroke="#070b14" strokeWidth="2.5" />
      </svg>
      <div className="nv-beam-inner">
        <h2 className="nv-beam-title">{headline}</h2>
        {text ? <p className="nv-beam-text">{text}</p> : null}
        <div className="nv-beam-actions">
          <LinkButton size="lg" href={primary.href}>{primary.label}</LinkButton>
          {secondary ? <LinkButton size="lg" variant="secondary" href={secondary.href}>{secondary.label}</LinkButton> : null}
        </div>
      </div>
    </section>
  );
}
