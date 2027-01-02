"use client";

import * as React from "react";

export interface DriftProps {
  /** Names the group for screen readers. */
  label: string;
  items: readonly { src: string; alt: string; title: string; text?: string; href?: string }[];
  /** How far the picture lags behind its frame. 0 keeps them together, 1 is the most. */
  depth?: number;
  /** Width of one frame, as any CSS length. */
  slideWidth?: string;
  className?: string;
}

const css = `
.nv-drift { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-drift-track { display: flex; gap: clamp(0.75rem, 2cqw, 1.5rem); overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scrollbar-width: none; margin: 0; padding: 0 calc(50% - var(--slide) / 2); list-style: none; cursor: grab; }
.nv-drift-track::-webkit-scrollbar { display: none; }
.nv-drift-track[data-dragging] { scroll-snap-type: none; cursor: grabbing; user-select: none; }
.nv-drift-track[data-dragging] a { pointer-events: none; }
.nv-drift-track:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-drift-slide { flex: none; width: var(--slide); scroll-snap-align: center; }
.nv-drift-frame { position: relative; display: block; overflow: hidden; border-radius: var(--novara-radius-lg); background: #07090d; color: #fff; aspect-ratio: 4 / 5; text-decoration: none; }
.nv-drift-frame:focus-visible { outline: 3px solid var(--novara-color-accent); outline-offset: -3px; }
.nv-drift-frame img { position: absolute; top: 0; left: -30%; width: 160%; height: 100%; object-fit: cover; transform: translateX(calc(var(--off, 0) * var(--depth) * -18%)); will-change: transform; user-select: none; -webkit-user-drag: none; }
.nv-drift-frame::after { content: ""; position: absolute; inset: 0; background: linear-gradient(transparent 45%, rgb(4 8 14 / 0.78)); }
.nv-drift-words { position: absolute; z-index: 1; right: clamp(1.25rem, 5%, 2.5rem); bottom: clamp(1.25rem, 5%, 2.25rem); left: clamp(1.25rem, 5%, 2.5rem); transform: translateX(calc(var(--off, 0) * var(--depth) * 55%)); will-change: transform; }
.nv-drift-words strong { display: block; max-width: 12ch; font: var(--novara-weight-display, 300) clamp(2.25rem, 7cqw, 4.5rem)/1.02 var(--novara-font-display); letter-spacing: -0.01em; text-wrap: balance; }
.nv-drift-words span { display: block; max-width: 38ch; margin-top: 0.625rem; font-size: 1.0625rem; line-height: 1.5; text-wrap: pretty; }
.nv-drift-foot { display: flex; align-items: center; justify-content: center; gap: 0.5rem; margin-top: 1.125rem; }
.nv-drift-foot button { position: relative; width: 2.75rem; height: 2.75rem; padding: 0; border: 0; background: none; color: inherit; cursor: pointer; }
.nv-drift-foot button::before { content: ""; position: absolute; top: 50%; right: 0.25rem; left: 0.25rem; height: 3px; margin-top: -1.5px; border-radius: 2px; background: var(--novara-color-borderStrong); transition: background-color 240ms, transform 240ms var(--novara-ease); }
.nv-drift-foot button:hover::before { background: var(--novara-color-textMuted); }
.nv-drift-foot button[aria-current]::before { background: var(--novara-color-accent); transform: scaleY(1.6); }
.nv-drift-foot button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -4px; border-radius: var(--novara-radius-md); }
@container (min-width: 44rem) { .nv-drift-frame { aspect-ratio: 16 / 9; } }
@media (prefers-reduced-motion: reduce) { .nv-drift :is(img, .nv-drift-words) { transform: none; } }`;

/** Wide frames passing a view that hardly moves, like looking out of a train. The words go by quickest of all. */
export function Drift({ label, items, depth = 1, slideWidth = "min(64rem, 84cqw)", className = "" }: DriftProps) {
  const track = React.useRef<HTMLUListElement>(null);
  const [at, setAt] = React.useState(0);

  React.useEffect(() => {
    const element = track.current!;
    let queued = 0;
    const pose = () => {
      queued = 0;
      const middle = element.scrollLeft + element.clientWidth / 2;
      let nearest = 0;
      let best = Infinity;
      [...element.children].forEach((child, index) => {
        const slide = child as HTMLElement;
        const offset = (slide.offsetLeft - element.offsetLeft + slide.offsetWidth / 2 - middle) / (slide.offsetWidth || 1);
        if (Math.abs(offset) < best) [best, nearest] = [Math.abs(offset), index];
        slide.style.setProperty("--off", Math.max(-1, Math.min(1, offset)).toFixed(4));
      });
      setAt(nearest);
    };
    const queue = () => (queued ||= requestAnimationFrame(pose));
    pose();
    const resize = new ResizeObserver(queue);
    resize.observe(element);
    element.addEventListener("scroll", queue, { passive: true });
    return () => {
      cancelAnimationFrame(queued);
      resize.disconnect();
      element.removeEventListener("scroll", queue);
    };
  }, []);

  const go = (index: number) => {
    const element = track.current!;
    const slide = element.children[Math.max(0, Math.min(items.length - 1, index))] as HTMLElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: slide.offsetLeft - element.offsetLeft - (element.clientWidth - slide.offsetWidth) / 2, behavior: still ? "instant" : "smooth" });
  };
  const drag = (event: React.PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const element = event.currentTarget;
    const from = { x: event.clientX, left: element.scrollLeft, at };
    const onMove = (now: PointerEvent) => {
      if (Math.abs(now.clientX - from.x) > 5) element.dataset.dragging = "";
      element.scrollLeft = from.left - (now.clientX - from.x);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", (now) => {
      window.removeEventListener("pointermove", onMove);
      if (!("dragging" in element.dataset)) return;
      const moved = now.clientX - from.x;
      go(Math.abs(moved) > 60 ? from.at - Math.sign(moved) : from.at);
      // Snapping would jump straight there, so it waits for the glide to finish.
      window.setTimeout(() => delete element.dataset.dragging, 480);
    }, { once: true });
  };
  return (
    <section className={`nv-drift ${className}`} aria-roledescription="carousel" aria-label={label} style={{ "--slide": slideWidth, "--depth": Math.max(0, Math.min(1, depth)) } as React.CSSProperties}>
      <style href="nv-drift" precedence="novara">{css}</style>
      <ul
        ref={track}
        className="nv-drift-track"
        tabIndex={0}
        aria-label={label}
        onPointerDown={drag}
        onKeyDown={(event) => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
          if (!step) return;
          event.preventDefault();
          go(at + step);
        }}
      >
        {items.map((item) => {
          const body = <><img src={item.src} alt={item.alt} draggable={false} /><span className="nv-drift-words"><strong>{item.title}</strong>{item.text ? <span>{item.text}</span> : null}</span></>;
          return <li key={item.title} className="nv-drift-slide">{item.href ? <a className="nv-drift-frame" href={item.href} draggable={false}>{body}</a> : <div className="nv-drift-frame">{body}</div>}</li>;
        })}
      </ul>
      <div className="nv-drift-foot">{items.map((item, index) => <button key={item.title} type="button" aria-label={`Show ${item.title}`} aria-current={index === at || undefined} onClick={() => go(index)} />)}</div>
    </section>
  );
}
