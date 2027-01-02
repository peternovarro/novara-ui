"use client";

import * as React from "react";

export interface CarouselRingProps {
  /** Names the group for screen readers. */
  label: string;
  items: readonly { src: string; alt: string; title: string }[];
  /** Width of one picture, as any CSS length. The ring grows to fit. */
  cardWidth?: string;
  /** Degrees it turns by itself each second while nobody is touching it. */
  drift?: number;
  className?: string;
}

const css = `
.nv-ring { container-type: inline-size; width: 100%; overflow: hidden; color: var(--novara-color-text); font-family: var(--novara-font-body); text-align: center; }
.nv-ring-view { position: relative; height: calc(var(--card) * 1.56 + 4.5rem); cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.nv-ring-view:active { cursor: grabbing; }
.nv-ring-view:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -2px; border-radius: var(--novara-radius-lg); }
.nv-ring-hub { position: absolute; top: 2.75rem; left: 50%; width: var(--card); height: calc(var(--card) * 1.34); margin: 0 0 0 calc(var(--card) / -2); padding: 0; list-style: none; }
.nv-ring-hub li { position: absolute; inset: 0; border-radius: var(--novara-radius-lg); background: #07090d; transform: perspective(calc(var(--card) * 5)) translateZ(calc(var(--reach) * -1)) rotateX(-7deg) rotateY(calc(var(--turn, 0deg) + var(--spot))) translateZ(var(--reach)); will-change: transform; }
.nv-ring-hub img { display: block; width: 100%; height: 100%; border-radius: inherit; object-fit: cover; opacity: var(--light, 1); -webkit-user-drag: none; pointer-events: none; }
.nv-ring-foot { display: flex; align-items: center; justify-content: center; gap: 1rem; padding-bottom: 0.25rem; }
.nv-ring-foot p { min-width: 11rem; margin: 0; font: var(--novara-weight-title, 400) 1.375rem/1.3 var(--novara-font-display); text-wrap: balance; }
.nv-ring-foot button { flex: none; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 1px solid var(--novara-color-borderStrong); border-radius: 50%; background: none; color: inherit; cursor: pointer; transition: background-color 180ms, color 180ms; }
.nv-ring-foot button:hover { background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-ring-foot button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }`;

/** Pictures standing in a circle. Give it a push and it spins on, slows down, and stops with one facing you. */
export function CarouselRing({ label, items, cardWidth = "clamp(8.5rem, 15cqw + 5rem, 18rem)", drift = 5, className = "" }: CarouselRingProps) {
  const view = React.useRef<HTMLDivElement>(null);
  const hub = React.useRef<HTMLUListElement>(null);
  const spin = React.useRef({ angle: 0, speed: 0, goal: null as number | null, held: false, rest: 0 });
  const [at, setAt] = React.useState(0);
  // A ring needs enough pictures to go round, so a short list goes round more than once.
  const rounds = items.length ? Math.ceil(8 / items.length) : 0;
  const total = items.length * Math.max(1, rounds);
  const gap = 360 / Math.max(1, total);

  React.useEffect(() => {
    const element = view.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = spin.current;
    let frame = 0;
    let last = 0;
    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      const step = Math.min(0.05, (time - last) / 1000 || 0);
      last = time;
      if (now.goal !== null) {
        now.angle += (now.goal - now.angle) * (still ? 1 : 1 - Math.exp(-step * 7));
        if (Math.abs(now.goal - now.angle) < 0.05) [now.angle, now.goal, now.rest] = [now.goal, null, time + 2600];
      } else if (!now.held && Math.abs(now.speed) > 6) {
        now.angle += now.speed * step;
        now.speed *= Math.exp(-step * 2.2);
        // Slow enough: glide to whichever is closest to the front.
        if (Math.abs(now.speed) <= 24) [now.goal, now.speed] = [Math.round((now.angle + now.speed * 0.25) / gap) * gap, 0];
      } else if (!now.held && !still && drift && time > now.rest && !element.matches(":hover, :focus-within")) {
        now.angle -= drift * step;
      }
      hub.current!.style.setProperty("--turn", `${now.angle.toFixed(3)}deg`);
      [...hub.current!.children].forEach((child, index) => {
        const facing = Math.cos(((index * gap + now.angle) * Math.PI) / 180);
        // Each picture is placed by itself and stacked by depth, which every browser draws the same way.
        (child as HTMLElement).style.zIndex = String(Math.round(facing * 100) + 100);
        (child as HTMLElement).style.setProperty("--light", (0.3 + Math.max(0, facing) * 0.7).toFixed(3));
      });
      const front = ((Math.round(-now.angle / gap) % total) + total) % total;
      setAt(front % items.length);
    };
    // Nothing turns while it is off the screen.
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry!.isIntersecting) frame = requestAnimationFrame(draw);
    });
    watch.observe(element);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [gap, total, items.length, drift]);

  const go = (step: number) => {
    const now = spin.current;
    now.speed = 0;
    now.goal = (Math.round((now.goal ?? now.angle) / gap) - step) * gap;
  };
  const grab = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const now = spin.current;
    const element = event.currentTarget;
    const width = hub.current!.offsetWidth;
    let last = { x: event.clientX, time: event.timeStamp };
    Object.assign(now, { held: true, goal: null, speed: 0 });
    element.setPointerCapture(event.pointerId);
    const onMove = (next: PointerEvent) => {
      const turned = ((next.clientX - last.x) / width) * gap * 0.9;
      now.angle += turned;
      now.speed = now.speed * 0.6 + (turned / Math.max(0.008, (next.timeStamp - last.time) / 1000)) * 0.4;
      last = { x: next.clientX, time: next.timeStamp };
    };
    const drop = (next: PointerEvent) => {
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerup", drop);
      element.removeEventListener("pointercancel", drop);
      now.held = false;
      // Held still before letting go means no push.
      if (next.timeStamp - last.time > 90) now.speed = 0;
      now.speed = Math.max(-540, Math.min(540, now.speed));
      if (Math.abs(now.speed) < 24) [now.goal, now.speed] = [Math.round(now.angle / gap) * gap, 0];
    };
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerup", drop);
    element.addEventListener("pointercancel", drop);
  };
  const arrow = (path: string) => <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d={path} /></svg>;
  // How far out each picture has to stand for its edges to clear its neighbours.
  const reach = (0.56 / Math.tan(Math.PI / Math.max(3, total))).toFixed(3);
  return (
    <section className={`nv-ring ${className}`} aria-roledescription="carousel" aria-label={label} style={{ "--card": cardWidth, "--reach": `calc(var(--card) * ${reach})` } as React.CSSProperties}>
      <style href="nv-carousel-ring" precedence="novara">{css}</style>
      <div
        ref={view}
        className="nv-ring-view"
        tabIndex={0}
        role="group"
        aria-label={`${label}. Use the arrow keys to turn it.`}
        onPointerDown={grab}
        onKeyDown={(event) => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
          if (!step) return;
          event.preventDefault();
          go(step);
        }}
      >
        <ul ref={hub} className="nv-ring-hub">
          {Array.from({ length: total }, (_, index) => {
            const item = items[index % items.length]!;
            const copy = index >= items.length;
            return <li key={index} aria-hidden={copy || undefined} style={{ "--spot": `${index * gap}deg` } as React.CSSProperties}><img src={item.src} alt={copy ? "" : item.alt} draggable={false} /></li>;
          })}
        </ul>
      </div>
      <div className="nv-ring-foot">
        <button type="button" aria-label="Previous" onClick={() => go(-1)}>{arrow("M6 1L1 6l5 5M1 6h15")}</button>
        <p>{items[at]?.title}</p>
        <button type="button" aria-label="Next" onClick={() => go(1)}>{arrow("M10 1l5 5-5 5M15 6H0")}</button>
      </div>
    </section>
  );
}
