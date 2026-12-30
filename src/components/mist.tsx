"use client";

import * as React from "react";

export interface MistProps {
  /** 0 is clear, 1 is thick. */
  density?: number;
  speed?: number;
  /** Mist colour as red, green and blue from 0 to 255. */
  colour?: readonly [number, number, number];
  className?: string;
}

const css = `
.nv-mist { position: absolute; inset: 0; pointer-events: none; }
.nv-mist canvas { display: block; width: 100%; height: 100%; }`;

const VERTEX = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";
// Phones give mediump only ten bits, which is too few for the noise below, so ask for highp.
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 size; uniform float time; uniform vec2 hand; uniform float parted; uniform float density; uniform vec3 colour;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / size;
  float aspect = size.x / size.y;
  vec2 p = vec2(uv.x * aspect, uv.y) * 2.0;
  vec2 q = vec2(fbm(p + vec2(0.0, -time)), fbm(p + vec2(5.2, -time * 1.3)));
  float f = fbm(p + 1.6 * q + vec2(0.0, -time * 2.0));
  float d = smoothstep(0.32, 0.9, f) * mix(1.25, 0.45, uv.y) * density;
  float reach = length((uv - hand) * vec2(aspect, 1.0));
  d *= mix(1.0, smoothstep(0.04, 0.42, reach), parted);
  d = clamp(d, 0.0, 1.0);
  gl_FragColor = vec4(colour * d, d);
}`;

/** Drifting mist that parts around the pointer or a finger. Put it last inside a positioned element. */
export function Mist({ density = 0.9, speed = 1, colour = [235, 238, 242], className = "" }: MistProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const [red, green, blue] = colour;

  React.useEffect(() => {
    const element = host.current!;
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true });
    if (!gl) return;
    element.append(canvas);

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = { size: at("size"), time: at("time"), hand: at("hand"), parted: at("parted") };
    gl.uniform1f(at("density"), density);
    gl.uniform3f(at("colour"), red / 255, green / 255, blue / 255);

    const hand = { x: 0.5, y: 0.5, toX: 0.5, toY: 0.5, parted: 0, toParted: 0 };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (now: number) => {
      hand.x += (hand.toX - hand.x) * 0.12;
      hand.y += (hand.toY - hand.y) * 0.12;
      hand.parted += (hand.toParted - hand.parted) * 0.07;
      gl.uniform1f(uniforms.time, 8 + (still ? 0 : (now / 1000) * 0.07 * speed));
      gl.uniform2f(uniforms.hand, hand.x, hand.y);
      gl.uniform1f(uniforms.parted, hand.parted);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const resize = new ResizeObserver(() => {
      // Mist is soft, so a small canvas scaled up looks the same and costs far less.
      canvas.width = Math.max(1, Math.round(element.clientWidth * 0.4));
      canvas.height = Math.max(1, Math.round(element.clientHeight * 0.4));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.size, canvas.width, canvas.height);
      draw(performance.now());
    });
    resize.observe(element);

    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 32) return;
      last = now;
      draw(now);
    };
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry?.isIntersecting && !still) frame = requestAnimationFrame(loop);
    });
    watch.observe(element);
    let close = 0;
    const part = (clientX: number, clientY: number) => {
      window.clearTimeout(close);
      const rect = element.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = 1 - (clientY - rect.top) / rect.height;
      hand.toParted = x > 0 && x < 1 && y > 0 && y < 1 ? 1 : 0;
      if (hand.toParted && hand.parted < 0.02) Object.assign(hand, { x, y });
      if (hand.toParted) Object.assign(hand, { toX: x, toY: y });
    };
    const move = (event: PointerEvent) => event.pointerType !== "touch" && part(event.clientX, event.clientY);
    // Pointer events stop when a finger starts to scroll the page. Touch events keep coming.
    const touch = (event: TouchEvent) => part(event.touches[0]!.clientX, event.touches[0]!.clientY);
    const release = () => {
      close = window.setTimeout(() => (hand.toParted = 0), 900);
    };
    const quiet = { passive: true };
    window.addEventListener("pointermove", move, quiet);
    window.addEventListener("touchstart", touch, quiet);
    window.addEventListener("touchmove", touch, quiet);
    window.addEventListener("touchend", release, quiet);
    window.addEventListener("touchcancel", release, quiet);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(close);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("touchstart", touch);
      window.removeEventListener("touchmove", touch);
      window.removeEventListener("touchend", release);
      window.removeEventListener("touchcancel", release);
      resize.disconnect();
      watch.disconnect();
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [density, speed, red, green, blue]);

  return (
    <div ref={host} className={`nv-mist ${className}`} aria-hidden="true">
      <style href="nv-mist" precedence="novara">{css}</style>
    </div>
  );
}
