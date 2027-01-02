"use client";

import * as React from "react";
import { useScene } from "./scene";

export interface DraftingProps {
  /** Pixels across one small square. */
  square?: number;
  /** What one small square measures. */
  worth?: number;
  /** Written after every measurement. */
  unit?: string;
  /** Where the lines cross when nobody is pointing, across and down, each from 0 to 1. */
  rest?: readonly [x: number, y: number];
  className?: string;
}

const css = `
.nv-draft { position: absolute; inset: 0; overflow: hidden; font-family: var(--novara-font-body); pointer-events: none; }
.nv-draft canvas { display: block; width: 100%; height: 100%; }`;
const EDGE = 26;

/** Squared paper with a ruler along two sides. Two lines follow the pointer and measure where it is. Everything is drawn in the text colour. */
export function Drafting({ square = 20, worth = 10, unit = "mm", rest = [0.68, 0.6], className = "" }: DraftingProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const [restX, restY] = rest;
  useScene(host, (canvas) => {
    const context = canvas.getContext("2d");
    if (!context) return null;
    let width = 0;
    let height = 0;
    let began = 0;
    let was = "";
    const at = { x: NaN, y: NaN };
    return {
      size(w, h, ratio) {
        width = w;
        height = h;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        was = "";
      },
      draw(now, hand, still) {
        began ||= now;
        const goal = hand.on ? { x: Math.max(EDGE, hand.x), y: Math.max(EDGE, hand.y) } : { x: EDGE + (width - EDGE) * restX, y: EDGE + (height - EDGE) * restY };
        const ease = still || Number.isNaN(at.x) ? 1 : 0.24;
        at.x = ease === 1 ? goal.x : at.x + (goal.x - at.x) * ease;
        at.y = ease === 1 ? goal.y : at.y + (goal.y - at.y) * ease;
        // The paper rules itself once, from the corner outwards.
        const ruled = still ? 1 : Math.min(1, (now - began) / 1.5);
        const style = getComputedStyle(host.current!);
        const state = [ruled, Math.round(at.x * 4), Math.round(at.y * 4), style.color].join();
        if (state === was) return;
        was = state;
        context.clearRect(0, 0, width, height);
        context.strokeStyle = context.fillStyle = style.color;
        context.lineWidth = 1;
        context.font = `600 11px ${style.fontFamily}`;
        const rule = (index: number, along: number, across: number, upright: boolean) => {
          const place = Math.round(EDGE + index * square) + 0.5;
          if (place > along) return;
          const big = index % 5 === 0;
          const grow = Math.max(0, Math.min(1, ruled * 2.2 - (place / along) * 1.2));
          const end = EDGE + (across - EDGE) * (1 - (1 - grow) ** 3);
          context.globalAlpha = big ? 0.2 : 0.085;
          context.beginPath();
          if (upright) { context.moveTo(place, EDGE); context.lineTo(place, end); } else { context.moveTo(EDGE, place); context.lineTo(end, place); }
          context.stroke();
          const tick = index % 10 === 0 ? 11 : big ? 8 : 4;
          context.globalAlpha = 0.7 * grow;
          context.beginPath();
          if (upright) { context.moveTo(place, EDGE); context.lineTo(place, EDGE - tick); } else { context.moveTo(EDGE, place); context.lineTo(EDGE - tick, place); }
          context.stroke();
          if (index % 10 || !index) return;
          context.save();
          if (upright) context.translate(place + 3, 12);
          else { context.translate(12, place - 3); context.rotate(-Math.PI / 2); }
          context.fillText(String(index * worth), 0, 0);
          context.restore();
        };
        for (let index = 0; EDGE + index * square < width; index++) rule(index, width, height, true);
        for (let index = 0; EDGE + index * square < height; index++) rule(index, height, width, false);
        context.globalAlpha = 0.5;
        context.strokeRect(EDGE + 0.5, EDGE + 0.5, width, height);

        // Lines all the way across, and two measurements with an arrow at each end.
        const [x, y] = [Math.round(at.x) + 0.5, Math.round(at.y) + 0.5];
        context.globalAlpha = 0.55 * ruled;
        context.setLineDash([9, 4, 2, 4]);
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, height);
        context.moveTo(0, y);
        context.lineTo(width, y);
        context.stroke();
        context.setLineDash([]);
        context.globalAlpha = ruled;
        const arrow = (long: number) => {
          if (long < 18) return;
          context.beginPath();
          context.moveTo(0, 0);
          context.lineTo(long, 0);
          context.moveTo(7, -3);
          context.lineTo(0, 0);
          context.lineTo(7, 3);
          context.moveTo(long - 7, -3);
          context.lineTo(long, 0);
          context.lineTo(long - 7, 3);
          context.stroke();
        };
        const size = (pixels: number) => `${Math.round((pixels / square) * worth)} ${unit}`;
        const write = (words: string, long: number) => {
          const wide = context.measureText(words).width;
          if (long > wide + 12) context.fillText(words, (long - wide) / 2, -6);
        };
        context.font = `600 13px ${style.fontFamily}`;
        context.save();
        context.translate(EDGE, Math.min(height - 10, y + 24));
        arrow(x - EDGE);
        write(size(at.x - EDGE), x - EDGE);
        context.restore();
        context.save();
        context.translate(Math.min(width - 8, x + 24), y);
        context.rotate(-Math.PI / 2);
        arrow(y - EDGE);
        write(size(at.y - EDGE), y - EDGE);
        context.restore();
        context.beginPath();
        context.arc(x, y, 5, 0, Math.PI * 2);
        context.stroke();
        context.globalAlpha = 1;
      },
    };
  }, [square, worth, unit, restX, restY].join("|"), { rate: 60 });
  return (
    <div ref={host} className={`nv-draft ${className}`} aria-hidden="true">
      <style href="nv-drafting" precedence="novara">{css}</style>
    </div>
  );
}
