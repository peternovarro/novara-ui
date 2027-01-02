"use client";

import * as React from "react";
import { colourOf, fetchPhoto, shade, useScene } from "./scene";

export interface ReflectionProps {
  /** Same-origin image, or one served with CORS headers. Its bottom edge becomes the edge of the water. */
  src: string;
  alt: string;
  /** How far down the water starts, from 0 to 1. */
  waterline?: number;
  /** 0 is a mirror and 1 is a windy day. */
  ripple?: number;
  /** What the water turns to as it comes nearer, as any CSS colour. */
  deep?: string;
  className?: string;
}

const css = `
.nv-reflect { position: relative; display: flex; flex-direction: column; overflow: hidden; background: var(--nv-deep); }
.nv-reflect > img { display: block; flex: none; width: 100%; height: calc(var(--line) * 100%); object-fit: cover; object-position: 50% 100%; }
.nv-reflect-water { position: relative; flex: 1; min-height: 0; }
.nv-reflect-water canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }`;

const FRAGMENT = `
uniform sampler2D image; uniform vec2 size; uniform vec2 shown; uniform float time; uniform float ripple; uniform vec3 deep; uniform vec4 drop0; uniform vec4 drop1; uniform vec4 drop2;
// A ring going out from where somebody touched. Flattened, because the water is seen from the side.
vec2 ring(vec4 drop, vec2 p){
  vec2 away = (p - drop.xy) * vec2(1.0, 2.6); float r = length(away), edge = r - drop.z * 0.5;
  return away / max(r, 0.01) * sin(edge * 46.0) * exp(-abs(edge) * 13.0) * exp(-drop.z * 1.5) * drop.w;
}
void main(){
  float near = v.y;
  // Ripples are closer together the further away they are.
  float away = 1.0 / (near + 0.16);
  float x = (v.x - 0.5) * size.x / size.y;
  float a = sin(away * 13.0 + time * 1.5 + sin(x * 3.0 * away * 0.5 + time * 0.6) * 1.3);
  float b = sin(away * 29.0 - time * 1.1 + sin(x * 5.0 * away * 0.4 - time * 0.8) * 1.7);
  float c = sin(near * 74.0 - time * 2.1 + sin(x * 9.0 + time) * 0.9);
  float wave = a * 0.5 + b * 0.32 + c * 0.18 * near;
  vec2 p = vec2(x, near);
  vec2 rings = ring(drop0, p) + ring(drop1, p) + ring(drop2, p);
  vec2 push = vec2(wave * (0.003 + 0.017 * near), wave * (0.006 + 0.05 * near)) * ripple * 1.6 + rings * vec2(0.03, 0.05);
  // Straight up from the edge by as much as this is below it, at the same size as the picture above.
  vec2 uv = vec2(0.5 + (v.x - 0.5) * shown.x + push.x, 1.0 - clamp(near * shown.y + push.y, 0.002, 1.0));
  vec3 colour = texture2D(image, uv).rgb;
  colour = mix(colour, deep, 0.12 + 0.56 * near);
  colour += (pow(max(0.0, wave), 7.0) * 0.5 * ripple * (1.0 - near * 0.6) + max(0.0, rings.y) * 0.22) * vec3(0.9, 0.96, 1.0);
  colour *= mix(0.72, 1.0, smoothstep(0.0, 0.03, near));
  gl_FragColor = vec4(colour, 1.0);
}`;

/** Stands a photograph at the edge of water, with its reflection moving below. A move or a tap sends out rings. */
export function Reflection({ src, alt, waterline = 0.62, ripple = 0.4, deep = "#0c2530", className = "" }: ReflectionProps) {
  const water = React.useRef<HTMLDivElement>(null);
  useScene(water, (canvas) => {
    const drawing = shade(canvas, FRAGMENT);
    if (!drawing) return null;
    let photo: HTMLImageElement | undefined;
    let width = 1;
    let height = 1;
    let turn = 0;
    let last = { x: 0, y: 0 };
    const drops = Array.from({ length: 3 }, () => ({ x: 0, y: 0, born: -99, force: 0 }));
    const cancel = fetchPhoto(src, (image) => {
      photo = image;
      drawing.photo(image);
      drawing.set("deep", ...colourOf(water.current!, deep));
    });
    const press = (x: number, y: number, force = 1.3) => {
      last = { x, y };
      drops[turn++ % 3] = { x: (x - width / 2) / height, y: y / height, born: performance.now() / 1000, force };
    };
    return {
      size(w, h) {
        width = w;
        height = h;
      },
      press,
      draw(now, hand, still) {
        if (!photo) return;
        if (hand.on && !still && Math.hypot(hand.x - last.x, hand.y - last.y) > 80) press(hand.x, hand.y, 0.6);
        const above = water.current!.parentElement!.clientHeight - height;
        // The picture above is cropped to fill its space, so the reflection is cropped to match.
        const scale = Math.max(width / photo.naturalWidth, above / photo.naturalHeight);
        drawing.set("size", width, height);
        drawing.set("shown", width / (photo.naturalWidth * scale), height / (photo.naturalHeight * scale));
        drawing.set("time", still ? 3 : now % 1000);
        drawing.set("ripple", ripple);
        drops.forEach((drop, index) => drawing.set(`drop${index}`, drop.x, drop.y, Math.min(9, now - drop.born), still ? 0 : drop.force));
        drawing.draw();
      },
      stop() {
        cancel();
        drawing.stop();
      },
    };
  }, [src, ripple, deep].join("|"), { detail: 0.7 });
  return (
    <div className={`nv-reflect ${className}`} style={{ "--line": waterline, "--nv-deep": deep } as React.CSSProperties}>
      <style href="nv-reflection" precedence="novara">{css}</style>
      <img src={src} alt={alt} />
      <div ref={water} className="nv-reflect-water" aria-hidden="true" />
    </div>
  );
}
