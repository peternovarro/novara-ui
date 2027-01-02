import * as React from "react";

export interface SectionProps {
  children: React.ReactNode;
  headline?: string;
  intro?: string;
  /** Put the heading on the left and the content on the right when there is room. */
  split?: boolean;
  /** A slightly different background, to separate it from its neighbours. */
  tinted?: boolean;
  /** Let the content run to both edges of the screen, for wide carousels. The heading stays where it is. */
  bleed?: boolean;
  /** Switch this one section to the other theme. */
  theme?: "light" | "dark";
  id?: string;
}

const css = `
.nv-section { container-type: inline-size; width: 100%; background: var(--novara-color-bg); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-section[data-tinted] { background: var(--novara-color-bgAlt); }
.nv-section:not([data-tinted], [data-novara-theme]) + .nv-section:not([data-tinted], [data-novara-theme]) > .nv-section-inner { padding-top: 0; }
.nv-section-inner { display: grid; gap: clamp(1.75rem, 4cqw, 3rem); padding: clamp(3.5rem, 9cqw, 7rem) var(--novara-gutter, 1.25rem); }
.nv-section-inner > * { min-width: 0; }
.nv-section-title { max-width: 18ch; margin: 0; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.75rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-section-intro { max-width: 52ch; margin: 0.875rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; }
.nv-section-inner[data-bleed] > :last-child { margin: 0 calc(var(--novara-gutter, 1.25rem) * -1); }
@container (min-width: 60rem) { .nv-section-inner[data-split] { grid-template-columns: 5fr 7fr; gap: 5cqw; } }`;

/** Spacing, width and a heading, the same for every part of a page. Put a gallery, a form or a price list inside. */
export function Section({ children, headline, intro, split = false, tinted = false, bleed = false, theme, id }: SectionProps) {
  return (
    <section className="nv-section" id={id} data-tinted={tinted || undefined} data-novara-theme={theme}>
      <style href="nv-section" precedence="novara">{css}</style>
      <div className="nv-section-inner" data-split={split || undefined} data-bleed={bleed || undefined}>
        {headline ? <div><h2 className="nv-section-title">{headline}</h2>{intro ? <p className="nv-section-intro">{intro}</p> : null}</div> : null}
        <div>{children}</div>
      </div>
    </section>
  );
}
