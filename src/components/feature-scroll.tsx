"use client";

import * as React from "react";

export interface FeatureScrollProps {
  steps: readonly { title: string; text: string; image: { src: string; alt: string } }[];
  headline?: string;
  /** Height of the pinned picture. */
  height?: string;
}

const css = `
.nv-fscroll { container-type: inline-size; width: 100%; background: var(--novara-color-bg); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-fscroll-title { max-width: 18ch; margin: 0; padding: clamp(3.5rem, 9cqw, 7rem) var(--novara-gutter, 1.25rem) 0; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.75rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-fscroll-grid { display: grid; }
.nv-fscroll-media { position: sticky; z-index: 1; top: 0; height: calc(var(--frame) * 0.52); padding: 1rem var(--novara-gutter, 1.25rem); box-sizing: border-box; background: linear-gradient(var(--novara-color-bg) 88%, transparent); }
.nv-fscroll-frame { position: relative; height: 100%; overflow: hidden; border-radius: calc(var(--novara-radius-lg) + 4px); }
.nv-fscroll-frame img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; clip-path: inset(100% 0 0 0); transition: clip-path 900ms var(--novara-ease); }
.nv-fscroll-frame img[data-on] { clip-path: inset(0); }
.nv-fscroll-steps { margin: 0; padding: 0 var(--novara-gutter, 1.25rem) calc(var(--frame) * 0.2); list-style: none; }
.nv-fscroll-step { display: flex; flex-direction: column; justify-content: center; min-height: calc(var(--frame) * 0.5); opacity: 0.32; transition: opacity 420ms; }
.nv-fscroll-step[data-on] { opacity: 1; }
.nv-fscroll-step h3 { margin: 0; font: var(--novara-weight-title, 400) clamp(1.5rem, 3cqw, 2.25rem)/1.2 var(--novara-font-display); }
.nv-fscroll-step p { max-width: 44ch; margin: 0.5rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); line-height: 1.6; }
@container (min-width: 46rem) {
  .nv-fscroll-grid { grid-template-columns: 1fr 1.15fr; padding: 0 var(--novara-gutter, 1.25rem); gap: clamp(2rem, 6cqw, 5rem); }
  .nv-fscroll-media { order: 1; height: var(--frame); padding: calc(var(--frame) * 0.1) 0; background: none; }
  .nv-fscroll-steps { padding: calc(var(--frame) * 0.12) 0; }
  .nv-fscroll-step { min-height: calc(var(--frame) * 0.76); }
}
@media (prefers-reduced-motion: reduce) { .nv-fscroll * { transition: none !important; } }`;

/** The picture stays put while the words scroll past, and changes to match whichever step you are reading. */
export function FeatureScroll({ steps, headline, height = "100svh" }: FeatureScrollProps) {
  const [at, setAt] = React.useState(0);
  const list = React.useRef<HTMLOListElement>(null);

  React.useEffect(() => {
    const words = list.current!;
    const media = words.previousElementSibling as HTMLElement;
    let queued = 0;
    const read = () => {
      queued = 0;
      const pinned = media.getBoundingClientRect();
      const left = words.getBoundingClientRect().left;
      const side = left > pinned.right || pinned.left > left + 40;
      // Read at the middle of the pinned picture, or just under it when the two are stacked.
      const line = side ? pinned.top + pinned.height / 2 : pinned.bottom + pinned.height * 0.42;
      let best = 0;
      let gap = Infinity;
      [...words.children].forEach((step, index) => {
        const box = step.getBoundingClientRect();
        const distance = Math.abs(box.top + box.height / 2 - line);
        if (distance < gap) [gap, best] = [distance, index];
      });
      setAt(best);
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

  return (
    <section className="nv-fscroll" style={{ "--frame": height } as React.CSSProperties}>
      <style href="nv-feature-scroll" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-fscroll-title">{headline}</h2> : null}
      <div className="nv-fscroll-grid">
        <div className="nv-fscroll-media">
          <div className="nv-fscroll-frame">
            {steps.map((step, index) => <img key={step.title} src={step.image.src} alt={step.image.alt} data-on={index <= at || undefined} aria-hidden={index !== at} />)}
          </div>
        </div>
        <ol ref={list} className="nv-fscroll-steps">
          {steps.map((step, index) => <li key={step.title} className="nv-fscroll-step" data-on={index === at || undefined}><h3>{step.title}</h3><p>{step.text}</p></li>)}
        </ol>
      </div>
    </section>
  );
}
