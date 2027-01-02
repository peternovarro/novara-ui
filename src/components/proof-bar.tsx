import * as React from "react";

export interface ProofBarProps {
  /** Three or four reasons to believe you. stars draws that many out of five in front of the value. */
  items: readonly { value: string; label: string; stars?: number; href?: string }[];
}

const css = `
.nv-proof { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-proof ul { display: grid; grid-template-columns: 1fr 1fr; margin: 0; padding: 0; border-block: 1px solid var(--novara-color-border); list-style: none; }
.nv-proof li { min-width: 0; padding: 1.125rem 0.75rem 1.125rem 0; }
.nv-proof li:nth-child(even) { padding: 1.125rem 0 1.125rem 1.125rem; border-left: 1px solid var(--novara-color-border); }
.nv-proof li:nth-child(n + 3) { border-top: 1px solid var(--novara-color-border); }
.nv-proof li:last-child:nth-child(odd) { grid-column: 1 / -1; }
.nv-proof b { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.5rem; font: var(--novara-weight-title, 400) clamp(1.375rem, 4.4cqw, 1.625rem)/1.25 var(--novara-font-display); font-variant-numeric: lining-nums; }
.nv-proof svg { flex: none; width: 5.625rem; height: 1.125rem; }
.nv-proof svg path { fill: color-mix(in oklab, var(--novara-color-text) 22%, transparent); }
.nv-proof svg g path { fill: hsl(41 96% 48%); }
.nv-proof span { display: block; margin-top: 0.1875rem; color: var(--novara-color-textMuted); font-weight: 600; line-height: 1.4; text-wrap: balance; }
.nv-proof a { display: block; color: inherit; text-decoration: none; }
.nv-proof a span { text-decoration: underline var(--novara-color-accent) 2px; text-underline-offset: 0.25em; }
.nv-proof a:hover span { color: var(--novara-color-text); }
.nv-proof a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 4px; }
@container (min-width: 48rem) {
  .nv-proof ul { grid-auto-flow: column; grid-template-columns: none; grid-auto-columns: auto; justify-content: space-between; }
  .nv-proof li, .nv-proof li:nth-child(even) { padding: 1.25rem 0; border: 0; }
  .nv-proof li + li { padding-left: clamp(1.25rem, 3cqw, 2.5rem); border-left: 1px solid var(--novara-color-border); }
  .nv-proof li:last-child:nth-child(odd) { grid-column: auto; }
}`;

const STAR = "M12 2l2.95 6.3 6.8.9-5 4.7 1.25 6.8L12 17.4l-6 3.3 1.25-6.8-5-4.7 6.8-.9z";

/** One quiet line of reasons to trust you, to go straight under a hero. */
export function ProofBar({ items }: ProofBarProps) {
  const id = React.useId();
  const stars = [0, 1, 2, 3, 4].map((star) => <path key={star} d={STAR} transform={`translate(${star * 24} 0)`} />);
  return (
    <section className="nv-proof" aria-label="Why people trust us">
      <style href="nv-proof-bar" precedence="novara">{css}</style>
      <ul>
        {items.map((item, index) => {
          const inside = (
            <>
              <b>
                {item.stars === undefined ? null : (
                  <svg viewBox="0 0 120 24" role="img" aria-label={`${item.stars} out of 5 stars`}>
                    <defs><clipPath id={`${id}-${index}`}><rect width={item.stars * 24} height="24" /></clipPath></defs>
                    {stars}<g clipPath={`url(#${id}-${index})`}>{stars}</g>
                  </svg>
                )}
                {item.value}
              </b>
              <span>{item.label}</span>
            </>
          );
          return <li key={item.label}>{item.href ? <a href={item.href}>{inside}</a> : inside}</li>;
        })}
      </ul>
    </section>
  );
}
