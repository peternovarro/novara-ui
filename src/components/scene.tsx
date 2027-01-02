import * as React from "react";

/** Where the pointer or a finger is, in pixels from the top left of the drawing. */
export interface Hand {
  x: number;
  y: number;
  /** Over the drawing now. */
  on: boolean;
}

export interface Scene {
  /** Runs at the start and whenever the space changes. ratio is how many real pixels there are to each one. */
  size?: (width: number, height: number, ratio: number) => void;
  draw: (seconds: number, hand: Readonly<Hand>, still: boolean) => void;
  /** Runs when somebody presses or taps on it. */
  press?: (x: number, y: number) => void;
  stop?: () => void;
}

/**
 * Keeps a drawing the size of the element it is in. It is paused while nobody can see it, holds still for people who ask for less
 * motion, follows the pointer and a finger, and is taken away with the component. Return null from start when it cannot be drawn.
 */
export function useScene(host: React.RefObject<HTMLElement | null>, start: (canvas: HTMLCanvasElement) => Scene | null, key: string, { detail = 1, rate = 30 }: { detail?: number; rate?: number } = {}) {
  const latest = React.useRef(start);
  latest.current = start;
  React.useEffect(() => {
    const element = host.current!;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const scene = latest.current(canvas);
    if (!scene) return;
    element.append(canvas);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hand: Hand = { x: -9999, y: -9999, on: false };
    const draw = () => canvas.width && scene.draw(performance.now() / 1000, hand, still);
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2) * detail;
      const { clientWidth, clientHeight } = element;
      canvas.width = Math.round(clientWidth * ratio);
      canvas.height = Math.round(clientHeight * ratio);
      if (!canvas.width || !canvas.height) return;
      scene.size?.(clientWidth, clientHeight, ratio);
      draw();
    });
    resize.observe(element);
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      // A little under the gap between two frames, so a screen that is slightly early does not miss a turn.
      if (now - last < 1000 / rate - 4) return;
      last = now;
      draw();
    };
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry?.isIntersecting && !still) frame = requestAnimationFrame(loop);
    });
    watch.observe(element);

    const aim = (clientX: number, clientY: number) => {
      const box = element.getBoundingClientRect();
      const was = hand.on;
      hand.on = clientX > box.left && clientY > box.top && clientX < box.right && clientY < box.bottom;
      if (hand.on) Object.assign(hand, { x: clientX - box.left, y: clientY - box.top });
      if (still && (hand.on || was)) draw();
    };
    const move = (event: PointerEvent) => event.pointerType !== "touch" && aim(event.clientX, event.clientY);
    // Pointer events stop when a finger starts to scroll the page. Touch events keep coming.
    const touch = (event: TouchEvent) => aim(event.touches[0]!.clientX, event.touches[0]!.clientY);
    const lift = () => (hand.on = false);
    const press = (event: PointerEvent) => {
      aim(event.clientX, event.clientY);
      if (hand.on) scene.press?.(hand.x, hand.y);
    };
    const quiet = { passive: true };
    window.addEventListener("pointermove", move, quiet);
    window.addEventListener("pointerdown", press, quiet);
    window.addEventListener("touchmove", touch, quiet);
    window.addEventListener("touchend", lift, quiet);
    window.addEventListener("touchcancel", lift, quiet);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("touchmove", touch);
      window.removeEventListener("touchend", lift);
      window.removeEventListener("touchcancel", lift);
      scene.stop?.();
      canvas.remove();
    };
  }, [host, key, detail, rate]);
}

const VERTEX = "attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x, -p.y) * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }";

/** One shader over the whole canvas. v runs from the top left, from 0 to 1. Null where WebGL is missing. */
export function shade(canvas: HTMLCanvasElement, fragment: string) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram()!;
  // Phones give mediump only ten bits, which is too few for most of this, so ask for highp.
  const precise = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;\n";
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, precise + fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const places = new Map<string, WebGLUniformLocation | null>();
  return {
    gl,
    /** Sets a number, or up to four of them. */
    set(name: string, ...values: number[]) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      const place = places.get(name)!;
      if (values.length === 1) gl.uniform1f(place, values[0]!);
      else if (values.length === 2) gl.uniform2f(place, values[0]!, values[1]!);
      else if (values.length === 3) gl.uniform3f(place, values[0]!, values[1]!, values[2]!);
      else gl.uniform4fv(place, values);
    },
    /** Puts a photograph where the shader can read it. It may be any size. */
    photo(image: HTMLImageElement) {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    },
    draw() {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    stop() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/** Fetches a picture for a drawing. It must be from the same site, or sent with CORS headers. Returns a way to call it off. */
export function fetchPhoto(src: string, then: (image: HTMLImageElement) => void) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.onload = () => then(image);
  image.src = src;
  return () => (image.onload = null);
}

/** Any CSS colour, variables and all, as red, green and blue from 0 to 1. */
export function colourOf(element: Element, colour: string): [number, number, number] {
  const probe = document.createElement("span");
  probe.style.color = colour;
  element.append(probe);
  const context = document.createElement("canvas").getContext("2d")!;
  context.fillStyle = getComputedStyle(probe).color;
  probe.remove();
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
  return [red! / 255, green! / 255, blue! / 255];
}
