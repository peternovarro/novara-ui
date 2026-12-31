import * as React from "react";
import { ContourField } from "./contour-field";

export interface HeroProps {
  headline: string;
  eyebrow?: string;
  sub?: string;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
  /** Heading level. Use h2 when the page already has an h1. */
  as?: "h1" | "h2";
  /** Replaces the contour lines. Pass null for a plain hero. */
  background?: React.ReactNode;
}

const css = `
.nv-hero { position: relative; isolation: isolate; container-type: inline-size; overflow: hidden; width: 100%; background: var(--novara-color-bg); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-hero-inner { padding: clamp(3.5rem, 10cqw, 8rem) var(--novara-gutter, 1.25rem); }
.nv-hero-background { position: absolute; inset: 0; z-index: -1; color: var(--novara-color-accent); mask-image: linear-gradient(100deg, transparent 15%, black 75%); }
.nv-hero-eyebrow { margin: 0 0 1rem; color: var(--novara-color-accent); font-size: var(--novara-text-sm); font-weight: 600; }
.nv-hero-title { max-width: 14ch; margin: 0; font: var(--novara-weight-display, 300) clamp(2.5rem, 7cqw, 5rem)/1.02 var(--novara-font-display); text-wrap: balance; }
.nv-hero-sub { max-width: 44ch; margin: 1.25rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); line-height: 1.6; }
.nv-hero-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2rem; }
.nv-hero-link { display: inline-flex; align-items: center; min-height: 3rem; padding: 0 1.375rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: var(--novara-color-bg); color: var(--novara-color-text); font-weight: 600; text-decoration: none; transition: border-color 180ms, background-color 180ms; }
.nv-hero-link:hover { border-color: var(--novara-color-text); }
.nv-hero-link[data-primary] { border-color: transparent; background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-hero-link[data-primary]:hover { background: var(--novara-color-accent); }
.nv-hero-link:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }`;

export function Hero({ eyebrow, headline, sub, primary, secondary, as: Title = "h1", background = <ContourField /> }: HeroProps) {
  return (
    <section className="nv-hero">
      <style href="nv-hero" precedence="novara">{css}</style>
      {background ? <div className="nv-hero-background" aria-hidden="true">{background}</div> : null}
      <div className="nv-hero-inner">
        {eyebrow ? <p className="nv-hero-eyebrow">{eyebrow}</p> : null}
        <Title className="nv-hero-title">{headline}</Title>
        {sub ? <p className="nv-hero-sub">{sub}</p> : null}
        {primary || secondary ? (
          <div className="nv-hero-actions">
            {primary ? <a className="nv-hero-link" data-primary href={primary.href}>{primary.label}</a> : null}
            {secondary ? <a className="nv-hero-link" href={secondary.href}>{secondary.label}</a> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
