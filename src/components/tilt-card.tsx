"use client";

import * as React from "react";

export interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Most it leans, in degrees. */
  tilt?: number;
  /** Strength of the light sliding over the surface, from 0 to 1. */
  glare?: number;
}

const css = `
.nv-tilt { perspective: 900px; }
.nv-tilt-body { position: relative; border-radius: calc(var(--novara-radius-lg) + 8px); overflow: hidden; background: var(--novara-color-surface); color: var(--novara-color-text); transform: rotateX(calc(var(--ry, 0) * 1deg)) rotateY(calc(var(--rx, 0) * 1deg)); transform-style: preserve-3d; box-shadow: calc(var(--rx, 0) * -1.2px) calc(24px + var(--ry, 0) * 1.2px) 44px -26px rgb(0 0 0 / 0.75), 0 0 0 1px var(--novara-color-border); transition: transform 620ms var(--novara-ease), box-shadow 620ms var(--novara-ease); }
.nv-tilt[data-live] .nv-tilt-body { transition-duration: 90ms; }
.nv-tilt-body::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0; background: radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgb(255 255 255 / var(--glare)), transparent 55%); mix-blend-mode: soft-light; transition: opacity 420ms; }
.nv-tilt[data-live] .nv-tilt-body::after { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .nv-tilt-body { transform: none; transition: none; } }`;

/** Leans towards the pointer and catches the light. A finger does it too, while the page keeps scrolling. */
export function TiltCard({ tilt = 9, glare = 0.75, className = "", style, children, ...rest }: TiltCardProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [live, setLive] = React.useState(false);
  const lean = (at: { clientX: number; clientY: number }) => {
    const element = ref.current!;
    const box = element.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (at.clientX - box.left) / box.width));
    const y = Math.min(1, Math.max(0, (at.clientY - box.top) / box.height));
    element.style.setProperty("--rx", String((x - 0.5) * 2 * tilt));
    element.style.setProperty("--ry", String((0.5 - y) * 2 * tilt));
    element.style.setProperty("--gx", `${x * 100}%`);
    element.style.setProperty("--gy", `${y * 100}%`);
    setLive(true);
  };
  const rest0 = () => {
    ref.current!.style.setProperty("--rx", "0");
    ref.current!.style.setProperty("--ry", "0");
    setLive(false);
  };
  return (
    <div
      {...rest}
      ref={ref}
      className={`nv-tilt ${className}`}
      data-live={live || undefined}
      style={{ ...style, "--glare": glare } as React.CSSProperties}
      onPointerMove={(event) => event.pointerType !== "touch" && lean(event)}
      onPointerLeave={(event) => event.pointerType !== "touch" && rest0()}
      onTouchStart={(event) => lean(event.touches[0]!)}
      onTouchMove={(event) => lean(event.touches[0]!)}
      onTouchEnd={rest0}
      onTouchCancel={rest0}
    >
      <style href="nv-tilt-card" precedence="novara">{css}</style>
      <div className="nv-tilt-body">{children}</div>
    </div>
  );
}
