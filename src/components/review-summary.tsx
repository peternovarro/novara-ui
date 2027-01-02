"use client";

import * as React from "react";

export interface ReviewSummaryProps {
  /** How many gave 5, 4, 3, 2 and 1, in that order. The average is worked out from these. */
  counts: readonly [number, number, number, number, number];
  /** Where the reviews can be read in full. */
  source?: { label: string; href: string };
  /** What comes up most, with how many people said it. */
  mentions?: readonly { label: string; count: number }[];
  /** One review worth reading. */
  quote?: { text: string; name: string; when?: string };
  locale?: string;
}

const css = `
.nv-reviews { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-reviews-grid { display: grid; gap: clamp(2rem, 5cqw, 4rem); }
.nv-reviews-score { display: flex; align-items: center; gap: 1.25rem; }
.nv-reviews-score strong { font: var(--novara-weight-display, 300) clamp(5rem, 17cqw, 8.5rem)/0.85 var(--novara-font-display); font-variant-numeric: lining-nums; letter-spacing: -0.03em; }
.nv-reviews-stars { display: block; width: 8.5rem; height: 1.625rem; }
.nv-reviews-stars path { fill: color-mix(in oklab, var(--novara-color-text) 20%, transparent); }
.nv-reviews-stars g path { fill: hsl(41 96% 52%); }
.nv-reviews-stars rect { transform: scaleX(calc(var(--on) * var(--part))); transform-origin: left; transition: transform 1400ms 200ms var(--novara-ease); }
.nv-reviews-score p { margin: 0.5rem 0 0; font-weight: 600; line-height: 1.5; }
.nv-reviews a { color: inherit; font-weight: 700; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.25em; }
.nv-reviews a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-reviews-bars { display: grid; gap: 0.5rem; margin: 1.75rem 0 0; padding: 0; list-style: none; }
.nv-reviews-bars li { display: grid; grid-template-columns: 1rem 1fr 3rem; align-items: center; gap: 0.75rem; font-weight: 600; line-height: 1.4; font-variant-numeric: tabular-nums lining-nums; }
.nv-reviews-bars i { display: block; height: 0.625rem; overflow: hidden; border-radius: 0.3125rem; background: color-mix(in oklab, var(--novara-color-text) 12%, transparent); }
.nv-reviews-bars i::before { content: ""; display: block; height: 100%; border-radius: inherit; background: var(--novara-color-accent); transform: translateX(calc((var(--on) * var(--part) - 1) * 100%)); transition: transform 1100ms calc(var(--n) * 90ms) var(--novara-ease); }
.nv-reviews-bars span:last-child { color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); text-align: right; }
.nv-reviews figure { margin: 0; }
.nv-reviews blockquote { margin: 0; font: var(--novara-weight-display, 300) clamp(1.625rem, 4.4cqw, 2.75rem)/1.22 var(--novara-font-display); text-wrap: pretty; }
.nv-reviews figcaption { margin-top: 1.125rem; font-weight: 700; line-height: 1.45; }
.nv-reviews figcaption span { color: var(--novara-color-textMuted); font-weight: 500; }
.nv-reviews-mentions { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 2rem 0 0; padding: 0; list-style: none; }
.nv-reviews-mentions li { padding: 0.4375rem 0.875rem; border: 1px solid var(--novara-color-borderStrong); border-radius: 2rem; font-size: 1rem; font-weight: 600; line-height: 1.4; }
.nv-reviews-mentions span { margin-left: 0.375rem; color: var(--novara-color-textMuted); font-weight: 500; font-variant-numeric: tabular-nums lining-nums; }
@container (min-width: 52rem) { .nv-reviews-grid { grid-template-columns: minmax(20rem, 2fr) 3fr; align-items: start; } }
@media (prefers-reduced-motion: reduce) { .nv-reviews :is(rect, i::before) { transition: none; } }`;

const STAR = "M12 2l2.95 6.3 6.8.9-5 4.7 1.25 6.8L12 17.4l-6 3.3 1.25-6.8-5-4.7 6.8-.9z";

/** The score, how it breaks down, what people mention most, and one review worth reading. */
export function ReviewSummary({ counts, source, mentions = [], quote, locale = "en-GB" }: ReviewSummaryProps) {
  const root = React.useRef<HTMLElement>(null);
  const clip = React.useId();
  const total = counts.reduce((sum, count) => sum + count, 0);
  const average = total ? counts.reduce((sum, count, index) => sum + count * (5 - index), 0) / total : 0;
  const shown = average.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  React.useEffect(() => {
    const element = root.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || element.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    element.style.setProperty("--on", "0");
    const watch = new IntersectionObserver(([entry]) => entry!.isIntersecting && (element.style.setProperty("--on", "1"), watch.disconnect()), { threshold: 0.3 });
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  const stars = [0, 1, 2, 3, 4].map((star) => <path key={star} d={STAR} transform={`translate(${star * 24} 0)`} />);
  return (
    <section ref={root} className="nv-reviews" aria-label="Reviews" style={{ "--on": 1 } as React.CSSProperties}>
      <style href="nv-review-summary" precedence="novara">{css}</style>
      <div className="nv-reviews-grid">
        <div>
          <div className="nv-reviews-score">
            <strong aria-hidden="true">{shown}</strong>
            <div>
              <svg className="nv-reviews-stars" viewBox="0 0 120 23" role="img" aria-label={`${shown} out of 5`}>
                <defs><clipPath id={clip}><rect width="120" height="23" style={{ "--part": average / 5 } as React.CSSProperties} /></clipPath></defs>
                {stars}<g clipPath={`url(#${clip})`}>{stars}</g>
              </svg>
              <p>{total.toLocaleString(locale)} reviews{source ? <><br /><a href={source.href}>{source.label}</a></> : null}</p>
            </div>
          </div>
          <ul className="nv-reviews-bars">
            {counts.map((count, index) => (
              <li key={index} aria-label={`${count} gave ${5 - index} ${index === 4 ? "star" : "stars"}`}>
                <span aria-hidden="true">{5 - index}</span><i aria-hidden="true" style={{ "--part": total ? count / total : 0, "--n": index } as React.CSSProperties} /><span aria-hidden="true">{count.toLocaleString(locale)}</span>
              </li>
            ))}
          </ul>
        </div>
        {quote || mentions.length ? (
          <div>
            {quote ? <figure><blockquote>“{quote.text}”</blockquote><figcaption>{quote.name}{quote.when ? <span>, {quote.when}</span> : null}</figcaption></figure> : null}
            {mentions.length ? <ul className="nv-reviews-mentions" aria-label="Mentioned most">{mentions.map((mention) => <li key={mention.label}>{mention.label}<span>{mention.count}</span></li>)}</ul> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
