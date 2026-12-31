"use client";

import * as React from "react";
import { Odometer } from "./odometer";

export interface StatBandProps {
  stats: readonly { value: number; label: string; prefix?: string; suffix?: string; decimals?: number }[];
  /** Where the numbers come from. Say so, and people will believe them. */
  source?: string;
}

const css = `
.nv-stats { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-stats dl { display: grid; margin: 0; }
.nv-stats-item { display: flex; flex-direction: column-reverse; justify-content: flex-end; padding: 1.25rem 0; border-top: 1px solid var(--novara-color-borderStrong); }
.nv-stats dt { max-width: 24ch; margin-top: 0.375rem; color: var(--novara-color-textMuted); line-height: 1.45; }
.nv-stats dd { display: flex; align-items: baseline; margin: 0; font: var(--novara-weight-display, 300) clamp(3rem, 7.4cqw, 5rem)/1 var(--novara-font-display); }
.nv-stats-source { margin: 1rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
@container (min-width: 40rem) { .nv-stats dl { grid-template-columns: repeat(var(--count), 1fr); gap: 0 clamp(1.5rem, 4cqw, 3.5rem); } }`;

/** Figures that roll up from nothing the first time they are seen. */
export function StatBand({ stats, source }: StatBandProps) {
  const root = React.useRef<HTMLElement>(null);
  const [seen, setSeen] = React.useState(true);
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setSeen(false);
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      watch.disconnect();
      // One frame at zero, so there is something to roll from.
      requestAnimationFrame(() => requestAnimationFrame(() => setSeen(true)));
    }, { threshold: 0.5 });
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, []);
  return (
    <section ref={root} className="nv-stats" aria-label="In numbers">
      <style href="nv-stat-band" precedence="novara">{css}</style>
      <dl style={{ "--count": Math.min(4, stats.length) } as React.CSSProperties}>
        {stats.map((stat, index) => {
          const digits = String(Math.floor(stat.value)).length;
          const format = { minimumFractionDigits: stat.decimals ?? 0, maximumFractionDigits: stat.decimals ?? 0, minimumIntegerDigits: seen ? 1 : digits };
          return (
            <div key={stat.label} className="nv-stats-item">
              <dt>{stat.label}</dt>
              <dd>{stat.prefix}<Odometer value={seen ? stat.value : 0} format={format} duration={1300 + index * 260} />{stat.suffix}</dd>
            </div>
          );
        })}
      </dl>
      {source ? <p className="nv-stats-source">{source}</p> : null}
    </section>
  );
}
