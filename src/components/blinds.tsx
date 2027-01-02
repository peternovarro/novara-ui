"use client";

import * as React from "react";

export interface BlindsProps {
  /** Names the group for screen readers. */
  label: string;
  slides: readonly { src: string; alt: string; title?: string; text?: string }[];
  /** How many slats the picture is cut into. */
  slats?: number;
  /** Milliseconds before it turns by itself. 0 waits to be asked. */
  every?: number;
  className?: string;
}

const css = `
.nv-blinds { position: relative; container-type: inline-size; width: 100%; overflow: hidden; border-radius: var(--novara-radius-lg); background: #07090d; color: #fff; font-family: var(--novara-font-body); aspect-ratio: 4 / 5; touch-action: pan-y; }
@media (min-width: 48rem) { .nv-blinds { aspect-ratio: 16 / 9; } }
.nv-blinds-still { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; user-select: none; -webkit-user-drag: none; }
.nv-blinds-rail { position: absolute; inset: 0; display: flex; background: #07090d; }
.nv-blinds-slat { position: relative; flex: 1; }
.nv-blinds-slat > span { position: absolute; inset: 0 -0.5px; overflow: hidden; -webkit-backface-visibility: hidden; backface-visibility: hidden; animation: nv-blinds-away 820ms cubic-bezier(0.6, 0, 0.2, 1) both; animation-delay: calc(var(--n) * 42ms); }
.nv-blinds-slat > span + span { animation-name: nv-blinds-here; }
.nv-blinds-slat img { position: absolute; top: 0; left: calc(var(--i) * -100%); width: calc(var(--slats) * 100%); max-width: none; height: 100%; object-fit: cover; }
.nv-blinds::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(transparent 48%, rgb(4 8 14 / 0.8)); }
.nv-blinds-words { position: absolute; z-index: 1; right: clamp(1.25rem, 4cqw, 2.5rem); bottom: 4.75rem; left: clamp(1.25rem, 4cqw, 2.5rem); pointer-events: none; }
.nv-blinds-words strong { display: block; max-width: 16ch; font: var(--novara-weight-display, 300) clamp(2rem, 6.5cqw, 4rem)/1.05 var(--novara-font-display); text-wrap: balance; animation: nv-blinds-rise 620ms 260ms var(--novara-ease) both; }
.nv-blinds-words span { display: block; max-width: 42ch; margin-top: 0.5rem; font-size: 1.0625rem; line-height: 1.5; animation: nv-blinds-rise 620ms 340ms var(--novara-ease) both; }
.nv-blinds-foot { position: absolute; z-index: 1; right: clamp(0.75rem, 3cqw, 2rem); bottom: 1.125rem; left: clamp(1.25rem, 4cqw, 2.5rem); display: flex; align-items: center; gap: 0.5rem; }
.nv-blinds-foot > span { flex: 1; font-size: var(--novara-text-sm); font-weight: 600; font-variant-numeric: tabular-nums lining-nums; }
.nv-blinds-foot button { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 1px solid rgb(255 255 255 / 0.5); border-radius: 50%; background: rgb(7 9 13 / 0.35); color: inherit; cursor: pointer; transition: background-color 180ms, color 180ms; }
.nv-blinds-foot button:hover { background: #fff; color: #07090d; }
.nv-blinds-foot button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
@keyframes nv-blinds-away { from { transform: perspective(60cqw) rotateY(0deg); } to { transform: perspective(60cqw) rotateY(calc(var(--way) * -180deg)); } }
@keyframes nv-blinds-here { from { transform: perspective(60cqw) rotateY(calc(var(--way) * 180deg)); } to { transform: perspective(60cqw) rotateY(0deg); } }
@keyframes nv-blinds-rise { from { opacity: 0; transform: translateY(1.25rem); } }
@keyframes nv-blinds-fade { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .nv-blinds-rail { display: none; } .nv-blinds-still { animation: nv-blinds-fade 300ms; } .nv-blinds-words * { animation: none !important; } }`;

/** A slideshow cut into slats. Each one turns to show its part of the next picture, in the direction you were going. */
export function Blinds({ label, slides, slats = 10, every = 0, className = "" }: BlindsProps) {
  const root = React.useRef<HTMLElement>(null);
  const [view, setView] = React.useState({ at: 0, from: 0, way: 1, run: 0 });
  const [turning, setTurning] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const [seen, setSeen] = React.useState(false);
  const from = React.useRef<number | null>(null);
  const count = slides.length;
  const slide = slides[view.at]!;
  const cut = Math.max(2, Math.round(slats));

  const go = React.useCallback((step: number) => {
    setView((now) => ({ at: (now.at + step + count) % count, from: now.at, way: step, run: now.run + 1 }));
    setTurning(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [count]);
  React.useEffect(() => {
    if (!turning) return;
    const timer = window.setTimeout(() => setTurning(false), 860 + cut * 42);
    return () => window.clearTimeout(timer);
  }, [turning, view.run, cut]);
  React.useEffect(() => {
    if (!every) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStopped(true);
    const watch = new IntersectionObserver(([entry]) => setSeen(entry!.isIntersecting), { threshold: 0.4 });
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, [every]);
  React.useEffect(() => {
    if (!every || stopped || held || !seen || count < 2) return;
    const timer = window.setTimeout(() => go(1), every);
    return () => window.clearTimeout(timer);
  }, [every, stopped, held, seen, count, go, view.run]);

  const was = slides[view.from]!;
  const near = [slides[(view.at + 1) % count]!, slides[(view.at - 1 + count) % count]!];
  const arrow = (path: string) => <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d={path} /></svg>;
  return (
    <section
      ref={root}
      className={`nv-blinds ${className}`}
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      onPointerDown={(event) => (from.current = event.clientX)}
      onPointerUp={(event) => {
        const moved = from.current === null ? 0 : event.clientX - from.current;
        from.current = null;
        if (Math.abs(moved) > 36) go(moved < 0 ? 1 : -1);
      }}
      onPointerCancel={() => (from.current = null)}
    >
      <style href="nv-blinds" precedence="novara">{css}</style>
      <img key={slide.src} className="nv-blinds-still" src={slide.src} alt={slide.alt} draggable={false} />
      {turning ? (
        <div key={view.run} className="nv-blinds-rail" aria-hidden="true" style={{ "--slats": cut, "--way": view.way } as React.CSSProperties}>
          {Array.from({ length: cut }, (_, index) => (
            <div key={index} className="nv-blinds-slat" style={{ "--i": index, "--n": view.way > 0 ? index : cut - 1 - index } as React.CSSProperties}>
              <span><img src={was.src} alt="" /></span>
              <span><img src={slide.src} alt="" /></span>
            </div>
          ))}
        </div>
      ) : null}
      {/* Fetched early, so a slat never turns to an empty side. */}
      {near.map((next, index) => next.src === slide.src ? null : <link key={`${next.src}${index}`} rel="preload" as="image" href={next.src} />)}
      <div key={`words-${view.at}`} className="nv-blinds-words" aria-live={every && !stopped ? "off" : "polite"}>{slide.title ? <strong>{slide.title}</strong> : null}{slide.text ? <span>{slide.text}</span> : null}</div>
      <div className="nv-blinds-foot">
        <span>{view.at + 1} of {count}</span>
        {every ? <button type="button" aria-label={stopped ? "Play" : "Pause"} onClick={() => setStopped(!stopped)}><svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d={stopped ? "M3 1l9 6-9 6z" : "M2 1h3.5v12H2zM8.5 1H12v12H8.5z"} /></svg></button> : null}
        <button type="button" aria-label="Previous" onClick={() => go(-1)}>{arrow("M6 1L1 6l5 5M1 6h15")}</button>
        <button type="button" aria-label="Next" onClick={() => go(1)}>{arrow("M10 1l5 5-5 5M15 6H0")}</button>
      </div>
    </section>
  );
}
