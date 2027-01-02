"use client";

import * as React from "react";

export interface FilmStripProps {
  /** Names the group for screen readers. */
  label: string;
  photos: readonly { src: string; alt: string; caption?: string; /** A smaller copy for the strip. */ thumb?: string }[];
  /** Shape of the large picture, such as 16 / 9. */
  ratio?: string;
  className?: string;
}

const css = `
.nv-film { --slot: 2.25rem; --full: 4.25rem; --tall: 3.75rem; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-film-stage { position: relative; overflow: hidden; border-radius: var(--novara-radius-lg); background: var(--novara-color-surface); aspect-ratio: var(--ratio); touch-action: pan-y; }
.nv-film-stage img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 260ms; user-select: none; -webkit-user-drag: none; }
.nv-film-stage img[data-on] { z-index: 1; opacity: 1; transition-duration: 140ms; }
.nv-film-stage button { position: absolute; z-index: 2; top: 50%; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; margin-top: -1.375rem; padding: 0; border: 0; border-radius: 50%; background: rgb(7 9 13 / 0.62); color: #fff; cursor: pointer; transition: background-color 160ms, opacity 160ms; }
.nv-film-stage button:hover { background: #07090d; }
.nv-film-stage button:disabled { opacity: 0; pointer-events: none; }
.nv-film-stage button:focus-visible { outline: 2px solid #fff; outline-offset: -5px; }
.nv-film-stage button:first-of-type { left: 0.75rem; }
.nv-film-stage button:last-of-type { right: 0.75rem; }
.nv-film-words { display: flex; align-items: baseline; justify-content: space-between; gap: 1.5rem; min-height: 1.6em; margin: 0.875rem 0 0; font-size: 1rem; line-height: 1.5; }
.nv-film-words span + span { flex: none; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-variant-numeric: tabular-nums lining-nums; }
.nv-film-strip { display: flex; overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scrollbar-width: none; margin: 0.75rem 0 0; padding: 0.375rem calc(50% - var(--slot) / 2); list-style: none; cursor: ew-resize; border-radius: var(--novara-radius-md); -webkit-mask: linear-gradient(90deg, transparent, black 12%, black 88%, transparent); mask: linear-gradient(90deg, transparent, black 12%, black 88%, transparent); }
.nv-film-strip::-webkit-scrollbar { display: none; }
.nv-film-strip[data-dragging] { scroll-snap-type: none; }
.nv-film-strip:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -2px; }
.nv-film-strip li { position: relative; flex: none; width: var(--slot); height: var(--tall); scroll-snap-align: center; }
.nv-film-strip img { --cut: calc((1 - var(--near, 0)) * (var(--full) - var(--slot) + 3px) / 2); position: absolute; top: 0; left: 50%; width: var(--full); height: 100%; margin-left: calc(var(--full) / -2); object-fit: cover; clip-path: inset(0 var(--cut) round 5px); opacity: calc(0.62 + var(--near, 0) * 0.38); transform: translateX(calc(var(--push, 0) * (var(--full) - var(--slot) + 9px) / 2)); user-select: none; -webkit-user-drag: none; }
@media (prefers-reduced-motion: reduce) { .nv-film * { transition: none !important; } }`;

/** One large picture with the whole roll underneath. Run a thumb along the strip and the pictures fly by. */
export function FilmStrip({ label, photos, ratio = "3 / 2", className = "" }: FilmStripProps) {
  const strip = React.useRef<HTMLUListElement>(null);
  const swipe = React.useRef<{ x: number; left: number } | null>(null);
  const [at, setAt] = React.useState(0);
  // Pictures are fetched as the strip gets near them, and kept after that.
  const [wanted, setWanted] = React.useState<ReadonlySet<number>>(new Set([0, 1]));

  React.useEffect(() => {
    const element = strip.current!;
    let queued = 0;
    const pose = () => {
      queued = 0;
      const width = (element.firstElementChild as HTMLElement | null)?.offsetWidth || 1;
      const spot = element.scrollLeft / width;
      [...element.children].forEach((child, index) => {
        const offset = index - spot;
        const near = Math.max(0, 1 - Math.abs(offset));
        const thumb = child.firstElementChild as HTMLElement;
        thumb.style.setProperty("--near", near.toFixed(3));
        // Neighbours step aside to make room for the one that is opening up.
        thumb.style.setProperty("--push", Math.max(-1, Math.min(1, offset)).toFixed(3));
      });
      const nearest = Math.max(0, Math.min(element.children.length - 1, Math.round(spot)));
      setAt(nearest);
      setWanted((now) => ([nearest - 1, nearest, nearest + 1].every((index) => now.has(index)) ? now : new Set([...now, nearest - 1, nearest, nearest + 1])));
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
    const element = strip.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: Math.max(0, Math.min(photos.length - 1, index)) * (element.firstElementChild as HTMLElement).offsetWidth, behavior: still ? "instant" : "smooth" });
  };
  const scrub = (event: React.PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const element = event.currentTarget;
    const from = { x: event.clientX, left: element.scrollLeft };
    const target = [...element.children].findIndex((child) => child.contains(event.target as Node));
    let moved = false;
    const onMove = (now: PointerEvent) => {
      if (Math.abs(now.clientX - from.x) > 4) moved = true;
      if (!moved) return;
      element.dataset.dragging = "";
      element.scrollLeft = from.left - (now.clientX - from.x);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", () => {
      window.removeEventListener("pointermove", onMove);
      delete element.dataset.dragging;
      if (!moved && target >= 0) go(target);
    }, { once: true });
  };
  const arrow = (path: string) => <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d={path} /></svg>;
  return (
    <section className={`nv-film ${className}`} aria-roledescription="carousel" aria-label={label} style={{ "--ratio": ratio } as React.CSSProperties}>
      <style href="nv-film-strip" precedence="novara">{css}</style>
      <div
        className="nv-film-stage"
        onPointerDown={(event) => (swipe.current = { x: event.clientX, left: at })}
        onPointerUp={(event) => {
          const moved = swipe.current ? event.clientX - swipe.current.x : 0;
          if (Math.abs(moved) > 36) go(at - Math.sign(moved));
          swipe.current = null;
        }}
        onPointerCancel={() => (swipe.current = null)}
      >
        {photos.map((photo, index) => wanted.has(index) ? <img key={photo.src} src={photo.src} alt={index === at ? photo.alt : ""} aria-hidden={index !== at || undefined} data-on={index === at || undefined} draggable={false} /> : null)}
        <button type="button" aria-label="Previous" disabled={at === 0} onClick={() => go(at - 1)}>{arrow("M6 1L1 6l5 5M1 6h15")}</button>
        <button type="button" aria-label="Next" disabled={at === photos.length - 1} onClick={() => go(at + 1)}>{arrow("M10 1l5 5-5 5M15 6H0")}</button>
      </div>
      <p className="nv-film-words" aria-live="polite"><span>{photos[at]?.caption}</span><span>{at + 1} of {photos.length}</span></p>
      <ul
        ref={strip}
        className="nv-film-strip"
        tabIndex={0}
        role="slider"
        aria-label={`${label}, picture`}
        aria-valuemin={1}
        aria-valuemax={photos.length}
        aria-valuenow={at + 1}
        aria-valuetext={photos[at]?.caption ?? photos[at]?.alt}
        onPointerDown={scrub}
        onKeyDown={(event) => {
          const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: photos.length - 1 }[event.key];
          if (to === undefined) return;
          event.preventDefault();
          go(to);
        }}
      >
        {photos.map((photo) => <li key={photo.src} role="presentation"><img src={photo.thumb ?? photo.src} alt="" loading="lazy" draggable={false} /></li>)}
      </ul>
    </section>
  );
}
