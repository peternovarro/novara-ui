"use client";

import * as React from "react";

export interface TimelineProps {
  items: readonly { when: string; title: string; text?: string }[];
  headline?: string;
}

const css = `
.nv-timeline { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-timeline-title { max-width: 18ch; margin: 0 0 2rem; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.5rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-timeline-list { position: relative; margin: 0; padding: 0; list-style: none; }
.nv-timeline-list::before, .nv-timeline-list::after { content: ""; position: absolute; top: 0.7rem; bottom: 0.7rem; left: 0.4375rem; width: 2px; background: var(--novara-color-border); }
.nv-timeline-list::after { background: var(--novara-color-accent); transform: scaleY(var(--p, 1)); transform-origin: top; }
.nv-timeline-item { position: relative; display: grid; gap: 0.125rem; padding: 0 0 2.25rem 2rem; }
.nv-timeline-item:last-child { padding-bottom: 0; }
.nv-timeline-item::before { content: ""; position: absolute; z-index: 1; top: 0.35rem; left: 0; box-sizing: border-box; width: 1rem; height: 1rem; border: 2px solid var(--novara-color-borderStrong); border-radius: 50%; background: var(--novara-color-bg); transition: background-color 420ms, border-color 420ms, transform 620ms var(--novara-ease); }
.nv-timeline-item[data-on]::before { border-color: var(--novara-color-accent); background: var(--novara-color-accent); box-shadow: 0 0 0 5px color-mix(in oklab, var(--novara-color-accent) 22%, transparent); }
.nv-timeline-when { color: var(--novara-color-accent); font-weight: 700; font-variant-numeric: tabular-nums; }
.nv-timeline-item h3 { margin: 0; font: var(--novara-weight-title, 400) 1.5rem/1.25 var(--novara-font-display); }
.nv-timeline-item p { max-width: 54ch; margin: 0.25rem 0 0; color: var(--novara-color-textMuted); line-height: 1.6; }
@container (min-width: 40rem) {
  .nv-timeline-list::before, .nv-timeline-list::after { left: calc(9rem + 0.4375rem); }
  .nv-timeline-item { grid-template-columns: 7.5rem 1fr; grid-template-rows: auto 1fr; gap: 0 3.5rem; padding-left: 0; }
  .nv-timeline-item::before { left: 9rem; }
  .nv-timeline-when { grid-row: 1 / span 2; padding-top: 0.2rem; text-align: right; }
  .nv-timeline-item p { grid-column: 2; }
}
@media (prefers-reduced-motion: reduce) { .nv-timeline-item::before { transition: none; } }`;

/** Dates down a line that fills as you read. */
export function Timeline({ items, headline }: TimelineProps) {
  const list = React.useRef<HTMLOListElement>(null);
  const [reached, setReached] = React.useState(items.length);

  React.useEffect(() => {
    const element = list.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let queued = 0;
    const read = () => {
      queued = 0;
      const box = element.getBoundingClientRect();
      const line = window.innerHeight * 0.68;
      const p = Math.min(1, Math.max(0, (line - box.top) / box.height));
      element.style.setProperty("--p", String(p));
      setReached([...element.children].filter((item) => item.getBoundingClientRect().top + 12 < line).length);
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
  }, [items.length]);

  return (
    <section className="nv-timeline">
      <style href="nv-timeline" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-timeline-title">{headline}</h2> : null}
      <ol ref={list} className="nv-timeline-list">
        {items.map((item, index) => (
          <li key={item.when + item.title} className="nv-timeline-item" data-on={index < reached || undefined}>
            <span className="nv-timeline-when">{item.when}</span>
            <h3>{item.title}</h3>
            {item.text ? <p>{item.text}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
