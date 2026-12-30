"use client";

import * as React from "react";

export interface ContourFieldProps {
  /** Pixels between sample points. Smaller is smoother and costs more. */
  cell?: number;
  /** Number of height lines. */
  levels?: number;
  speed?: number;
  /** How far the pointer pushes the ground up. 0 turns it off. */
  lift?: number;
  className?: string;
}

const css = `
.nv-contour { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.nv-contour canvas { display: block; width: 100%; height: 100%; }`;

/** Which cell edges each marching-squares case joins: 0 top, 1 right, 2 bottom, 3 left. */
const EDGES = [[], [3, 2], [2, 1], [3, 1], [0, 1], [0, 3, 2, 1], [0, 2], [0, 3], [0, 3], [0, 2], [0, 1, 3, 2], [0, 1], [3, 1], [2, 1], [3, 2], []];

/** A living survey map. Lines take the text colour of whatever it sits in, and the ground rises under the pointer. */
export function ContourField({ cell = 9, levels = 11, speed = 1, lift = 0.55, className = "" }: ContourFieldProps) {
  const host = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const element = host.current!;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return;
    element.append(canvas);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, toX: 0, toY: 0, push: 0, toPush: 0 };
    let width = 0;
    let height = 0;
    let field = new Float32Array(0);

    const draw = (now: number) => {
      const t = still ? 4 : 4 + (now / 1000) * 0.12 * speed;
      pointer.x += (pointer.toX - pointer.x) * 0.1;
      pointer.y += (pointer.toY - pointer.y) * 0.1;
      pointer.push += (pointer.toPush - pointer.push) * 0.06;
      const columns = Math.ceil(width / cell) + 1;
      const rows = Math.ceil(height / cell) + 1;
      if (field.length !== columns * rows) field = new Float32Array(columns * rows);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < columns; i++) {
          const px = i * cell;
          const py = j * cell;
          const x = px / 210;
          const y = py / 210;
          const ground =
            Math.sin(x * 1.3 + t) * Math.cos(y * 1.7 - t * 0.7) +
            0.6 * Math.sin(x * 0.7 - y * 1.9 + t * 0.6) +
            0.35 * Math.cos(x * 2.9 + y * 2.3 - t * 1.1);
          const distance = ((px - pointer.x) ** 2 + (py - pointer.y) ** 2) / 18000;
          field[j * columns + i] = ground / 3.9 + 0.5 + pointer.push * lift * Math.exp(-distance);
        }
      }

      context.clearRect(0, 0, width, height);
      context.strokeStyle = getComputedStyle(element).color;
      for (let level = 1; level <= levels; level++) {
        const z = level / (levels + 1);
        // Every fourth line is heavier, as on a printed survey.
        context.lineWidth = level % 4 === 0 ? 1.4 : 0.8;
        context.globalAlpha = level % 4 === 0 ? 0.8 : 0.42;
        context.beginPath();
        for (let j = 0; j < rows - 1; j++) {
          for (let i = 0; i < columns - 1; i++) {
            const a = field[j * columns + i]!;
            const b = field[j * columns + i + 1]!;
            const c = field[(j + 1) * columns + i + 1]!;
            const d = field[(j + 1) * columns + i]!;
            const edges = EDGES[(a > z ? 8 : 0) | (b > z ? 4 : 0) | (c > z ? 2 : 0) | (d > z ? 1 : 0)]!;
            for (let e = 0; e < edges.length; e++) {
              const edge = edges[e]!;
              const x = edge === 1 ? 1 : edge === 3 ? 0 : edge === 0 ? (z - a) / (b - a) : (z - d) / (c - d);
              const y = edge === 0 ? 0 : edge === 2 ? 1 : edge === 1 ? (z - b) / (c - b) : (z - a) / (d - a);
              if (e % 2 === 0) context.moveTo((i + x) * cell, (j + y) * cell);
              else context.lineTo((i + x) * cell, (j + y) * cell);
            }
          }
        }
        context.stroke();
      }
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
      if (now - last < 32) return;
      last = now;
      draw(now);
    };
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry?.isIntersecting && !still) frame = requestAnimationFrame(loop);
    });
    watch.observe(element);
    let settle = 0;
    const raise = (clientX: number, clientY: number) => {
      window.clearTimeout(settle);
      const rect = element.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const inside = x > 0 && y > 0 && x < rect.width && y < rect.height;
      if (inside && pointer.push < 0.02) Object.assign(pointer, { x, y });
      if (inside) Object.assign(pointer, { toX: x, toY: y });
      pointer.toPush = inside ? 1 : 0;
    };
    const move = (event: PointerEvent) => event.pointerType !== "touch" && raise(event.clientX, event.clientY);
    // Pointer events stop when a finger starts to scroll the page. Touch events keep coming.
    const touch = (event: TouchEvent) => raise(event.touches[0]!.clientX, event.touches[0]!.clientY);
    const release = () => {
      settle = window.setTimeout(() => (pointer.toPush = 0), 900);
    };
    const quiet = { passive: true };
    window.addEventListener("pointermove", move, quiet);
    window.addEventListener("touchstart", touch, quiet);
    window.addEventListener("touchmove", touch, quiet);
    window.addEventListener("touchend", release, quiet);
    window.addEventListener("touchcancel", release, quiet);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("touchstart", touch);
      window.removeEventListener("touchmove", touch);
      window.removeEventListener("touchend", release);
      window.removeEventListener("touchcancel", release);
      resize.disconnect();
      watch.disconnect();
      canvas.remove();
    };
  }, [cell, levels, speed, lift]);

  return (
    <div ref={host} className={`nv-contour ${className}`} aria-hidden="true">
      <style href="nv-contour-field" precedence="novara">{css}</style>
    </div>
  );
}
