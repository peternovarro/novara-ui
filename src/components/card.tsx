import * as React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: "div" | "article" | "li";
  padded?: boolean;
  /** Lifts on hover and when something inside has focus. Use it when the card holds one main link. */
  interactive?: boolean;
}

const css = `
.nv-card {
  box-sizing: border-box; border: 1px solid var(--novara-color-border); border-radius: var(--novara-radius-lg);
  background: var(--novara-color-surface); color: var(--novara-color-text); font-family: var(--novara-font-body);
}
.nv-card[data-padded] { padding: var(--novara-space-lg); }
.nv-card[data-interactive] { transition: transform 320ms var(--novara-ease), border-color 180ms, box-shadow 320ms var(--novara-ease); }
.nv-card[data-interactive]:is(:hover, :focus-within) {
  transform: translateY(-4px); border-color: var(--novara-color-accent);
  box-shadow: 0 18px 32px -20px rgb(0 0 0 / 0.55);
}
@media (prefers-reduced-motion: reduce) {
  .nv-card[data-interactive] { transition: none; }
  .nv-card[data-interactive]:is(:hover, :focus-within) { transform: none; }
}`;

export const Card = React.forwardRef<HTMLElement, CardProps>(function Card(
  { as: Element = "div", padded = true, interactive = false, className = "", children, ...rest },
  ref,
) {
  return (
    <>
      <style href="nv-card" precedence="novara">{css}</style>
      {React.createElement(
        Element,
        {
          ...rest,
          ref,
          className: `nv-card ${className}`,
          "data-padded": padded || undefined,
          "data-interactive": interactive || undefined,
        } as React.HTMLAttributes<HTMLElement>,
        children,
      )}
    </>
  );
});
