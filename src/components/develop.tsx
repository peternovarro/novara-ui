"use client";

import * as React from "react";

export interface DevelopProps {
  /** Same-origin image, or one served with CORS headers. */
  src: string;
  alt: string;
  /** Milliseconds from negative to finished print. */
  duration?: number;
  /** Keep the original colours instead of finishing in black and white. */
  colour?: boolean;
  /** Point kept in frame when the image is cropped, as fractions. */
  focus?: readonly [x: number, y: number];
  className?: string;
}

const css = `
.nv-develop { position: relative; overflow: hidden; }
.nv-develop img, .nv-develop canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.nv-develop[data-mono] img { filter: grayscale(1); }
.nv-develop canvas { transition: opacity 700ms; }
.nv-develop canvas[data-done] { opacity: 0; }`;

const VERTEX = "attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }";
// Phones give mediump only ten bits, which is too few for the crop below, so ask for highp.
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D image; uniform vec2 frame; uniform vec2 natural; uniform vec2 focus;
uniform float progress; uniform float seed; uniform float colour;
varying vec2 v;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
void main(){
  float a = frame.x / frame.y, b = natural.x / natural.y;
  vec2 uv = vec2(v.x, 1.0 - v.y);
  if (a > b) { float k = b / a; uv.y = uv.y * k + focus.y * (1.0 - k); }
  else { float k = a / b; uv.x = uv.x * k + focus.x * (1.0 - k); }
  vec3 c = texture2D(image, uv).rgb;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  // Developer washes over the paper unevenly, from the lower left.
  float ripple = sin(v.x * 9.0 + v.y * 5.0) * 0.05;
  float t = smoothstep(0.0, 1.0, progress * 1.7 - v.y * 0.35 - v.x * 0.3 + ripple * (1.0 - progress));
  vec3 negative = (1.0 - vec3(l)) * vec3(0.98, 0.62, 0.40) + vec3(0.03, 0.0, 0.0);
  float tone = clamp((l - 0.5) * mix(0.25, 1.0, t) + 0.5, 0.0, 1.0) * mix(0.6, 1.0, t);
  vec3 finished = mix(vec3(tone), c * (tone / max(l, 0.01)), colour * t);
  vec3 result = mix(negative, finished, smoothstep(0.15, 0.85, t));
  gl_FragColor = vec4(result + (hash(gl_FragCoord.xy) - 0.5) * mix(0.16, 0.0, t), 1.0);
}`;

/** Plays once, when it scrolls into view. Change its key to play it again. Without WebGL, or with reduced motion, the photo simply shows. */
export function Develop({ src, alt, duration = 2600, colour = false, focus = [0.5, 0.5], className = "" }: DevelopProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const [focusX, focusY] = focus;

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true });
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

    let frame = 0;
    let cancelled = false;
    let watch: IntersectionObserver | undefined;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (cancelled || !host.current) return;
      host.current.append(canvas);
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.max(1, host.current.clientWidth * ratio);
      canvas.height = Math.max(1, host.current.clientHeight * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      gl.uniform2f(at("frame"), canvas.width, canvas.height);
      gl.uniform2f(at("natural"), image.naturalWidth, image.naturalHeight);
      gl.uniform2f(at("focus"), focusX, focusY);
      gl.uniform1f(at("colour"), colour ? 1 : 0);
      const progress = at("progress");
      const seed = at("seed");
      let start = Infinity;
      const draw = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        gl.uniform1f(progress, t);
        gl.uniform1f(seed, Math.floor(now / 42) % 97);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (t < 1) frame = requestAnimationFrame(draw);
        else canvas.dataset.done = "";
      };
      gl.uniform1f(progress, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // Hold the negative until someone can see it.
      watch = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        watch?.disconnect();
        start = performance.now() + 250;
        frame = requestAnimationFrame(draw);
      }, { threshold: 0.35 });
      watch.observe(canvas);
    };
    image.src = src;

    return () => {
      cancelled = true;
      watch?.disconnect();
      cancelAnimationFrame(frame);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [src, duration, colour, focusX, focusY]);

  return (
    <div ref={host} className={`nv-develop ${className}`} data-mono={colour ? undefined : true}>
      <style href="nv-develop" precedence="novara">{css}</style>
      <img src={src} alt={alt} style={{ objectPosition: `${focusX * 100}% ${focusY * 100}%` }} />
    </div>
  );
}
