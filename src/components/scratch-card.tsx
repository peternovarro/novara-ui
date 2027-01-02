"use client";

import * as React from "react";

export interface ScratchCardProps {
  /** What is under the foil. */
  children: React.ReactNode;
  /** Printed on the foil. */
  cover?: string;
  /** How much has to be gone before the rest falls away, from 0 to 1. */
  enough?: number;
  /** Called once, when enough has gone or the button is pressed. */
  onReveal?: () => void;
  /** The button for anyone who cannot scratch. */
  revealLabel?: string;
  /** The foil, from dark to light, as any three CSS colours. */
  foil?: readonly [dark: string, middle: string, light: string];
  className?: string;
}

const css = `
.nv-scratch { display: grid; justify-items: center; gap: 0.5rem; width: 100%; max-width: 24rem; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-scratch-card { position: relative; width: 100%; overflow: hidden; border-radius: calc(var(--novara-radius-lg) + 4px); background: var(--novara-color-surface); box-shadow: 0 1px 2px rgb(0 0 0 / 0.2), 0 18px 34px -22px rgb(0 0 0 / 0.6); }
.nv-scratch-under { display: grid; place-content: center; justify-items: center; box-sizing: border-box; min-height: 12rem; padding: 1.5rem; text-align: center; }
.nv-scratch-foil { position: absolute; inset: 0; width: 100%; height: 100%; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; transition: opacity 620ms, scale 620ms var(--novara-ease); }
.nv-scratch-foil:active { cursor: grabbing; }
.nv-scratch-foil[data-gone] { opacity: 0; scale: 1.06; pointer-events: none; }
.nv-scratch > button { min-height: 2.75rem; padding: 0 0.75rem; border: 0; background: none; color: inherit; font: 600 1rem/1.3 var(--novara-font-body); text-decoration: underline var(--novara-color-accent) 2px; text-underline-offset: 0.3em; cursor: pointer; transition: opacity 300ms; }
.nv-scratch > button[data-gone] { visibility: hidden; opacity: 0; }
.nv-scratch > button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .nv-scratch-foil { transition: none; } }`;

/** Foil to scratch away with a finger, and whatever you like underneath. There is a button as well, so nobody is left out. */
export function ScratchCard({ children, cover = "Scratch here", enough = 0.5, onReveal, revealLabel = "Show me instead", foil = ["#8d98a5", "#b9c3cd", "#e9eef2"], className = "" }: ScratchCardProps) {
  const [gone, setGone] = React.useState(false);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const under = React.useRef<HTMLDivElement>(null);
  const last = React.useRef<[number, number] | null>(null);
  // Counted in squares, which is far quicker than asking the canvas what is left of it.
  const rubbed = React.useRef(new Set<number>());
  const foilKey = foil.join("|");

  React.useEffect(() => {
    const element = canvas.current!;
    const resize = new ResizeObserver(() => {
      const context = element.getContext("2d");
      const { clientWidth: width, clientHeight: height } = element;
      if (!context || !width) return;
      const ratio = Math.min(window.devicePixelRatio, 2);
      element.width = width * ratio;
      element.height = height * ratio;
      context.scale(ratio, ratio);
      rubbed.current.clear();
      const [dark, middle, light] = foilKey.split("|") as [string, string, string];
      const shine = context.createLinearGradient(0, 0, width, height);
      [dark, middle, light, middle, dark, middle, light].forEach((colour, index) => shine.addColorStop(index / 6, colour));
      context.fillStyle = shine;
      context.fillRect(0, 0, width, height);
      context.strokeStyle = "rgb(255 255 255 / 0.22)";
      context.lineWidth = 1;
      context.beginPath();
      for (let x = -height; x < width; x += 7) {
        context.moveTo(x, height);
        context.lineTo(x + height, 0);
      }
      context.stroke();
      const style = getComputedStyle(element);
      let size = 30;
      do context.font = `${style.fontWeight} ${--size}px ${style.fontFamily}`;
      while (size > 14 && context.measureText(cover).width > width - 40);
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = "#1b232c";
      context.fillText(cover, width / 2, height / 2);
      context.globalCompositeOperation = "destination-out";
      context.lineCap = context.lineJoin = "round";
      // Rubbing out takes away as much as the stroke is solid, whatever its colour.
      context.strokeStyle = "#000";
    });
    resize.observe(element);
    return () => resize.disconnect();
  }, [cover, foilKey]);

  const reveal = (byButton: boolean) => {
    setGone(true);
    onReveal?.();
    if (byButton) requestAnimationFrame(() => under.current?.focus({ preventScroll: true }));
  };
  const rub = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const element = event.currentTarget;
    const context = element.getContext("2d");
    const box = element.getBoundingClientRect();
    const now: [number, number] = [event.clientX - box.left, event.clientY - box.top];
    const from = last.current ?? now;
    last.current = now;
    if (!context) return;
    context.lineWidth = Math.max(34, box.width * 0.12);
    context.beginPath();
    context.moveTo(...from);
    context.lineTo(now[0] + 0.1, now[1]);
    context.stroke();
    const [columns, rows, reach] = [20, 12, context.lineWidth / 2];
    const steps = Math.ceil(Math.hypot(now[0] - from[0], now[1] - from[1]) / 8) + 1;
    for (let step = 1; step <= steps; step++) {
      const [x, y] = [from[0] + ((now[0] - from[0]) * step) / steps, from[1] + ((now[1] - from[1]) * step) / steps];
      for (let square = 0; square < columns * rows; square++) {
        if (Math.hypot(((square % columns) + 0.5) * (box.width / columns) - x, (Math.floor(square / columns) + 0.5) * (box.height / rows) - y) < reach) rubbed.current.add(square);
      }
    }
    if (!gone && rubbed.current.size / (columns * rows) >= enough) reveal(false);
  };
  return (
    <div className={`nv-scratch ${className}`}>
      <style href="nv-scratch-card" precedence="novara">{css}</style>
      <div className="nv-scratch-card">
        <div ref={under} className="nv-scratch-under" tabIndex={-1} role="status" style={{ outline: "none" }}>
          {/* Out of reach of the keyboard and of screen readers until it is earned, and then read out. */}
          <div inert={!gone}>{children}</div>
        </div>
        <canvas
          ref={canvas}
          className="nv-scratch-foil"
          data-gone={gone || undefined}
          aria-hidden="true"
          style={{ fontFamily: "var(--novara-font-display)", fontWeight: "var(--novara-weight-title, 400)" }}
          onPointerDown={(event) => {
            if (event.button) return;
            event.currentTarget.setPointerCapture?.(event.pointerId);
            last.current = null;
            rub(event);
          }}
          onPointerMove={(event) => last.current && rub(event)}
          onPointerUp={() => (last.current = null)}
          onPointerCancel={() => (last.current = null)}
        />
      </div>
      <button type="button" data-gone={gone || undefined} onClick={() => reveal(true)}>{revealLabel}</button>
    </div>
  );
}
