"use client";

import * as React from "react";

export interface RainGlassProps {
  /** Same-origin image, or one served with CORS headers. */
  src: string;
  alt: string;
  /** 0 is a shower that has nearly passed, 1 is a downpour. */
  rain?: number;
  /** How misted the glass is, from 0 to 1. */
  fog?: number;
  className?: string;
}

const css = `
.nv-rain { position: relative; overflow: hidden; touch-action: pan-y; -webkit-touch-callout: none; }
.nv-rain img, .nv-rain canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.nv-rain canvas { pointer-events: none; }`;

const VERTEX = "attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }";
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D image; uniform sampler2D wiped; uniform vec2 size; uniform float time; uniform float rain; uniform float fog; uniform float natural;
varying vec2 v;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// Beads that sit still, swell and dry up.
float beads(vec2 q, float scale){
  q *= scale; vec2 id = floor(q); vec2 f = fract(q) - 0.5;
  float n = hash(id);
  vec2 at = (vec2(hash(id + 3.7), hash(id + 9.1)) - 0.5) * 0.6;
  float life = fract(n * 17.0 + time * 0.035 * (0.5 + n));
  float r = (0.08 + 0.2 * hash(id + 1.3)) * smoothstep(0.0, 0.12, life) * smoothstep(1.0, 0.7, life) * step(1.0 - 0.72 * rain, n);
  return r > 0.0 ? smoothstep(r, r * 0.25, length(f - at)) : 0.0;
}
// Drops that run down, leaving a cleared track. x is the drop, y is the track.
vec2 runs(vec2 q, float scale, float salt){
  vec2 grid = vec2(scale, scale * 0.28);
  float column = floor(q.x * grid.x);
  float lane = hash(vec2(column, salt));
  q.y += time * (0.05 + 0.07 * lane) + lane * 9.0;
  vec2 id = floor(q * grid); vec2 f = fract(q * grid);
  float n = hash(id + salt);
  if (n < 1.0 - 0.6 * rain) return vec2(0.0);
  float phase = fract(time * 0.11 * (0.6 + n) + n * 7.0);
  float y = 0.9 - 0.78 * (phase + 0.09 * sin(phase * 25.0));
  float x = 0.5 + (hash(id + 5.5) - 0.5) * 0.5 + 0.07 * sin(q.y * 34.0 + n * 6.0);
  float alive = smoothstep(0.0, 0.1, phase) * smoothstep(1.0, 0.86, phase);
  vec2 d = (f - vec2(x, y)) * vec2(1.0, grid.x / grid.y);
  d.y *= d.y > 0.0 ? 0.72 : 1.0;
  float drop = smoothstep(0.21, 0.05, length(d)) * alive;
  float above = step(y, f.y) * smoothstep(0.98, y, f.y);
  float track = smoothstep(0.13, 0.05, abs(f.x - x)) * above * alive;
  float left = smoothstep(0.075, 0.02, length(vec2(f.x - x, (fract(f.y * 7.0) - 0.5) * grid.x / grid.y / 7.0))) * above * alive * step(0.35, hash(vec2(floor(f.y * 7.0), n)));
  return vec2(max(drop, left * 0.7), track);
}
vec2 water(vec2 q){
  vec2 a = runs(q, 7.0, 1.0), b = runs(q + 0.37, 11.0, 2.0);
  float still = max(beads(q, 24.0), 0.75 * beads(q + 0.21, 41.0));
  float track = max(a.y, b.y);
  return vec2(max(max(a.x, b.x), still * (1.0 - track)), track);
}
void main(){
  float aspect = size.x / size.y;
  vec2 q = vec2(v.x * aspect, v.y);
  vec2 here = water(q);
  float e = 0.0022;
  vec2 bend = vec2(water(q + vec2(e, 0.0)).x - here.x, water(q + vec2(0.0, e)).x - here.x);
  // Crop the picture the way object-fit: cover does.
  vec2 uv = vec2(v.x, 1.0 - v.y);
  float ratio = aspect / natural;
  if (ratio > 1.0) uv.y = (uv.y - 0.5) / ratio + 0.5; else uv.x = (uv.x - 0.5) * ratio + 0.5;
  float clear = max(max(here.y, smoothstep(0.02, 0.3, here.x)), texture2D(wiped, vec2(v.x, 1.0 - v.y)).r);
  float haze = fog * (1.0 - clear);
  vec2 at = clamp(uv + vec2(-bend.x, bend.y) * 0.34, 0.002, 0.998);
  vec3 c = texture2D(image, at, haze * 5.2).rgb;
  c = mix(c, vec3(dot(c, vec3(0.33))) * 0.7 + 0.24, haze * 0.34);
  c += clamp((bend.x * 0.5 - bend.y) * 0.5, -0.2, 0.3) * smoothstep(0.0, 0.2, here.x);
  gl_FragColor = vec4(c, 1.0);
}`;

/** Rain on a cold window. Wipe the glass with a finger or the pointer and it slowly mists over again. */
export function RainGlass({ src, alt, rain = 0.7, fog = 0.85, className = "" }: RainGlassProps) {
  const host = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const element = host.current!;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return;
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = { size: at("size"), time: at("time") };
    gl.uniform1i(at("image"), 0);
    gl.uniform1i(at("wiped"), 1);
    gl.uniform1f(at("rain"), rain);
    gl.uniform1f(at("fog"), fog);

    // A small canvas remembers where the glass was wiped. White is clear.
    const wipe = document.createElement("canvas");
    wipe.width = wipe.height = 192;
    const brush = wipe.getContext("2d")!;
    brush.fillStyle = "#000";
    brush.fillRect(0, 0, 192, 192);
    brush.lineCap = "round";
    const texture = (unit: number) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, unit ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    };
    texture(1);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ready = false;
    let frame = 0;
    let last = 0;
    let seen = false;
    let cancelled = false;
    const draw = (now: number) => {
      if (!ready || !canvas.width) return;
      brush.fillStyle = "rgb(0 0 0 / 0.012)";
      brush.fillRect(0, 0, 192, 192);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, wipe);
      gl.uniform1f(uniforms.time, still ? 40 : 40 + (now / 1000) % 4000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 30) return;
      last = now;
      draw(now);
    };
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (cancelled) return;
      // Mipmaps give the blur for free, but need a power-of-two picture.
      const square = document.createElement("canvas");
      square.width = square.height = 1024;
      square.getContext("2d")!.drawImage(image, 0, 0, 1024, 1024);
      texture(0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, square);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1f(at("natural"), image.naturalWidth / image.naturalHeight);
      ready = true;
      element.append(canvas);
      draw(performance.now());
    };
    image.src = src;

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = Math.max(1, Math.round(element.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(element.clientHeight * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.size, canvas.width, canvas.height);
      draw(performance.now());
    });
    resize.observe(element);
    const watch = new IntersectionObserver(([entry]) => {
      seen = !!entry?.isIntersecting;
      cancelAnimationFrame(frame);
      if (seen && !still) frame = requestAnimationFrame(loop);
    });
    watch.observe(element);

    let from: [number, number] | null = null;
    const rub = (clientX: number, clientY: number) => {
      const box = element.getBoundingClientRect();
      const to: [number, number] = [((clientX - box.left) / box.width) * 192, ((clientY - box.top) / box.height) * 192];
      // The brush is an oval in this square canvas, so it comes out round on the glass.
      const widen = box.height / box.width;
      brush.save();
      brush.scale(widen, 1);
      brush.strokeStyle = "rgb(255 255 255 / 0.55)";
      brush.lineWidth = Math.max(9, (30 / box.height) * 192);
      brush.beginPath();
      brush.moveTo((from ?? to)[0] / widen, (from ?? to)[1]);
      brush.lineTo(to[0] / widen + 0.01, to[1]);
      brush.stroke();
      brush.restore();
      from = to;
      if (still) draw(0);
    };
    const move = (event: PointerEvent) => event.pointerType !== "touch" && rub(event.clientX, event.clientY);
    const touch = (event: TouchEvent) => rub(event.touches[0]!.clientX, event.touches[0]!.clientY);
    const lift = () => (from = null);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", lift);
    element.addEventListener("touchstart", touch, { passive: true });
    element.addEventListener("touchmove", touch, { passive: true });
    element.addEventListener("touchend", lift);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", lift);
      element.removeEventListener("touchstart", touch);
      element.removeEventListener("touchmove", touch);
      element.removeEventListener("touchend", lift);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [src, rain, fog]);

  return (
    <div ref={host} className={`nv-rain ${className}`}>
      <style href="nv-rain-glass" precedence="novara">{css}</style>
      <img src={src} alt={alt} />
    </div>
  );
}
