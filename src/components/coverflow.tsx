"use client";

import * as React from "react";

export interface CoverflowProps {
  items: readonly { src: string; alt: string; title: string }[];
  label: string;
  /** Index shown first. */
  start?: number;
  /** Width of one cover, as any CSS length. */
  coverWidth?: string;
  className?: string;
}

const css = `
.nv-cover { width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-cover-track { display: flex; overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scrollbar-width: none; margin: 0; padding: 1.5rem calc(50% - var(--cover) / 2); list-style: none; -webkit-mask-image: linear-gradient(90deg, transparent, black 14%, black 86%, transparent); mask-image: linear-gradient(90deg, transparent, black 14%, black 86%, transparent); }
.nv-cover-track::-webkit-scrollbar { display: none; }
.nv-cover-track:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -2px; }
.nv-cover-item { flex: none; width: var(--cover); scroll-snap-align: center; }
.nv-cover-item button { display: block; width: 100%; padding: 0; border: 0; border-radius: var(--novara-radius-lg); background: none; cursor: pointer; will-change: transform; }
.nv-cover-item img { display: block; width: 100%; aspect-ratio: 3 / 4; border-radius: inherit; object-fit: cover; box-shadow: 0 30px 40px -26px rgb(0 0 0 / 0.75); }
.nv-cover-item button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 4px; }
.nv-cover-title { margin: 0; font: var(--novara-weight-title, 400) 1.375rem/1.3 var(--novara-font-display); text-align: center; }`;

/** Covers turn to face you as they reach the middle. It is an ordinary scrolling row underneath, so swiping feels native. */
export function Coverflow({ items, label, start = Math.floor(items.length / 2), coverWidth = "11rem", className = "" }: CoverflowProps) {
  const track = React.useRef<HTMLUListElement>(null);
  const [at, setAt] = React.useState(start);

  const centre = (index: number, behavior: ScrollBehavior) => {
    const element = track.current!;
    const item = element.children[index] as HTMLElement | undefined;
    if (item) element.scrollTo({ left: item.offsetLeft - element.offsetLeft - (element.clientWidth - item.offsetWidth) / 2, behavior });
  };
  React.useEffect(() => {
    const element = track.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let queued = 0;
    const pose = () => {
      queued = 0;
      const middle = element.scrollLeft + element.clientWidth / 2;
      let nearest = 0;
      let best = Infinity;
      [...element.children].forEach((child, index) => {
        const item = child as HTMLElement;
        const offset = (item.offsetLeft - element.offsetLeft + item.offsetWidth / 2 - middle) / item.offsetWidth;
        if (Math.abs(offset) < best) [best, nearest] = [Math.abs(offset), index];
        const near = Math.max(-1, Math.min(1, offset));
        const face = item.firstElementChild as HTMLElement;
        item.style.zIndex = String(100 - Math.round(Math.abs(offset) * 10));
        if (!still) face.style.transform = `translateX(${-offset * 34 + near * 12}%) perspective(620px) translateZ(${-Math.abs(near) * 150}px) rotateY(${-near * 52}deg)`;
      });
      setAt(nearest);
    };
    const queue = () => (queued ||= requestAnimationFrame(pose));
    centre(start, "instant");
    pose();
    const resize = new ResizeObserver(queue);
    resize.observe(element);
    element.addEventListener("scroll", queue, { passive: true });
    return () => {
      cancelAnimationFrame(queued);
      resize.disconnect();
      element.removeEventListener("scroll", queue);
    };
  }, [start]);

  const go = (index: number) => centre(Math.max(0, Math.min(items.length - 1, index)), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
  return (
    <section className={`nv-cover ${className}`} aria-roledescription="carousel" aria-label={label} style={{ "--cover": coverWidth } as React.CSSProperties}>
      <style href="nv-coverflow" precedence="novara">{css}</style>
      <ul
        ref={track}
        className="nv-cover-track"
        onKeyDown={(event) => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
          if (!step) return;
          event.preventDefault();
          go(at + step);
          (track.current!.children[Math.max(0, Math.min(items.length - 1, at + step))]?.firstElementChild as HTMLElement | null)?.focus({ preventScroll: true });
        }}
      >
        {items.map((item, index) => (
          <li key={item.title} className="nv-cover-item">
            <button type="button" tabIndex={index === at ? 0 : -1} aria-label={item.title} aria-current={index === at || undefined} onClick={() => go(index)}><img src={item.src} alt={item.alt} draggable={false} /></button>
          </li>
        ))}
      </ul>
      <p className="nv-cover-title" aria-live="polite">{items[at]?.title}</p>
    </section>
  );
}
