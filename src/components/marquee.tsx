import * as React from "react";

export interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Seconds for one full loop. */
  duration?: number;
  reverse?: boolean;
  /** Space between items, as a CSS length. */
  gap?: string;
}

const css = `
.nv-marquee { display: flex; overflow: hidden; width: 100%; mask-image: linear-gradient(90deg, transparent, black 9%, black 91%, transparent); }
.nv-marquee-track { display: flex; flex: none; align-items: center; justify-content: space-around; min-width: 100%; box-sizing: border-box; gap: var(--gap); padding-right: var(--gap); animation: nv-marquee var(--loop) linear infinite; }
.nv-marquee[data-reverse] .nv-marquee-track { animation-direction: reverse; }
.nv-marquee:is(:hover, :focus-within) .nv-marquee-track { animation-play-state: paused; }
@keyframes nv-marquee { to { transform: translateX(-100%); } }
@media (prefers-reduced-motion: reduce) {
  .nv-marquee { overflow-x: auto; mask-image: none; }
  .nv-marquee-track { animation: none; }
  .nv-marquee-track[aria-hidden] { display: none; }
}`;

/** Loops its children with no visible join. Stops while hovered or focused. */
export function Marquee({ duration = 24, reverse = false, gap = "2.5rem", className = "", style, children, ...rest }: MarqueeProps) {
  return (
    <div {...rest} className={`nv-marquee ${className}`} data-reverse={reverse || undefined} style={{ ...style, "--loop": `${duration}s`, "--gap": gap } as React.CSSProperties}>
      <style href="nv-marquee" precedence="novara">{css}</style>
      <div className="nv-marquee-track">{children}</div>
      <div className="nv-marquee-track" aria-hidden="true" inert>{children}</div>
    </div>
  );
}
