"use client";

import * as React from "react";
import { LinkButton } from "./button";

export interface CtaPhotoProps {
  headline: string;
  text?: string;
  primary: { label: string; href: string };
  image: { src: string; alt: string };
}

const css = `
.nv-ctap { container-type: inline-size; width: 100%; color: #fff; }
.nv-ctap-frame { position: relative; isolation: isolate; display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start; gap: 1.25rem; box-sizing: border-box; min-height: clamp(24rem, 52cqw, 40rem); overflow: hidden; padding: clamp(2rem, 5cqw, 4.5rem) var(--novara-gutter, 1.25rem); font-family: var(--novara-font-body); }
.nv-ctap img { position: absolute; z-index: -2; top: -12%; left: 0; width: 100%; height: 124%; object-fit: cover; transform: translate3d(0, calc(var(--y, 0) * 9%), 0); }
.nv-ctap-frame::before { content: ""; position: absolute; z-index: -1; inset: 0; background: linear-gradient(to top, rgb(5 9 16 / 0.86), rgb(5 9 16 / 0.42) 45%, transparent 78%); }
.nv-ctap h2 { max-width: 16ch; margin: 0; font: var(--novara-weight-display, 300) clamp(2.25rem, 7.5cqw, 5.5rem)/1.04 var(--novara-font-display); text-wrap: balance; }
.nv-ctap p { max-width: 46ch; margin: 0; font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; }`;

/** A last word over a photograph that drifts a little slower than the page. */
export function CtaPhoto({ headline, text, primary, image }: CtaPhotoProps) {
  const root = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = root.current!;
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      // -1 as it enters at the bottom of the window, 1 as it leaves at the top.
      const at = Math.min(1, Math.max(-1, 1 - (2 * (box.top + box.height)) / (window.innerHeight + box.height)));
      element.style.setProperty("--y", at.toFixed(4));
    };
    const ask = () => (frame ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", ask, { passive: true, capture: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask, { capture: true });
      window.removeEventListener("resize", ask);
    };
  }, []);
  return (
    <section ref={root} className="nv-ctap" aria-label={headline}>
      <style href="nv-cta-photo" precedence="novara">{css}</style>
      <div className="nv-ctap-frame" data-novara-theme="dark">
        <img {...image} />
        <h2>{headline}</h2>
        {text ? <p>{text}</p> : null}
        <LinkButton href={primary.href} size="lg">{primary.label}</LinkButton>
      </div>
    </section>
  );
}
