"use client";

import * as React from "react";

export interface LanternProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Reach of the light in pixels. */
  radius?: number;
  /** 0 leaves the room bright, 1 makes it pitch black. */
  darkness?: number;
  /** Where the light waits when no one is holding it, as fractions. */
  rest?: readonly [x: number, y: number];
}

const css = `
@property --nv-lantern-flicker { syntax: "<number>"; inherits: true; initial-value: 1; }
.nv-lantern { position: relative; overflow: hidden; -webkit-touch-callout: none; animation: nv-lantern-flicker 3.4s ease-in-out infinite; }
.nv-lantern::before, .nv-lantern::after { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; }
.nv-lantern::before {
  background: rgb(3 5 9 / var(--dark));
  mask-image: radial-gradient(circle calc(var(--radius) * var(--nv-lantern-flicker)) at var(--x) var(--y), transparent 12%, rgb(0 0 0 / 0.55) 58%, black);
}
.nv-lantern::after {
  mix-blend-mode: multiply;
  background: radial-gradient(circle calc(var(--radius) * 1.1 * var(--nv-lantern-flicker)) at var(--x) var(--y), rgb(255 214 150), rgb(255 158 84) 85%);
}
@keyframes nv-lantern-flicker { 0%, 100% { --nv-lantern-flicker: 1; } 22% { --nv-lantern-flicker: 0.95; } 31% { --nv-lantern-flicker: 1.03; } 58% { --nv-lantern-flicker: 0.97; } 74% { --nv-lantern-flicker: 1.04; } }
@media (prefers-reduced-motion: reduce) { .nv-lantern { animation: none; } }`;

/** Dims whatever is inside and lets the pointer, or a finger, carry a warm light across it. */
export function Lantern({ radius = 220, darkness = 0.82, rest = [0.5, 0.5], className = "", style, children, ...props }: LanternProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [restX, restY] = rest;

  React.useEffect(() => {
    const element = ref.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const light = { x: restX, y: restY, toX: restX, toY: restY };
    let frame = 0;
    const draw = () => {
      const ease = still ? 1 : 0.14;
      light.x += (light.toX - light.x) * ease;
      light.y += (light.toY - light.y) * ease;
      element.style.setProperty("--x", `${light.x * 100}%`);
      element.style.setProperty("--y", `${light.y * 100}%`);
      const moving = Math.abs(light.toX - light.x) + Math.abs(light.toY - light.y) > 0.001;
      frame = moving ? requestAnimationFrame(draw) : 0;
    };
    const aim = (x: number, y: number) => {
      light.toX = x;
      light.toY = y;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const point = (at: { clientX: number; clientY: number }) => {
      const rect = element.getBoundingClientRect();
      aim((at.clientX - rect.left) / rect.width, (at.clientY - rect.top) / rect.height);
    };
    const move = (event: PointerEvent) => event.pointerType !== "touch" && point(event);
    const leave = (event: PointerEvent) => event.pointerType !== "touch" && aim(restX, restY);
    // On a touch screen, dragging the light itself moves it anywhere. A drag that starts in the dark still scrolls the page.
    let carrying = false;
    const pickUp = (event: TouchEvent) => {
      const finger = event.touches[0]!;
      const rect = element.getBoundingClientRect();
      carrying = Math.hypot(finger.clientX - rect.left - light.x * rect.width, finger.clientY - rect.top - light.y * rect.height) < 72;
      point(finger);
    };
    const carry = (event: TouchEvent) => {
      if (carrying && event.cancelable) event.preventDefault();
      point(event.touches[0]!);
    };
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("touchstart", pickUp, { passive: true });
    element.addEventListener("touchmove", carry, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("touchstart", pickUp);
      element.removeEventListener("touchmove", carry);
    };
  }, [restX, restY]);

  const vars = { "--radius": `${radius}px`, "--dark": darkness, "--x": `${restX * 100}%`, "--y": `${restY * 100}%` };
  return (
    <div {...props} ref={ref} className={`nv-lantern ${className}`} style={{ ...vars, ...style } as React.CSSProperties}>
      <style href="nv-lantern" precedence="novara">{css}</style>
      {children}
    </div>
  );
}
