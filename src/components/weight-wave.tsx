"use client";

import * as React from "react";

export interface WeightWaveProps {
  children: string;
  /** Lightest and heaviest weights your font offers. */
  weights?: readonly [light: number, heavy: number];
  /** How far the pointer reaches, in pixels. */
  reach?: number;
  className?: string;
}

const css = `
.nv-wave { position: relative; display: inline-block; cursor: default; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.nv-wave-word { display: inline-block; white-space: nowrap; }
.nv-wave-letter { display: inline-block; text-align: center; }
.nv-wave-letter::after { content: attr(data-letter); display: block; height: 0; overflow: hidden; visibility: hidden; font-weight: var(--heavy); }`;

/** Needs a variable font. Letters thicken as the pointer passes, and a slow swell keeps it moving when nobody is there. */
export function WeightWave({ children, weights = [100, 700], reach = 170, className = "" }: WeightWaveProps) {
  const root = React.useRef<HTMLSpanElement>(null);
  const [light, heavy] = weights;

  React.useEffect(() => {
    const element = root.current!;
    const letters = [...element.querySelectorAll<HTMLElement>(".nv-wave-letter")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hand = { x: 0, y: 0, on: 0, to: 0 };
    let frame = 0;
    const draw = (now: number) => {
      hand.on += (hand.to - hand.on) * 0.08;
      const box = element.getBoundingClientRect();
      const places = letters.map((letter) => [letter.offsetLeft + letter.offsetWidth / 2, letter.offsetTop + letter.offsetHeight / 2] as const);
      letters.forEach((letter, index) => {
        const [x, y] = places[index]!;
        const near = Math.exp(-(((x + box.left - hand.x) ** 2 + (y + box.top - hand.y) ** 2) / (reach * reach)) * 2.2);
        const swell = still ? 0.35 : 0.5 + 0.5 * Math.sin(now / 900 - x / 120);
        const amount = near * hand.on + swell * swell * 0.7 * (1 - hand.on);
        letter.style.fontWeight = String(Math.round(light + (heavy - light) * amount));
      });
      if (!still) frame = requestAnimationFrame(draw);
    };
    draw(0);
    const point = (at: { clientX: number; clientY: number }) => {
      Object.assign(hand, { x: at.clientX, y: at.clientY, to: 1 });
      if (still) {
        hand.on = 1;
        draw(0);
      }
    };
    const move = (event: PointerEvent) => event.pointerType !== "touch" && point(event);
    const touch = (event: TouchEvent) => point(event.touches[0]!);
    const leave = () => (hand.to = 0);
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry?.isIntersecting && !still) frame = requestAnimationFrame(draw);
    });
    watch.observe(element);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("touchstart", touch, { passive: true });
    element.addEventListener("touchmove", touch, { passive: true });
    element.addEventListener("touchend", leave);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("touchstart", touch);
      element.removeEventListener("touchmove", touch);
      element.removeEventListener("touchend", leave);
    };
  }, [children, light, heavy, reach]);

  return (
    <span ref={root} className={`nv-wave ${className}`} style={{ "--heavy": heavy } as React.CSSProperties}>
      <style href="nv-weight-wave" precedence="novara">{css}</style>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{children}</span>
      <span aria-hidden="true">
        {children.split(" ").map((word, index) => <React.Fragment key={index}>{index ? " " : ""}<span className="nv-wave-word">{[...word].map((letter, at) => <span key={at} className="nv-wave-letter" data-letter={letter}>{letter}</span>)}</span></React.Fragment>)}
      </span>
    </span>
  );
}
