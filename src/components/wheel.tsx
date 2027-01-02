"use client";

import * as React from "react";

export interface WheelProps {
  /** Names the group for screen readers. */
  label: string;
  items: readonly { src: string; alt: string; title: string; text?: string; href?: string }[];
  /** Index at the top first. */
  start?: number;
  /** Degrees between one card and the next. More makes a smaller, rounder wheel. */
  bend?: number;
  /** Width of one card, as any CSS length. */
  cardWidth?: string;
  className?: string;
}

const css = `
.nv-wheel { position: relative; container-type: inline-size; width: 100%; overflow: hidden; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-wheel-track { display: flex; overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scrollbar-width: none; margin: 0; padding: 2rem calc(50% - var(--card) / 2) 4.5rem; list-style: none; cursor: grab; -webkit-mask: linear-gradient(black calc(100% - 5rem), transparent calc(100% - 0.5rem)); mask: linear-gradient(black calc(100% - 5rem), transparent calc(100% - 0.5rem)); }
.nv-wheel-track::-webkit-scrollbar { display: none; }
.nv-wheel-track[data-dragging] { scroll-snap-type: none; cursor: grabbing; user-select: none; }
.nv-wheel-track[data-dragging] :is(a, button) { pointer-events: none; }
.nv-wheel-item { flex: none; width: var(--card); padding: 0 0.625rem; box-sizing: border-box; scroll-snap-align: center; }
.nv-wheel-card { position: relative; display: block; box-sizing: border-box; width: 100%; padding: 0; overflow: hidden; border: 0; border-radius: calc(var(--novara-radius-lg) + 4px); background: var(--novara-color-surface); color: #fff; font: inherit; text-align: left; text-decoration: none; cursor: pointer; aspect-ratio: 3 / 4; will-change: transform; }
.nv-wheel-card:focus-visible { outline: 3px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-wheel-card img { display: block; width: 100%; height: 100%; object-fit: cover; }
.nv-wheel-card::after { content: ""; position: absolute; inset: 0; background: linear-gradient(transparent 52%, rgb(4 8 14 / 0.82)); }
.nv-wheel-card > span { position: absolute; z-index: 1; right: 1.125rem; bottom: 1rem; left: 1.125rem; opacity: var(--near, 0); transform: translateY(calc((1 - var(--near, 0)) * 0.75rem)); }
.nv-wheel-card strong { display: block; font: var(--novara-weight-title, 400) 1.5rem/1.2 var(--novara-font-display); }
.nv-wheel-card small { display: block; margin-top: 0.125rem; font-size: 0.9375rem; line-height: 1.45; }
.nv-wheel-dial { position: absolute; right: 0; bottom: 0; left: 0; display: flex; align-items: center; justify-content: center; gap: 1rem; height: 3.5rem; pointer-events: none; }
.nv-wheel-dial svg { width: 9rem; height: 1.5rem; overflow: hidden; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; -webkit-mask: linear-gradient(90deg, transparent, black 35%, black 65%, transparent); mask: linear-gradient(90deg, transparent, black 35%, black 65%, transparent); }
.nv-wheel-dial svg path { stroke: var(--novara-color-accent); stroke-width: 2.5; }
.nv-wheel-dial button { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 1px solid var(--novara-color-borderStrong); border-radius: 50%; background: var(--novara-color-bg); color: inherit; cursor: pointer; pointer-events: auto; transition: background-color 180ms, color 180ms, opacity 180ms; }
.nv-wheel-dial button svg { width: 1rem; height: 0.75rem; fill: none; stroke-width: 1.75; -webkit-mask: none; mask: none; }
.nv-wheel-dial button path { stroke: currentColor; stroke-width: 1.75; }
.nv-wheel-dial button:hover { background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-wheel-dial button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-wheel-dial button:disabled { opacity: 0.35; pointer-events: none; }`;

/** Cards on the rim of a wheel far bigger than the screen. Swipe and it rolls, settling with one card at the top. */
export function Wheel({ label, items, start = Math.floor(items.length / 2), bend = 9, cardWidth = "min(17rem, 62cqw)", className = "" }: WheelProps) {
  const track = React.useRef<HTMLUListElement>(null);
  const dial = React.useRef<SVGGElement>(null);
  const [at, setAt] = React.useState(start);

  const centre = (index: number, behavior: ScrollBehavior) => {
    const element = track.current!;
    const item = element.children[index] as HTMLElement | undefined;
    if (item) element.scrollTo({ left: item.offsetLeft - element.offsetLeft - (element.clientWidth - item.offsetWidth) / 2, behavior });
  };
  const turn = (index: number) => centre(Math.max(0, Math.min(items.length - 1, index)), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");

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
        const width = item.offsetWidth || 1;
        const offset = (item.offsetLeft - element.offsetLeft + width / 2 - middle) / width;
        if (Math.abs(offset) < best) [best, nearest] = [Math.abs(offset), index];
        const card = item.firstElementChild as HTMLElement;
        card.style.setProperty("--near", String(still ? 1 : Math.max(0, 1 - Math.abs(offset) * 1.6)));
        if (still) return;
        // The scroll moves cards in a straight line. This puts each one back on the rim of the wheel.
        const angle = (Math.max(-5, Math.min(5, offset)) * bend * Math.PI) / 180;
        const radius = width / Math.sin((bend * Math.PI) / 180);
        card.style.transform = `translate(${(Math.sin(angle) * radius - offset * width).toFixed(2)}px, ${((1 - Math.cos(angle)) * radius).toFixed(2)}px) rotate(${angle.toFixed(4)}rad)`;
      });
      const first = element.firstElementChild as HTMLElement | null;
      dial.current?.setAttribute("transform", `translate(${72 - (element.scrollLeft / (first?.offsetWidth || 1)) * 40} 0)`);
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
  }, [start, bend]);

  const drag = (event: React.PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const element = event.currentTarget;
    const from = { x: event.clientX, left: element.scrollLeft };
    let last = { x: event.clientX, time: event.timeStamp, speed: 0 };
    const onMove = (now: PointerEvent) => {
      if (Math.abs(now.clientX - from.x) > 5) element.dataset.dragging = "";
      last = { x: now.clientX, time: now.timeStamp, speed: (now.clientX - last.x) / Math.max(1, now.timeStamp - last.time) };
      element.scrollLeft = from.left - (now.clientX - from.x);
    };
    const stop = () => {
      window.removeEventListener("pointermove", onMove);
      if (!("dragging" in element.dataset)) return;
      const width = (element.firstElementChild as HTMLElement).offsetWidth;
      // A flick carries on to the next card. Snapping comes back once it has settled.
      turn(Math.round((element.scrollLeft - last.speed * 180) / width));
      window.setTimeout(() => delete element.dataset.dragging, 420);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stop, { once: true });
  };
  const arrow = (path: string) => <svg viewBox="0 0 16 12" aria-hidden="true"><path d={path} /></svg>;
  return (
    <section className={`nv-wheel ${className}`} aria-roledescription="carousel" aria-label={label} style={{ "--card": cardWidth } as React.CSSProperties}>
      <style href="nv-wheel" precedence="novara">{css}</style>
      <ul
        ref={track}
        className="nv-wheel-track"
        onPointerDown={drag}
        onKeyDown={(event) => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
          if (!step) return;
          event.preventDefault();
          const next = Math.max(0, Math.min(items.length - 1, at + step));
          turn(next);
          (track.current!.children[next]?.firstElementChild as HTMLElement | null)?.focus({ preventScroll: true });
        }}
      >
        {items.map((item, index) => {
          const body = <><img src={item.src} alt={item.alt} draggable={false} /><span><strong>{item.title}</strong>{item.text ? <small>{item.text}</small> : null}</span></>;
          const shared = { className: "nv-wheel-card", tabIndex: index === at ? 0 : -1, "aria-current": index === at || undefined };
          return (
            <li key={item.title} className="nv-wheel-item">
              {item.href
                // A card on its way round comes to the top first. Only the top one goes anywhere.
                ? <a {...shared} href={item.href} draggable={false} onClick={(event) => { if (index === at) return; event.preventDefault(); turn(index); }}>{body}</a>
                : <button {...shared} type="button" onClick={() => turn(index)}>{body}</button>}
            </li>
          );
        })}
      </ul>
      <div className="nv-wheel-dial">
        <button type="button" aria-label="Previous" disabled={at === 0} onClick={() => turn(at - 1)}>{arrow("M6 1L1 6l5 5M1 6h15")}</button>
        <svg viewBox="0 0 144 24" aria-hidden="true">
          <g ref={dial}>{Array.from({ length: items.length * 5 + 16 }, (_, index) => index - 10).map((tick) => <line key={tick} x1={tick * 8} x2={tick * 8} y1={tick % 5 ? 9 : 5} y2={tick % 5 ? 15 : 19} opacity={tick % 5 ? 0.4 : 0.9} />)}</g>
          <path d="M72 1v22" />
        </svg>
        <button type="button" aria-label="Next" disabled={at === items.length - 1} onClick={() => turn(at + 1)}>{arrow("M10 1l5 5-5 5M15 6H0")}</button>
      </div>
    </section>
  );
}
