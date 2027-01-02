"use client";

import * as React from "react";

export interface PanoramaProps {
  headline?: string;
  text?: string;
  /** A wide picture, at least twice as wide as it is tall. */
  image: { src: string; alt: string; width: number; height: number };
  /** What can be seen, named on the picture. at is how far across and down, each from 0 to 1. */
  spots?: readonly { label: string; note?: string; at: readonly [x: number, y: number] }[];
  /** Where to look first, from 0 on the left to 1 on the right. */
  start?: number;
}

const css = `
.nv-pano { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-pano-head { padding: clamp(3.5rem, 9cqw, 7rem) var(--novara-gutter, 1.25rem) clamp(1.5rem, 4cqw, 2.75rem); }
.nv-pano h2 { margin: 0; font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-pano-head p { max-width: 46ch; margin: 1rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-pano-view { position: relative; }
.nv-pano-view::before, .nv-pano-view::after { content: ""; position: absolute; z-index: 1; inset: 0 auto 0 0; width: 9%; background: linear-gradient(90deg, rgb(6 10 16 / 0.4), transparent); pointer-events: none; }
.nv-pano-view::after { inset: 0 0 0 auto; transform: scaleX(-1); }
.nv-pano-scroll { overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; scrollbar-width: none; cursor: grab; -webkit-overflow-scrolling: touch; }
.nv-pano-scroll::-webkit-scrollbar { display: none; }
.nv-pano-scroll[data-held] { cursor: grabbing; user-select: none; -webkit-user-select: none; }
.nv-pano-scroll:focus-visible { outline: 3px solid var(--novara-color-accent); outline-offset: -3px; }
/* Tall enough to fill the space from side to side even when the picture is not very wide. */
.nv-pano-wide { --tall: max(clamp(20rem, 52cqw, 38rem), calc(115cqw / var(--shape))); position: relative; width: calc(var(--tall) * var(--shape)); height: var(--tall); }
.nv-pano-wide img { display: block; width: 100%; height: 100%; }
.nv-pano-spot { position: absolute; top: 1.25rem; left: calc(var(--x) * 100%); height: calc(var(--y) * var(--tall) - 1.25rem); padding-left: 0.625rem; border-left: 1.5px solid #fff; color: #fff; font-size: 1rem; font-weight: 700; line-height: 1.3; white-space: nowrap; text-shadow: 0 1px 10px rgb(0 0 0 / 0.75), 0 0 2px rgb(0 0 0 / 0.6); }
.nv-pano-spot[data-left] { right: calc((1 - var(--x)) * 100%); left: auto; padding: 0 0.625rem 0 0; border: 0; border-right: 1.5px solid #fff; text-align: right; }
.nv-pano-spot::after { content: ""; position: absolute; bottom: -4px; left: -4.75px; width: 8px; height: 8px; border-radius: 50%; background: #fff; box-shadow: 0 0 6px rgb(0 0 0 / 0.5); }
.nv-pano-spot[data-left]::after { right: -4.75px; left: auto; }
.nv-pano-spot small { display: block; font-size: var(--novara-text-sm); font-weight: 600; }
.nv-pano-map { position: relative; width: min(22rem, calc(100% - 2 * var(--novara-gutter, 1.25rem))); margin: 1rem auto clamp(2.5rem, 6cqw, 4.5rem); overflow: hidden; border-radius: 4px; cursor: pointer; touch-action: pan-y; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.nv-pano-map img { display: block; width: 100%; height: 3.25rem; object-fit: cover; opacity: 0.55; }
.nv-pano-map i { position: absolute; inset: 0 auto 0 0; box-sizing: border-box; width: calc(var(--part, 0.3) * 100%); border: 2px solid var(--novara-color-text); border-radius: 4px; transform: translateX(calc(var(--at, 0) * (1 / var(--part, 0.3) - 1) * 100%)); }`;

/** A wide view to look along, with the names of what can be seen. Drag it, swipe it, use the arrow keys or press the small one underneath. */
export function Panorama({ headline, text, image, spots = [], start = 0.5 }: PanoramaProps) {
  const scroll = React.useRef<HTMLDivElement>(null);
  const map = React.useRef<HTMLDivElement>(null);
  const pull = React.useRef<{ x: number; from: number; speed: number; last: number; time: number } | null>(null);
  const glide = React.useRef(0);

  const read = () => {
    const { scrollLeft, scrollWidth, clientWidth } = scroll.current!;
    map.current?.style.setProperty("--part", String(Math.min(1, clientWidth / Math.max(1, scrollWidth))));
    map.current?.style.setProperty("--at", String(scrollLeft / Math.max(1, scrollWidth - clientWidth)));
  };
  React.useEffect(() => {
    const element = scroll.current!;
    let placed = false;
    const resize = new ResizeObserver(() => {
      if (!placed) element.scrollLeft = start * (element.scrollWidth - element.clientWidth);
      placed = true;
      read();
    });
    resize.observe(element);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(glide.current);
    };
    // Where it starts only matters once.
  }, []);

  // A finger scrolls it by itself. This is for a mouse, which cannot.
  const release = (event: React.PointerEvent) => {
    const held = pull.current;
    pull.current = null;
    delete scroll.current!.dataset.held;
    if (!held || event.timeStamp - held.time > 80 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let { speed } = held;
    const roll = () => {
      speed *= 0.94;
      scroll.current!.scrollLeft -= speed * 16;
      if (Math.abs(speed) > 0.02) glide.current = requestAnimationFrame(roll);
    };
    glide.current = requestAnimationFrame(roll);
  };
  const jump = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const element = scroll.current!;
    cancelAnimationFrame(glide.current);
    element.scrollLeft = ((event.clientX - box.left) / box.width) * element.scrollWidth - element.clientWidth / 2;
  };
  return (
    <section className="nv-pano" aria-label={headline ?? "The view"}>
      <style href="nv-panorama" precedence="novara">{css}</style>
      {headline || text ? <div className="nv-pano-head">{headline ? <h2>{headline}</h2> : null}{text ? <p>{text}</p> : null}</div> : null}
      <div className="nv-pano-view">
        <div
          ref={scroll}
          className="nv-pano-scroll"
          role="group"
          aria-label="Scroll to look left and right"
          tabIndex={0}
          onScroll={read}
          onPointerDown={(event) => {
            cancelAnimationFrame(glide.current);
            if (event.pointerType !== "mouse" || event.button) return;
            event.currentTarget.setPointerCapture?.(event.pointerId);
            event.currentTarget.dataset.held = "";
            pull.current = { x: event.clientX, from: scroll.current!.scrollLeft, speed: 0, last: event.clientX, time: event.timeStamp };
          }}
          onPointerMove={(event) => {
            const held = pull.current;
            if (!held) return;
            scroll.current!.scrollLeft = held.from - (event.clientX - held.x);
            held.speed = held.speed * 0.6 + ((event.clientX - held.last) / Math.max(1, event.timeStamp - held.time)) * 0.4;
            held.last = event.clientX;
            held.time = event.timeStamp;
          }}
          onPointerUp={release}
          onPointerCancel={release}
        >
          <div className="nv-pano-wide" style={{ "--shape": image.width / image.height } as React.CSSProperties}>
            <img {...image} draggable={false} />
            {spots.map((spot) => <div key={spot.label} className="nv-pano-spot" data-left={spot.at[0] > 0.86 || undefined} style={{ "--x": spot.at[0], "--y": spot.at[1] } as React.CSSProperties}>{spot.label}{spot.note ? <small>{spot.note}</small> : null}</div>)}
          </div>
        </div>
      </div>
      <div
        ref={map}
        className="nv-pano-map"
        aria-hidden="true"
        onPointerDown={(event) => {
          if (event.button) return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          jump(event);
        }}
        onPointerMove={(event) => event.buttons & 1 ? jump(event) : undefined}
      >
        <img src={image.src} alt="" draggable={false} /><i />
      </div>
    </section>
  );
}
