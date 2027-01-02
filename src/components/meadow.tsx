"use client";

import * as React from "react";
import { useScene } from "./scene";

export interface MeadowProps {
  /** Wheat is golden, all one height, and has ears. */
  kind?: "grass" | "wheat";
  /** How much of the height the tallest of it takes up, from 0 to 1. */
  height?: number;
  /** 0 is a still evening and 1 is blowing hard. */
  wind?: number;
  /** From the back to the front, as any three CSS colours. */
  colours?: readonly [back: string, middle: string, front: string];
  className?: string;
}

const css = `
.nv-meadow { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.nv-meadow canvas { display: block; width: 100%; height: 100%; }`;
const COLOURS = { grass: ["#86a96c", "#4f8a4a", "#2a5c3b"], wheat: ["#dcc07c", "#cb9f48", "#94702f"] } as const;

/** Long grass along the bottom, leaning in the wind. It parts round the pointer or a finger and springs back after. */
export function Meadow({ kind = "grass", height: share = 0.42, wind = 0.4, colours, className = "" }: MeadowProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const paints = colours ?? COLOURS[kind];
  useScene(host, (canvas) => {
    const context = canvas.getContext("2d");
    if (!context) return null;
    let width = 0;
    let height = 0;
    let before = 0;
    let blades: { x: number; tall: number; wide: number; row: number; shade: number; own: number; lean: number; pace: number }[] = [];
    return {
      size(w, h, ratio) {
        width = w;
        height = h;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        const gap = kind === "wheat" ? 7 : 5;
        blades = [0, 1, 2].flatMap((row) => Array.from({ length: Math.ceil((w + 40) / gap) }, (_, index) => ({
          x: index * gap - 20 + Math.random() * gap * 1.6,
          tall: h * share * (0.98 - row * 0.24) * (0.62 + Math.random() * 0.38) * (kind === "wheat" ? 1 : 0.8 + 0.2 * Math.sin(index * 0.05 + row * 2)),
          wide: (kind === "wheat" ? 1 : 2.1 + Math.random() * 1.6) * (0.8 + row * 0.2),
          row,
          shade: Math.floor(Math.random() * 3),
          own: (Math.random() - 0.5) * 0.5,
          lean: 0,
          pace: 0,
        })));
      },
      draw(now, hand, still) {
        const passed = Math.min(0.05, now - before);
        before = now;
        context.clearRect(0, 0, width, height);
        const t = still ? 2 : now;
        for (const blade of blades) {
          // Gusts run across the field, so neighbours lean together and the far side follows a moment later.
          const gust = Math.sin(blade.x * 0.006 - t * 1.25 + blade.row * 0.5) + 0.5 * Math.sin(blade.x * 0.019 - t * 2.3) + 0.22 * Math.sin(t * 4.1 + blade.own * 20);
          let want = blade.own * 0.6 + wind * (0.28 + gust * 0.3);
          const away = blade.x - hand.x;
          if (hand.on && hand.y > height - blade.tall * 1.15 && Math.abs(away) < 95) want += Math.sign(away || 1) * (1 - Math.abs(away) / 95) ** 1.5 * 1.15;
          if (still) blade.lean = want;
          else {
            blade.pace += ((want - blade.lean) * 46 - blade.pace * 6.5) * passed;
            blade.lean += blade.pace * passed;
          }
        }
        for (let row = 0; row < 3; row++) {
          for (let shade = 0; shade < 3; shade++) {
            context.beginPath();
            for (const blade of blades) {
              if (blade.row !== row || blade.shade !== shade) continue;
              const { x, tall, wide, lean } = blade;
              const [tipX, tipY] = [x + Math.sin(lean) * tall, height + 3 - Math.cos(lean) * tall];
              const [midX, midY] = [x + Math.sin(lean * 0.35) * tall * 0.52, height + 3 - tall * 0.55];
              context.moveTo(x - wide, height + 3);
              context.quadraticCurveTo(midX - wide * 0.7, midY, tipX, tipY);
              context.quadraticCurveTo(midX + wide * 0.7, midY, x + wide, height + 3);
              if (kind === "wheat") {
                // The ear: grains in pairs up the last quarter, pointing the way the stalk does.
                const [dx, dy] = [tipX - midX, tipY - midY];
                const long = Math.hypot(dx, dy);
                const [ux, uy] = [dx / long, dy / long];
                const grain = 2.3 + row * 0.7;
                for (let pair = 0; pair < 6; pair++) {
                  const [gx, gy] = [tipX - ux * grain * pair * 1.55, tipY - uy * grain * pair * 1.55];
                  for (const side of pair ? [-1, 1] : [0]) {
                    const [cx, cy] = [gx - uy * side * grain * 0.72, gy + ux * side * grain * 0.72];
                    context.moveTo(cx + ux * grain * 1.5, cy + uy * grain * 1.5);
                    context.quadraticCurveTo(cx - uy * grain * 0.8, cy + ux * grain * 0.8, cx - ux * grain, cy - uy * grain);
                    context.quadraticCurveTo(cx + uy * grain * 0.8, cy - ux * grain * 0.8, cx + ux * grain * 1.5, cy + uy * grain * 1.5);
                  }
                }
              }
            }
            context.globalAlpha = 1;
            context.fillStyle = paints[row]!;
            context.fill();
            // The same colour a little darker or lighter, so no two beside each other look cut from one sheet.
            if (shade) {
              context.globalAlpha = shade === 1 ? 0.2 : 0.13;
              context.fillStyle = shade === 1 ? "#000" : "#fff";
              context.fill();
            }
          }
        }
        context.globalAlpha = 1;
      },
    };
  }, [kind, share, wind, paints.join()].join("|"));
  return (
    <div ref={host} className={`nv-meadow ${className}`} aria-hidden="true">
      <style href="nv-meadow" precedence="novara">{css}</style>
    </div>
  );
}
