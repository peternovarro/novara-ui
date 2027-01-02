"use client";

import * as React from "react";
import { colourOf, fetchPhoto, shade, useScene } from "./scene";

export interface HalftoneProps {
  /** Same-origin image, or one served with CORS headers. */
  src: string;
  alt: string;
  /** Pixels between dots. */
  dot?: number;
  /** One ink, or the four a newspaper uses. */
  inks?: "one" | "four";
  /** Any CSS colour. Only used with one ink. */
  ink?: string;
  /** Any CSS colour. Keep it pale when printing with four inks. */
  paper?: string;
  /** Size of the clear patch round the pointer, in pixels. 0 turns it off. */
  lens?: number;
  className?: string;
}

const css = `
.nv-halftone { position: relative; overflow: hidden; background: var(--nv-paper); }
.nv-halftone img, .nv-halftone canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; }
.nv-halftone canvas { transition: opacity 500ms; pointer-events: none; }
.nv-halftone:not([data-ready]) canvas { opacity: 0; }
@media print { .nv-halftone canvas { display: none; } }`;

const FRAGMENT = `
uniform sampler2D image; uniform vec2 size; uniform float natural; uniform float dot_; uniform vec3 ink; uniform vec3 paper; uniform float four; uniform float pale; uniform vec4 hand;
// Crops the picture the way object-fit: cover does.
vec2 crop(vec2 px){
  vec2 uv = px / size; float ratio = size.x / size.y / natural;
  if (ratio > 1.0) uv.y = (uv.y - 0.5) / ratio + 0.5; else uv.x = (uv.x - 0.5) * ratio + 0.5;
  return uv;
}
vec3 look(vec2 px){ return texture2D(image, crop(px)).rgb; }
// How much of each ink a colour needs: cyan, magenta, yellow and black.
vec4 mixOf(vec3 c){ float k = 1.0 - max(c.r, max(c.g, c.b)); return vec4((1.0 - c - k) / max(0.001, 1.0 - k), k * k); }
// One screen of dots at an angle. Every dot is as big as the middle of its own square is dark.
float screen(float angle, int plate){
  float s = sin(angle), c = cos(angle); mat2 turn = mat2(c, -s, s, c);
  vec2 p = turn * (v * size) / dot_;
  vec2 cell = floor(p) + 0.5;
  vec3 seen = look((cell * dot_) * turn);
  vec4 m = mixOf(seen);
  float much = plate == 0 ? m.x : plate == 1 ? m.y : plate == 2 ? m.z : plate == 3 ? m.w : pow(abs(1.0 - pale - dot(seen, vec3(0.299, 0.587, 0.114))), 1.15);
  float r = sqrt(clamp(much, 0.0, 1.0)) * 0.74;
  return 1.0 - smoothstep(r - 0.7 / dot_, r + 0.7 / dot_, length(p - cell));
}
void main(){
  vec3 c = paper;
  if (four > 0.5) {
    c *= mix(vec3(1.0), vec3(0.02, 0.63, 0.86), screen(0.26, 0));
    c *= mix(vec3(1.0), vec3(0.9, 0.12, 0.47), screen(1.31, 1));
    c *= mix(vec3(1.0), vec3(1.0, 0.9, 0.08), screen(0.0, 2));
    c *= mix(vec3(1.0), vec3(0.12, 0.12, 0.14), screen(0.785, 3));
  } else c = mix(paper, ink, screen(0.785, 4));
  float near = (1.0 - smoothstep(hand.z - 2.0, hand.z, length(v * size - hand.xy))) * step(1.0, hand.z);
  gl_FragColor = vec4(mix(c, look(v * size), near), 1.0);
}`;

/** A photograph as it would be printed in a newspaper. Hold the pointer or a finger over it to see the picture underneath. */
export function Halftone({ src, alt, dot = 7, inks = "one", ink = "var(--novara-color-text)", paper = inks === "four" ? "#f7f3e8" : "var(--novara-color-bg)", lens = 90, className = "" }: HalftoneProps) {
  const host = React.useRef<HTMLDivElement>(null);
  useScene(host, (canvas) => {
    const drawing = shade(canvas, FRAGMENT);
    if (!drawing) return null;
    const element = host.current!;
    let ready = false;
    let was = "";
    let ratio = 1;
    let open = 0;
    const at = { x: 0, y: 0 };
    const cancel = fetchPhoto(src, (image) => {
      drawing.photo(image);
      drawing.set("natural", image.naturalWidth / image.naturalHeight);
      ready = true;
      was = "";
    });
    let tints = "";
    return {
      size(_, __, next) {
        ratio = next;
        was = "";
      },
      draw(_, hand, still) {
        if (!ready) return;
        const goal = hand.on && lens ? lens : 0;
        open = still ? goal : Math.abs(goal - open) < 0.5 ? goal : open + (goal - open) * 0.22;
        if (hand.on) Object.assign(at, { x: hand.x, y: hand.y });
        // The theme may have changed since the last time.
        const style = getComputedStyle(element);
        const now = [style.color, style.backgroundColor].join();
        const state = [Math.round(open * 2), at.x, at.y, now, canvas.width, canvas.height].join();
        if (state === was) return;
        was = state;
        if (tints !== now) {
          tints = now;
          const [dots, sheet] = [colourOf(element, ink), colourOf(element, paper)];
          const light = ([red, green, blue]: [number, number, number]) => red * 0.3 + green * 0.59 + blue * 0.11;
          drawing.set("ink", ...dots);
          drawing.set("paper", ...sheet);
          // Pale ink on dark paper draws the light parts, or the picture would come out as a negative.
          drawing.set("pale", light(dots) > light(sheet) ? 1 : 0);
        }
        drawing.set("size", canvas.width, canvas.height);
        drawing.set("dot_", dot * ratio);
        drawing.set("four", inks === "four" ? 1 : 0);
        drawing.set("hand", at.x * ratio, at.y * ratio, open * ratio, 0);
        drawing.draw();
        element.dataset.ready = "";
      },
      stop() {
        cancel();
        delete element.dataset.ready;
        drawing.stop();
      },
    };
  }, [src, dot, inks, ink, paper, lens].join("|"), { rate: 60 });
  return (
    <div ref={host} className={`nv-halftone ${className}`} style={{ "--nv-paper": paper } as React.CSSProperties}>
      <style href="nv-halftone" precedence="novara">{css}</style>
      <img src={src} alt={alt} />
    </div>
  );
}
