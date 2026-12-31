"use client";

import * as React from "react";

export interface CausticsProps {
  /** Water colour as red, green and blue from 0 to 255. */
  water?: readonly [number, number, number];
  /** Colour of the light on it. */
  light?: readonly [number, number, number];
  speed?: number;
  /** Size of the pattern. Bigger numbers mean shallower water. */
  scale?: number;
  className?: string;
}

const css = `
.nv-caustics { position: absolute; inset: 0; overflow: hidden; background: var(--water); pointer-events: none; }
.nv-caustics canvas { display: block; width: 100%; height: 100%; }`;

const VERTEX = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 size; uniform float time; uniform float scale; uniform vec3 water; uniform vec3 light; uniform vec4 drops[4];
vec2 hash(vec2 p){ p = fract(p * vec2(0.3183, 0.3679) + 0.1); p += dot(p, p.yx + 19.19); return fract(vec2(p.x * p.y * 95.43, p.x * p.y * 97.59)); }
// Distance to the nearest wandering point. The seams between points are where light gathers.
float cells(vec2 p){
  vec2 i = floor(p), f = fract(p); float d = 1.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){
    vec2 g = vec2(float(x), float(y));
    vec2 o = 0.5 + 0.42 * sin(time * 0.9 + 6.2831 * hash(mod(i + g, 57.0)));
    d = min(d, length(g + o - f));
  }
  return d;
}
void main(){
  vec2 uv = gl_FragCoord.xy / size.y;
  float ring = 0.0; vec2 push = vec2(0.0);
  for (int n = 0; n < 4; n++){
    vec2 away = uv - drops[n].xy; float r = length(away); float age = drops[n].z;
    float w = sin((r - age * 0.42) * 42.0) * exp(-abs(r - age * 0.42) * 11.0) * exp(-age * 1.1) * drops[n].w;
    push += away / max(r, 0.02) * w * 0.05; ring += w;
  }
  vec2 p = (uv + push) * scale;
  p += 0.16 * vec2(sin(p.y * 1.7 + time * 0.6), cos(p.x * 1.9 - time * 0.5));
  float a = cells(p), b = cells(mat2(0.8, 0.6, -0.6, 0.8) * p * 1.23 + 4.0);
  float c = pow(min(a, b) * 1.28, 3.6) * 1.7 + pow(a * b, 2.0) * 0.6;
  vec2 around = gl_FragCoord.xy / size;
  vec3 colour = water * (0.72 + 0.42 * around.y) + light * c * (0.62 + 0.38 * around.y) + light * max(0.0, ring) * 0.22;
  gl_FragColor = vec4(colour, 1.0);
}`;

/** Sunlight on the floor of shallow water. A move or a tap sends out ripples. */
export function Caustics({ water = [11, 58, 74], light = [178, 236, 226], speed = 1, scale = 4.5, className = "" }: CausticsProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const waterKey = water.join();
  const lightKey = light.join();

  React.useEffect(() => {
    const element = host.current!;
    const canvas = document.createElement("canvas");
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
    element.append(canvas);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = { size: at("size"), time: at("time"), drops: at("drops[0]") };
    const colour = (key: string) => key.split(",").map((value) => Number(value) / 255) as [number, number, number];
    gl.uniform3f(at("water"), ...colour(waterKey));
    gl.uniform3f(at("light"), ...colour(lightKey));
    gl.uniform1f(at("scale"), scale);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drops = Array.from({ length: 4 }, () => ({ x: 0, y: 0, born: -100, force: 0 }));
    let turn = 0;
    const draw = (now: number) => {
      const seconds = now / 1000;
      gl.uniform1f(uniforms.time, still ? 12 : 12 + seconds * speed);
      gl.uniform4fv(uniforms.drops, new Float32Array(drops.flatMap((drop) => [drop.x, drop.y, Math.min(20, seconds - drop.born), drop.force])));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2) * 0.6;
      canvas.width = Math.max(1, Math.round(element.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(element.clientHeight * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.size, canvas.width, canvas.height);
      draw(performance.now());
    });
    resize.observe(element);
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 30) return;
      last = now;
      draw(now);
    };
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry?.isIntersecting && !still) frame = requestAnimationFrame(loop);
    });
    watch.observe(element);

    let where = { x: 0, y: 0 };
    const drop = (clientX: number, clientY: number, force: number) => {
      const box = element.getBoundingClientRect();
      const x = clientX - box.left;
      const y = clientY - box.top;
      if (x < 0 || y < 0 || x > box.width || y > box.height) return;
      // While moving, leave one ripple every so often rather than hundreds.
      if (force < 1 && Math.hypot(x - where.x, y - where.y) < 70) return;
      where = { x, y };
      drops[turn++ % 4] = { x: x / box.height, y: 1 - y / box.height, born: performance.now() / 1000, force };
    };
    const move = (event: PointerEvent) => event.pointerType !== "touch" && drop(event.clientX, event.clientY, 0.6);
    const press = (event: PointerEvent) => drop(event.clientX, event.clientY, 1.4);
    const touch = (event: TouchEvent) => drop(event.touches[0]!.clientX, event.touches[0]!.clientY, 0.6);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("touchmove", touch);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [waterKey, lightKey, speed, scale]);

  return (
    <div ref={host} className={`nv-caustics ${className}`} aria-hidden="true" style={{ "--water": `rgb(${water.join(" ")})` } as React.CSSProperties}>
      <style href="nv-caustics" precedence="novara">{css}</style>
    </div>
  );
}
