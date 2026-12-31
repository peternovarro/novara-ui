import * as React from "react";
import { LinkButton } from "./button";

export interface HeroSplitProps {
  headline: string;
  sub?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  image: { src: string; alt: string };
  /** One practical line under the buttons, such as opening hours. */
  note?: string;
  /** Put the picture on the left. */
  flip?: boolean;
  as?: "h1" | "h2";
}

const css = `
.nv-hsplit { container-type: inline-size; width: 100%; background: var(--novara-color-bg); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-hsplit-grid { display: grid; }
.nv-hsplit-text { display: flex; flex-direction: column; justify-content: center; align-items: flex-start; padding: 2.5rem var(--novara-gutter, 1.25rem); }
.nv-hsplit-title { margin: 0; font: var(--novara-weight-display, 300) clamp(2.5rem, 7.2cqw, 5.25rem)/1.04 var(--novara-font-display); text-wrap: balance; }
.nv-hsplit-title span { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: 0.08em; }
.nv-hsplit-title i { display: inline-block; font-style: normal; animation: nv-hsplit-rise 900ms calc(var(--n) * 55ms) var(--novara-ease) backwards; }
.nv-hsplit-sub { max-width: 42ch; margin: 1.25rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); line-height: 1.6; }
.nv-hsplit-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.875rem; }
.nv-hsplit-note { margin: 1.25rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
.nv-hsplit-picture { position: relative; min-height: 17rem; overflow: hidden; animation: nv-hsplit-open 1300ms cubic-bezier(0.7, 0, 0.1, 1) backwards; }
.nv-hsplit-picture img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; animation: nv-hsplit-settle 1900ms var(--novara-ease) backwards; }
@keyframes nv-hsplit-rise { from { transform: translateY(105%); } }
@keyframes nv-hsplit-open { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0); } }
@keyframes nv-hsplit-settle { from { transform: scale(1.18); } }
@container (min-width: 48rem) {
  .nv-hsplit-grid { grid-template-columns: 1.08fr 1fr; min-height: min(44rem, 62cqw); }
  .nv-hsplit-text { padding: 5.5rem clamp(2rem, 4cqw, 4rem) 5.5rem var(--novara-gutter, 1.25rem); }
  [data-flip] .nv-hsplit-picture { order: -1; }
}
@media (prefers-reduced-motion: reduce) { .nv-hsplit * { animation: none !important; } }`;

/** Words on one side, one good photograph on the other. The headline rises a word at a time while the picture opens. */
export function HeroSplit({ headline, sub, primary, secondary, image, note, flip = false, as: Title = "h1" }: HeroSplitProps) {
  return (
    <section className="nv-hsplit">
      <style href="nv-hero-split" precedence="novara">{css}</style>
      <div className="nv-hsplit-grid" data-flip={flip || undefined}>
        <div className="nv-hsplit-text">
          <Title className="nv-hsplit-title" aria-label={headline}>
            {headline.split(" ").map((word, index) => <React.Fragment key={index}><span aria-hidden="true"><i style={{ "--n": index } as React.CSSProperties}>{word}</i></span>{" "}</React.Fragment>)}
          </Title>
          {sub ? <p className="nv-hsplit-sub">{sub}</p> : null}
          {primary || secondary ? (
            <div className="nv-hsplit-actions">
              {primary ? <LinkButton size="lg" href={primary.href}>{primary.label}</LinkButton> : null}
              {secondary ? <LinkButton size="lg" variant="secondary" href={secondary.href}>{secondary.label}</LinkButton> : null}
            </div>
          ) : null}
          {note ? <p className="nv-hsplit-note">{note}</p> : null}
        </div>
        <div className="nv-hsplit-picture"><img src={image.src} alt={image.alt} fetchPriority="high" /></div>
      </div>
    </section>
  );
}
