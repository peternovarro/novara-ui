"use client";

import * as React from "react";

export interface CardStackProps {
  items: readonly { src: string; alt: string; title: string; text?: string }[];
  label: string;
  className?: string;
}

const css = `
.nv-stack { width: min(18rem, 100%); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-stack-deck { position: relative; aspect-ratio: 4 / 5; margin: 0; padding: 0; list-style: none; }
.nv-stack-card { position: absolute; inset: 0; overflow: hidden; border-radius: calc(var(--novara-radius-lg) + 6px); background: #0b0e13; color: #fff; box-shadow: 0 24px 40px -26px rgb(0 0 0 / 0.75); transform: translate3d(var(--x, 0px), calc(var(--y, 0px) + var(--deep) * -0.95rem), 0) rotate(var(--turn, 0deg)) scale(calc(1 - var(--deep) * 0.055)); transform-origin: 50% 0; transition: transform 560ms var(--novara-ease), opacity 320ms; touch-action: pan-y; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.nv-stack-card[data-top] { transform-origin: 50% 100%; cursor: grab; }
.nv-stack-card[data-held] { transition: none; cursor: grabbing; }
.nv-stack-card[data-deep] { opacity: 0; }
.nv-stack-card img { display: block; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
.nv-stack-card div { position: absolute; inset: auto 0 0; padding: 3rem 1.125rem 1.125rem; background: linear-gradient(transparent, rgb(5 8 13 / 0.85)); }
.nv-stack-card strong { display: block; font: var(--novara-weight-title, 400) 1.5rem/1.2 var(--novara-font-display); }
.nv-stack-card p { margin: 0.25rem 0 0; font-size: var(--novara-text-sm); line-height: 1.5; }
.nv-stack-foot { display: flex; justify-content: center; align-items: center; gap: 0.75rem; margin-top: 1.125rem; font-size: var(--novara-text-sm); font-weight: 600; font-variant-numeric: tabular-nums; }
.nv-stack-foot button { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 1px solid var(--novara-color-borderStrong); border-radius: 50%; background: none; color: inherit; cursor: pointer; }
.nv-stack-foot button:hover { background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-stack-foot button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .nv-stack-card { transition: none; } }`;

/** A pile of cards. Flick the top one away in any direction and it goes to the back. */
export function CardStack({ items, label, className = "" }: CardStackProps) {
  const [at, setAt] = React.useState(0);
  const [pull, setPull] = React.useState<{ x: number; y: number } | null>(null);
  const [thrown, setThrown] = React.useState<{ index: number; x: number; y: number } | null>(null);
  const from = React.useRef({ x: 0, y: 0, time: 0 });
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const next = (x = 420, y = -20) => {
    if (thrown) return;
    setThrown({ index: at, x, y });
    timer.current = window.setTimeout(() => {
      setAt((now) => (now + 1) % items.length);
      setThrown(null);
    }, 240);
  };
  const back = () => !thrown && setAt((at - 1 + items.length) % items.length);
  const release = (event: React.PointerEvent) => {
    if (!pull) return;
    const speed = Math.abs(pull.x) / Math.max(1, event.timeStamp - from.current.time);
    setPull(null);
    if (Math.abs(pull.x) > 90 || (speed > 0.55 && Math.abs(pull.x) > 24)) next(Math.sign(pull.x) * 460, pull.y * 1.6);
  };

  return (
    <section
      className={`nv-stack ${className}`}
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") next();
        if (event.key === "ArrowLeft") back();
      }}
    >
      <style href="nv-card-stack" precedence="novara">{css}</style>
      <ul className="nv-stack-deck">
        {items.map((item, index) => {
          const flying = thrown?.index === index;
          const depth = (index - at + items.length) % items.length - (thrown && !flying ? 1 : 0);
          const top = depth === 0 && !flying;
          const shift = flying ? thrown : top ? pull : null;
          const vars = { "--deep": flying ? 0 : Math.min(depth, 3), "--x": `${shift?.x ?? 0}px`, "--y": `${shift?.y ?? 0}px`, "--turn": `${(shift?.x ?? 0) / 17}deg`, zIndex: flying ? items.length + 1 : items.length - depth };
          return (
            <li
              key={item.title}
              className="nv-stack-card"
              data-top={top || undefined}
              data-held={(top && pull) ? true : undefined}
              data-deep={flying || depth > 2 || undefined}
              aria-hidden={index !== at}
              style={vars as React.CSSProperties}
              onPointerDown={top ? (event) => {
                if (event.button !== 0) return;
                from.current = { x: event.clientX, y: event.clientY, time: event.timeStamp };
                setPull({ x: 0, y: 0 });
                event.currentTarget.setPointerCapture(event.pointerId);
              } : undefined}
              onPointerMove={top && pull ? (event) => setPull({ x: event.clientX - from.current.x, y: (event.clientY - from.current.y) * 0.4 }) : undefined}
              onPointerUp={top ? release : undefined}
              onPointerCancel={() => setPull(null)}
            >
              <img src={item.src} alt={item.alt} draggable={false} />
              <div><strong>{item.title}</strong>{item.text ? <p>{item.text}</p> : null}</div>
            </li>
          );
        })}
      </ul>
      <div className="nv-stack-foot">
        <button type="button" aria-label="Previous card" onClick={back}><svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M6 1L1 6l5 5M1 6h15" /></svg></button>
        <span aria-live="polite">{at + 1} of {items.length}</span>
        <button type="button" aria-label="Next card" onClick={() => next()}><svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M10 1l5 5-5 5M15 6H0" /></svg></button>
      </div>
    </section>
  );
}
