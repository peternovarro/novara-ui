"use client";

import * as React from "react";

export interface DotFieldProps {
  /** Pixels between dots. */
  gap?: number;
  /** Largest dot, in pixels across. */
  size?: number;
  speed?: number;
  /** How far the pointer pushes dots aside. 0 turns it off. */
  push?: number;
  className?: string;
}

const css = `
.nv-dots { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.nv-dots canvas { display: block; width: 100%; height: 100%; }`;

/** A halftone that breathes like a swell at sea and parts around the pointer. Dots take the text colour. */
export function DotField({ gap = 17, size = 10, speed = 1, push = 26, className = "" }: DotFieldProps) {
  const host = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const element = host.current!;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return;
    element.append(canvas);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hand = { x: -999, y: -999, toX: -999, toY: -999, on: 0, to: 0 };
    let width = 0;
    let height = 0;
    const draw = (now: number) => {
      const t = still ? 3 : (now / 1000) * speed;
      hand.x += (hand.toX - hand.x) * 0.16;
      hand.y += (hand.toY - hand.y) * 0.16;
      hand.on += (hand.to - hand.on) * 0.09;
      context.clearRect(0, 0, width, height);
      context.fillStyle = getComputedStyle(element).color;
      context.beginPath();
      for (let y = gap / 2; y < height + gap; y += gap) {
        for (let x = gap / 2; x < width + gap; x += gap) {
          const swell = Math.sin(x * 0.011 + y * 0.006 - t * 1.1) + Math.sin(y * 0.017 - x * 0.005 + t * 0.7) + Math.sin((x + y) * 0.008 + t * 0.45);
          let r = (size / 2) * (0.2 + 0.8 * Math.min(1, Math.max(0, (swell + 1.7) / 4)) ** 1.5);
          let px = x;
          let py = y;
          const dx = x - hand.x;
          const dy = y - hand.y;
          const far = Math.hypot(dx, dy) || 1;
          const near = Math.exp(-(far * far) / 9000) * hand.on;
          if (near > 0.01) {
            px += (dx / far) * push * near;
            py += (dy / far) * push * near;
            r += (size / 2) * near * 0.7;
          }
          context.moveTo(px + r, py);
          context.arc(px, py, r, 0, Math.PI * 2);
        }
      }
      context.fill();
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      width = element.clientWidth;
      height = element.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    });
    resize.observe(element);
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 30) return;
      last = now;
      draw(now);
    };
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry?.isIntersecting && !still) frame = requestAnimationFrame(loop);
    });
    watch.observe(element);
    const aim = (clientX: number, clientY: number) => {
      const box = element.getBoundingClientRect();
      const x = clientX - box.left;
      const y = clientY - box.top;
      hand.to = x > 0 && y > 0 && x < box.width && y < box.height ? 1 : 0;
      if (!hand.to) return;
      if (hand.on < 0.03) Object.assign(hand, { x, y });
      Object.assign(hand, { toX: x, toY: y });
    };
    const move = (event: PointerEvent) => event.pointerType !== "touch" && aim(event.clientX, event.clientY);
    const touch = (event: TouchEvent) => aim(event.touches[0]!.clientX, event.touches[0]!.clientY);
    const lift = () => (hand.to = 0);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    window.addEventListener("touchend", lift, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("touchstart", touch);
      window.removeEventListener("touchmove", touch);
      window.removeEventListener("touchend", lift);
      canvas.remove();
    };
  }, [gap, size, speed, push]);
  return <div ref={host} className={`nv-dots ${className}`} aria-hidden="true"><style href="nv-dot-field" precedence="novara">{css}</style></div>;
}
