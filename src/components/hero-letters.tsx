"use client";

import * as React from "react";
import { LinkButton } from "./button";

export interface HeroLettersProps {
  /** Short words, one to a line. Each line is stretched to the full width, so keep it to three or fewer. */
  lines: readonly string[];
  /** The picture seen through the letters. Bright and busy works best. */
  image: { src: string; alt: string };
  sub?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  as?: "h1" | "h2";
}

const css = `
.nv-letters { container-type: inline-size; width: 100%; overflow: hidden; background: var(--novara-color-bg); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-letters-in { display: grid; gap: clamp(1.5rem, 4cqw, 2.75rem); padding: clamp(2rem, 5cqw, 4rem) var(--novara-gutter, 1.25rem) clamp(2.5rem, 6cqw, 5rem); }
.nv-letters-alt { position: absolute; width: 1px; height: 1px; }
/* The picture is multiplied by a little of the text colour. That darkens it on a light page, where pale letters would be lost, and leaves it alone on a dark one. */
.nv-letters-title { --tint: color-mix(in srgb, var(--novara-color-text) 42%, #fff); margin: 0; overflow: hidden; background-color: var(--novara-color-accent); background-image: linear-gradient(var(--tint), var(--tint)), var(--picture); background-blend-mode: multiply, normal; background-position: calc(50% + var(--x, 0) * 50%) calc(50% + var(--y, 0) * 50%); background-size: max(125cqw, 46rem) auto; -webkit-background-clip: text; background-clip: text; color: transparent; font-family: var(--novara-font-display); font-weight: 700; font-synthesis: none; letter-spacing: -0.03em; white-space: nowrap; animation: nv-letters-open 1300ms cubic-bezier(0.7, 0, 0.1, 1) backwards; }
.nv-letters-title span { display: block; width: max-content; padding: 0.04em 0.07em 0 0; font-size: var(--fit, 24cqw); line-height: 0.92; }
.nv-letters-title span:last-child { padding-bottom: 0.12em; }
.nv-letters-foot { display: grid; gap: 1.5rem; animation: nv-letters-rise 900ms 700ms var(--novara-ease) backwards; }
.nv-letters-foot p { max-width: 46ch; margin: 0; font-size: clamp(1.125rem, 1.8cqw, 1.375rem); line-height: 1.55; text-wrap: pretty; }
.nv-letters-foot > div { display: flex; flex-wrap: wrap; gap: 0.75rem; }
@keyframes nv-letters-open { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@keyframes nv-letters-rise { from { opacity: 0; transform: translateY(1.25rem); } }
@container (min-width: 48rem) { .nv-letters-foot { grid-template-columns: 1fr auto; align-items: center; } }
@media (prefers-reduced-motion: reduce) { .nv-letters * { animation: none !important; } }
@media (forced-colors: active) { .nv-letters-title { background: none; color: CanvasText; } }`;

/** A few big words with a photograph behind them, seen only through the letters. It moves as they scroll or point. */
export function HeroLetters({ lines, image, sub, primary, secondary, as: Title = "h1" }: HeroLettersProps) {
  const title = React.useRef<HTMLHeadingElement>(null);
  const words = lines.join(" ");

  React.useEffect(() => {
    const element = title.current!;
    const rows = [...element.children] as HTMLElement[];
    const fit = () => rows.forEach((row) => {
      const size = parseFloat(getComputedStyle(row).fontSize);
      const used = row.getBoundingClientRect().width;
      const room = element.clientWidth;
      // One short word would otherwise fill the whole screen from top to bottom.
      const next = Math.min((size * room) / used, window.innerHeight * 0.62, room * 0.62);
      if (used && Math.abs(next / size - 1) > 0.001) row.style.setProperty("--fit", `${next.toFixed(1)}px`);
    });
    fit();
    let frame = 0;
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    });
    [element, ...rows].forEach((part) => resize.observe(part));
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [words]);

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = title.current!;
    const now = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let frame = 0;
    const move = () => {
      now.x += (goal.x - now.x) * 0.08;
      now.y += (goal.y - now.y) * 0.08;
      element.style.setProperty("--x", now.x.toFixed(4));
      element.style.setProperty("--y", now.y.toFixed(4));
      frame = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.002 ? requestAnimationFrame(move) : 0;
    };
    const ask = () => (frame ||= requestAnimationFrame(move));
    const onScroll = () => {
      const box = element.getBoundingClientRect();
      goal.y = Math.max(-1, Math.min(1, (window.innerHeight / 2 - box.top - box.height / 2) / window.innerHeight));
      ask();
    };
    const onPoint = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      goal.x = (event.clientX / window.innerWidth) * 2 - 1;
      ask();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("pointermove", onPoint, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("pointermove", onPoint);
    };
  }, []);

  return (
    <section className="nv-letters">
      <style href="nv-hero-letters" precedence="novara">{css}</style>
      <div className="nv-letters-in">
        <span className="nv-letters-alt" role="img" aria-label={image.alt} />
        <Title ref={title} className="nv-letters-title" aria-label={words} style={{ "--picture": `url("${image.src}")` } as React.CSSProperties}>{lines.map((line) => <span key={line} aria-hidden="true">{line}</span>)}</Title>
        {sub || primary || secondary ? (
          <div className="nv-letters-foot">
            {sub ? <p>{sub}</p> : <span />}
            <div>
              {primary ? <LinkButton size="lg" href={primary.href}>{primary.label}</LinkButton> : null}
              {secondary ? <LinkButton size="lg" variant="secondary" href={secondary.href}>{secondary.label}</LinkButton> : null}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
