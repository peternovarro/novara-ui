"use client";

import * as React from "react";

export interface HeroApertureProps {
  /** The words on each side of the picture. */
  before: string;
  after: string;
  image: { src: string; alt: string };
  /** Shown over the picture once it fills the frame. */
  children?: React.ReactNode;
  /** Height of the pinned frame. */
  height?: string;
  as?: "h1" | "h2";
}

const css = `
.nv-aperture { position: relative; width: 100%; height: calc(var(--frame) * 2.4); background: var(--novara-color-bg); color: var(--novara-color-text); }
.nv-aperture-frame { position: sticky; top: 0; container-type: size; display: grid; place-items: center; height: var(--frame); overflow: hidden; }
/* Two rows of equal height keep the gap in the middle, behind the picture, when only one side wraps. */
.nv-aperture-title { display: grid; grid-template-rows: 1fr 1fr; justify-items: center; gap: 38cqh; margin: 0; padding-inline: clamp(1.25rem, 5cqw, 4rem); font: var(--novara-weight-display, 300) clamp(2.5rem, min(11cqw, var(--fit)), 8rem)/1 var(--novara-font-display); text-align: center; text-wrap: balance; }
.nv-aperture-title span:first-child { align-self: end; transform: translateY(calc(var(--p) * -60cqh)); }
.nv-aperture-title span:last-child { transform: translateY(calc(var(--p) * 60cqh)); }
.nv-aperture-picture { position: absolute; inset: 0; clip-path: inset(calc((1 - var(--p)) * 35cqh) calc((1 - var(--p)) * 24cqw) round calc((1 - var(--p)) * 1.25rem)); }
.nv-aperture-picture img { width: 100%; height: 100%; object-fit: cover; transform: scale(calc(1.25 - var(--p) * 0.25)); }
.nv-aperture-inside { position: absolute; inset: auto 0 0; padding: 5rem var(--novara-gutter, 1.25rem) 2rem; background: linear-gradient(transparent, rgb(6 9 14 / 0.8)); color: #fff; font: 500 var(--novara-text-lg)/1.6 var(--novara-font-body); opacity: calc((var(--p) - 0.8) * 5); }
/* Nothing opens, so the title, the whole picture and the words over it are simply there. */
@media (prefers-reduced-motion: reduce) {
  .nv-aperture { height: auto; }
  .nv-aperture-frame { position: relative; container-type: inline-size; height: auto; }
  .nv-aperture-title { display: block; padding: 7rem var(--novara-gutter, 1.25rem) 3rem; }
  .nv-aperture-title span:first-child, .nv-aperture-title span:last-child { transform: none; }
  .nv-aperture-picture { position: relative; width: 100%; height: calc(var(--frame) * 0.7); clip-path: none; }
  .nv-aperture-picture img { transform: none; }
  .nv-aperture-inside { opacity: 1; }
}`;

/** A window between two lines of type. Scrolling opens it until the picture fills the frame. */
export function HeroAperture({ before, after, image, children, height = "100svh", as: Title = "h1" }: HeroApertureProps) {
  const track = React.useRef<HTMLElement>(null);
  const frame = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const outer = track.current!;
    const inner = frame.current!;
    let queued = 0;
    const read = () => {
      queued = 0;
      const a = outer.getBoundingClientRect();
      const b = inner.getBoundingClientRect();
      const room = a.height - b.height;
      // How far the pinned frame has slid down its track. This works in any scrolling box, not only the page.
      const p = room > 1 ? Math.min(1, Math.max(0, (b.top - a.top) / (room * 0.85))) : 0;
      outer.style.setProperty("--p", String(1 - (1 - p) ** 2));
    };
    const queue = () => (queued ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", queue, { passive: true, capture: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", queue, { capture: true });
      window.removeEventListener("resize", queue);
    };
  }, []);

  // The longer a side is, the more lines it may need above or below the picture: two, then three, then four.
  const longest = Math.max(before.length, after.length);
  const fit = longest > 20 ? "7cqh" : longest > 14 ? "10cqh" : "15cqh";

  return (
    <section ref={track} className="nv-aperture" style={{ "--frame": height, "--fit": fit, "--p": 0 } as React.CSSProperties}>
      <style href="nv-hero-aperture" precedence="novara">{css}</style>
      <div ref={frame} className="nv-aperture-frame">
        <Title className="nv-aperture-title"><span>{before}</span> <span>{after}</span></Title>
        <div className="nv-aperture-picture"><img src={image.src} alt={image.alt} /></div>
        {children ? <div className="nv-aperture-inside">{children}</div> : null}
      </div>
    </section>
  );
}
