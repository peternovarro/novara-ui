"use client";

import * as React from "react";

export interface LoupeProps {
  src: string;
  alt: string;
  /** Sharper file for the lens. Falls back to src. */
  zoomSrc?: string;
  zoom?: number;
  /** Lens diameter in pixels. */
  size?: number;
  /** Where the lens rests before anyone touches it, as fractions of the image. Pass null to hide it. */
  rest?: readonly [x: number, y: number] | null;
  className?: string;
}

const css = `
.nv-loupe { position: relative; display: block; margin: 0; cursor: none; touch-action: pan-y; outline: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.nv-loupe img { display: block; width: 100%; height: auto; border-radius: var(--novara-radius-md); }
.nv-loupe:focus-visible img { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-loupe-lens {
  position: absolute; top: 0; left: 0; box-sizing: border-box; border-radius: 50%; background-color: var(--novara-color-surface); background-repeat: no-repeat; touch-action: none;
  border: 3px solid color-mix(in oklab, var(--novara-color-text) 85%, transparent);
  box-shadow: 0 20px 40px -12px rgb(0 0 0 / 0.6), inset 0 0 0 1px rgb(0 0 0 / 0.35), inset 0 10px 28px rgb(255 255 255 / 0.18), inset 0 -14px 30px rgb(0 0 0 / 0.28);
}`;

export function Loupe({ src, alt, zoomSrc = src, zoom = 3, size = 170, rest = [0.5, 0.5], className = "" }: LoupeProps) {
  const figure = React.useRef<HTMLElement>(null);
  const [box, setBox] = React.useState({ width: 0, height: 0 });
  const [point, setPoint] = React.useState<readonly [number, number] | null>(null);

  React.useEffect(() => {
    const element = figure.current!;
    const observer = new ResizeObserver(() => setBox({ width: element.clientWidth, height: element.clientHeight }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  const at = point ?? rest;
  // How far from the middle of the lens a finger took hold of it, so it never jumps under the fingertip.
  const grip = React.useRef<readonly [number, number]>([0, 0]);
  const follow = (event: React.PointerEvent) => {
    const rect = figure.current!.getBoundingClientRect();
    const [dx, dy] = event.pointerType === "touch" ? grip.current : [0, 0];
    setPoint([clamp((event.clientX - dx - rect.left) / rect.width), clamp((event.clientY - dy - rect.top) / rect.height)]);
  };
  const grab = (event: React.PointerEvent) => {
    const lens = (event.target as HTMLElement).closest(".nv-loupe-lens")?.getBoundingClientRect();
    grip.current = lens ? [event.clientX - lens.left - lens.width / 2, event.clientY - lens.top - lens.height / 2] : [0, 0];
    follow(event);
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowLeft: [-0.04, 0], ArrowRight: [0.04, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04] }[event.key];
    if (!step) return;
    event.preventDefault();
    const [x, y] = point ?? rest ?? [0.5, 0.5];
    setPoint([clamp(x + step[0]!), clamp(y + step[1]!)]);
  };

  const x = (at?.[0] ?? 0) * box.width;
  const y = (at?.[1] ?? 0) * box.height;
  const inner = size / 2 - 3;
  return (
    <figure ref={figure} className={`nv-loupe ${className}`} role="group" aria-label={`${alt}. Magnifier: use the arrow keys to move the lens.`} tabIndex={0}
      onPointerMove={follow} onPointerDown={grab} onPointerLeave={(event) => event.pointerType !== "touch" && setPoint(null)} onKeyDown={onKeyDown} onBlur={() => setPoint(null)}>
      <style href="nv-loupe" precedence="novara">{css}</style>
      <img src={src} alt={alt} draggable={false} />
      {at && box.width > 0 ? (
        <span
          className="nv-loupe-lens"
          aria-hidden="true"
          style={{
            width: size,
            height: size,
            transform: `translate(${x - size / 2}px, ${y - size / 2}px)`,
            backgroundImage: `url("${zoomSrc}")`,
            backgroundSize: `${box.width * zoom}px ${box.height * zoom}px`,
            backgroundPosition: `${inner - x * zoom}px ${inner - y * zoom}px`,
          }}
        />
      ) : null}
    </figure>
  );
}
