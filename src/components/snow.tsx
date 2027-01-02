"use client";

import * as React from "react";
import { useScene } from "./scene";

export interface SnowProps {
  /** 0 is a few flakes and 1 is a blizzard. */
  density?: number;
  /** Which way it blows, from -1, hard to the left, to 1. */
  wind?: number;
  /** What it settles on besides the ground, as a CSS selector such as .card, looked for inside the parent. Pick things with an edge you can see. */
  settle?: string;
  /** Any CSS colour. */
  colour?: string;
  className?: string;
}

interface Ledge { element: Element | null; left: number; top: number; width: number; most: number; heap: Float32Array }

const css = `
.nv-snow { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.nv-snow canvas { display: block; width: 100%; height: 100%; }`;
/** Pixels between two measurements of how deep it is. */
const STEP = 3;

/** Snow that settles along the bottom and on top of whatever you choose. Brush it off with the pointer or a finger. Put it last inside a positioned element. */
export function Snow({ density = 0.5, wind = 0.15, settle, colour = "#fff", className = "" }: SnowProps) {
  const host = React.useRef<HTMLDivElement>(null);
  useScene(host, (canvas) => {
    const context = canvas.getContext("2d");
    if (!context) return null;
    let width = 0;
    let height = 0;
    let before = 0;
    let measured = 0;
    let handX = 0;
    let ledges: Ledge[] = [];
    let flakes: { x: number; y: number; z: number; sway: number; push: number }[] = [];
    const flake = (y = -10) => ({ x: Math.random() * (width + 200) - 100, y, z: Math.random(), sway: Math.random() * 7, push: 0 });

    const measure = (still: boolean) => {
      const box = host.current!.getBoundingClientRect();
      const found = settle ? [...host.current!.parentElement!.querySelectorAll(settle)] : [];
      ledges = [null, ...found].map((element) => {
        const rect = element?.getBoundingClientRect();
        const place = rect ? { left: rect.left - box.left, top: rect.top - box.top, width: rect.width } : { left: -STEP * 4, top: height, width: width + STEP * 8 };
        const count = Math.ceil(place.width / STEP) + 1;
        const was = ledges.find((ledge) => ledge.element === element);
        const most = element ? 11 : Math.min(38, height * 0.1);
        // Some has already fallen, so there is something to see straight away.
        const heap = was?.heap.length === count ? was.heap : Float32Array.from({ length: count }, (_, at) => edge(at, count, element) * most * (still ? 0.6 : 0.16) * (1 + 0.5 * Math.sin(at * 0.11) + 0.3 * Math.sin(at * 0.043 + 2)));
        return { element, ...place, most, heap };
      });
    };
    /** Thinner towards the two ends, the way a heap is. */
    const edge = (at: number, count: number, element: Element | null) => (element ? Math.min(1, (Math.min(at, count - 1 - at) / 5) ** 0.6) : 1);

    return {
      size(w, h, ratio) {
        width = w;
        height = h;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        flakes = Array.from({ length: Math.min(460, Math.round(((w * h) / 2600) * (0.12 + density * 0.9))) }, () => flake(Math.random() * h));
        measured = 0;
      },
      draw(now, hand, still) {
        const passed = still ? 0 : Math.min(0.08, now - before);
        before = now;
        // What it lies on may have moved, or only just arrived.
        if (now - measured > 0.5) {
          measure(still);
          measured = now;
        }
        const gust = hand.on ? Math.max(-60, Math.min(60, hand.x - handX)) : 0;
        handX = hand.x;
        for (const bit of flakes) {
          const was = bit.y;
          if (gust && Math.hypot(bit.x - hand.x, bit.y - hand.y) < 130) bit.push += gust * 3;
          bit.push *= 1 - passed * 2;
          bit.y += (20 + bit.z * 62) * passed;
          bit.x += (wind * (30 + bit.z * 90) + Math.sin(now * 0.9 + bit.sway) * (6 + bit.z * 14) + bit.push) * passed;
          if (bit.z > 0.5) {
            const on = ledges.find((ledge) => {
              const at = Math.round((bit.x - ledge.left) / STEP);
              return at >= 0 && at < ledge.heap.length && was <= ledge.top - ledge.heap[at]! + 1 && bit.y >= ledge.top - ledge.heap[at]!;
            });
            if (on) {
              const at = Math.round((bit.x - on.left) / STEP);
              for (let away = -3; away <= 3; away++) {
                const here = at + away;
                if (here >= 0 && here < on.heap.length) on.heap[here] = Math.min(on.most * edge(here, on.heap.length, on.element), on.heap[here]! + (1.5 - Math.abs(away) * 0.36) * (0.5 + bit.z));
              }
              Object.assign(bit, flake());
            }
          }
          if (bit.y > height + 6 || bit.x < -140 || bit.x > width + 140) Object.assign(bit, flake());
        }

        context.clearRect(0, 0, width, height);
        context.fillStyle = colour;
        for (const [from, to, seen] of [[0, 0.35, 0.45], [0.35, 0.7, 0.7], [0.7, 1.01, 0.95]] as const) {
          context.globalAlpha = seen;
          context.beginPath();
          for (const { x, y, z } of flakes) {
            if (z < from || z >= to) continue;
            const r = 0.7 + z * z * 2.5;
            context.moveTo(x + r, y);
            context.arc(x, y, r, 0, Math.PI * 2);
          }
          context.fill();
        }
        context.globalAlpha = 1;
        for (const ledge of ledges) {
          const { heap, left, top } = ledge;
          const middle = Math.round((hand.x - left) / STEP);
          const deep = heap[Math.max(0, Math.min(heap.length - 1, middle))]!;
          if (hand.on && Math.abs(hand.y - (top - deep / 2)) < 22) for (let at = Math.max(0, middle - 6); at <= Math.min(heap.length - 1, middle + 6); at++) heap[at]! *= 0.72;
          context.beginPath();
          context.moveTo(left, top + 1);
          for (let at = 0; at < heap.length; at++) {
            // Steep sides slide, a little at a time.
            if (at && at < heap.length - 1 && passed) heap[at]! += (heap[at - 1]! + heap[at + 1]! - 2 * heap[at]!) * 0.04;
            context.lineTo(Math.min(left + at * STEP, left + ledge.width), top - heap[at]!);
          }
          context.lineTo(left + ledge.width, top + 1);
          context.fill();
        }
      },
    };
  }, [density, wind, settle, colour].join("|"));
  return (
    <div ref={host} className={`nv-snow ${className}`} aria-hidden="true">
      <style href="nv-snow" precedence="novara">{css}</style>
    </div>
  );
}
