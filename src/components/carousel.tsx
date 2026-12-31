"use client";

import * as React from "react";

export interface CarouselProps {
  /** Names the group for screen readers. */
  label: string;
  /** Picture cards. For anything else, pass children instead. */
  items?: readonly { src: string; alt: string; title: string; text?: string; href?: string }[];
  children?: React.ReactNode;
  /** Width of one slide, as any CSS length. */
  slideWidth?: string;
  gap?: string;
  className?: string;
}

const css = `
.nv-carousel { width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-carousel-track { display: flex; gap: var(--gap); overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scrollbar-width: none; margin: 0; padding: 0.25rem var(--edge, 0); scroll-padding-inline: var(--edge, 0); list-style: none; cursor: grab; }
.nv-carousel-track::-webkit-scrollbar { display: none; }
.nv-carousel-track[data-dragging] { scroll-snap-type: none; cursor: grabbing; user-select: none; }
.nv-carousel-track[data-dragging] a { pointer-events: none; }
.nv-carousel-track:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-carousel-slide { flex: none; width: var(--slide); scroll-snap-align: start; }
.nv-carousel-card { display: block; color: inherit; text-decoration: none; }
.nv-carousel-photo { overflow: hidden; border-radius: var(--novara-radius-lg); aspect-ratio: 4 / 5; }
.nv-carousel-photo img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 900ms var(--novara-ease); }
.nv-carousel-card:hover img { transform: scale(1.05); }
.nv-carousel-card strong { display: block; margin-top: 0.75rem; font: var(--novara-weight-title, 400) 1.25rem/1.25 var(--novara-font-display); }
.nv-carousel-card p { margin: 0.125rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); line-height: 1.5; }
.nv-carousel-foot { display: flex; align-items: center; gap: 0.5rem; margin-top: 1rem; padding: 0 var(--edge, 0); }
.nv-carousel-rail { position: relative; flex: 1; height: 2px; margin-right: 0.75rem; overflow: hidden; background: var(--novara-color-border); }
.nv-carousel-rail i { position: absolute; inset: 0; background: var(--novara-color-text); transform-origin: left; transform: translateX(calc(var(--at) * (1 - var(--size)) * 100%)) scaleX(var(--size)); }
.nv-carousel-foot button { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 1px solid var(--novara-color-borderStrong); border-radius: 50%; background: none; color: inherit; cursor: pointer; transition: opacity 180ms, border-color 180ms, background-color 180ms, color 180ms; }
.nv-carousel-foot button:hover { background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-carousel-foot button:disabled { opacity: 0.35; pointer-events: none; }
.nv-carousel-foot button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .nv-carousel * { transition: none !important; } }`;

/** Native scrolling, so a phone swipes it the way it swipes everything else. A mouse can drag it too. */
export function Carousel({ label, items, children, slideWidth = "min(17rem, 78%)", gap = "1rem", className = "" }: CarouselProps) {
  const track = React.useRef<HTMLUListElement>(null);
  const root = React.useRef<HTMLElement>(null);
  const [ends, setEnds] = React.useState({ start: true, end: false });

  React.useEffect(() => {
    const element = track.current!;
    const box = root.current!;
    const read = () => {
      const room = element.scrollWidth - element.clientWidth;
      box.style.setProperty("--at", String(room > 0 ? element.scrollLeft / room : 0));
      box.style.setProperty("--size", String(Math.min(1, element.clientWidth / element.scrollWidth)));
      setEnds({ start: element.scrollLeft < 4, end: element.scrollLeft > room - 4 });
    };
    read();
    const resize = new ResizeObserver(read);
    resize.observe(element);
    element.addEventListener("scroll", read, { passive: true });
    return () => {
      resize.disconnect();
      element.removeEventListener("scroll", read);
    };
  }, []);

  const move = (step: number) => {
    const slide = track.current!.firstElementChild as HTMLElement | null;
    const next = slide?.nextElementSibling as HTMLElement | null;
    const width = slide && next ? next.offsetLeft - slide.offsetLeft : track.current!.clientWidth;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Move by as many whole slides as fit, so nothing is skipped.
    const count = Math.max(1, Math.floor(track.current!.clientWidth / width));
    track.current!.scrollBy({ left: step * width * count, behavior: still ? "instant" : "smooth" });
  };
  const drag = (event: React.PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const element = event.currentTarget;
    const from = { x: event.clientX, left: element.scrollLeft };
    const onMove = (now: PointerEvent) => {
      if (Math.abs(now.clientX - from.x) > 5) element.dataset.dragging = "";
      element.scrollLeft = from.left - (now.clientX - from.x);
    };
    const stop = () => {
      window.removeEventListener("pointermove", onMove);
      // Wait a moment so letting go of a drag does not count as a click on a card.
      window.setTimeout(() => delete element.dataset.dragging, 0);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stop, { once: true });
  };

  const slides = items
    ? items.map((item) => {
        const body = <><div className="nv-carousel-photo"><img src={item.src} alt={item.alt} loading="lazy" draggable={false} /></div><strong>{item.title}</strong>{item.text ? <p>{item.text}</p> : null}</>;
        return <li key={item.title} className="nv-carousel-slide">{item.href ? <a className="nv-carousel-card" href={item.href} draggable={false}>{body}</a> : <div className="nv-carousel-card">{body}</div>}</li>;
      })
    : React.Children.map(children, (child) => <li className="nv-carousel-slide">{child}</li>);
  const arrow = (path: string) => <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d={path} /></svg>;

  return (
    <section ref={root} className={`nv-carousel ${className}`} aria-roledescription="carousel" aria-label={label} style={{ "--slide": slideWidth, "--gap": gap, "--at": 0, "--size": 1 } as React.CSSProperties}>
      <style href="nv-carousel" precedence="novara">{css}</style>
      <ul ref={track} className="nv-carousel-track" tabIndex={0} aria-label={label} onPointerDown={drag}>{slides}</ul>
      <div className="nv-carousel-foot">
        <span className="nv-carousel-rail" aria-hidden="true"><i /></span>
        <button type="button" aria-label="Previous" disabled={ends.start} onClick={() => move(-1)}>{arrow("M6 1L1 6l5 5M1 6h15")}</button>
        <button type="button" aria-label="Next" disabled={ends.end} onClick={() => move(1)}>{arrow("M10 1l5 5-5 5M15 6H0")}</button>
      </div>
    </section>
  );
}
