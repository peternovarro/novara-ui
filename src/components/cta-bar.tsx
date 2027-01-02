"use client";

import * as React from "react";
import { Icon, type IconName } from "./icon";

export interface CtaBarProps {
  /** The one that stands out. */
  primary: { label: string; href: string };
  /** One or two quick ways to get in touch. Icons are names from Icon, or your own path. */
  quick?: readonly { label: string; href: string; icon: IconName | (string & {}) }[];
  /** A short reason to press it, such as when you are open until. Shown when there is room. */
  note?: string;
  /** How far down the page before it appears, in screens. 0 shows it from the start. */
  after?: number;
  /** Show it on wide screens too. It is normally only for phones. */
  always?: boolean;
  /** Sits where you put it, always showing, instead of at the bottom of the screen. */
  inline?: boolean;
}

const css = `
.nv-ctabar { z-index: 88; box-sizing: border-box; width: 100%; container-type: inline-size; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-ctabar:not([data-inline]) { position: fixed; right: 0; bottom: 0; left: 0; visibility: hidden; transform: translateY(110%); transition: transform 460ms var(--novara-ease), visibility 0s 460ms; }
.nv-ctabar[data-on]:not([data-inline]) { visibility: visible; transform: none; transition: transform 460ms var(--novara-ease); }
.nv-ctabar-in { display: flex; align-items: center; gap: 0.5rem; padding: 0.625rem max(0.75rem, env(safe-area-inset-right, 0px)) calc(0.625rem + env(safe-area-inset-bottom, 0px)) max(0.75rem, env(safe-area-inset-left, 0px)); border-top: 1px solid var(--novara-color-border); background: var(--novara-color-surface); box-shadow: 0 -18px 36px -26px rgb(0 0 0 / 0.55); }
.nv-ctabar p { display: none; flex: 1; margin: 0 0.5rem; font-weight: 600; line-height: 1.4; }
.nv-ctabar a { display: flex; align-items: center; justify-content: center; gap: 0.5rem; box-sizing: border-box; min-height: 3.125rem; border-radius: var(--novara-radius-md); font-size: 1rem; font-weight: 700; line-height: 1.2; text-align: center; text-decoration: none; transition: background-color 160ms, transform 160ms; }
.nv-ctabar a:active { transform: scale(0.97); }
.nv-ctabar a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-ctabar-quick { flex: none; padding: 0 0.875rem; border: 1px solid var(--novara-color-borderStrong); color: inherit; }
.nv-ctabar-quick:hover { background: color-mix(in oklab, currentColor 9%, transparent); }
.nv-ctabar-main { flex: 1; padding: 0 1.25rem; background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-ctabar-main:hover { background: color-mix(in oklab, var(--novara-color-accent) 82%, var(--novara-color-text)); }
@container (max-width: 23.99rem) { .nv-ctabar-quick span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }
@container (min-width: 40rem) { .nv-ctabar p { display: block; } .nv-ctabar-main { flex: none; min-width: 12rem; } }
@media (min-width: 48rem) { .nv-ctabar:not([data-always], [data-inline]) { display: none; } }
@media (prefers-reduced-motion: reduce) { .nv-ctabar, .nv-ctabar * { transition-duration: 1ms !important; } }`;

/** Call, message or book, always under the thumb. It waits until they have read a little, and gets out of the way of the footer. */
export function CtaBar({ primary, quick = [], note, after = 0.6, always = false, inline = false }: CtaBarProps) {
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    if (inline) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const page = document.documentElement;
      const left = page.scrollHeight - window.scrollY - window.innerHeight;
      // The footer has these links already, so the last bit of the page is left clear. A short page keeps the bar.
      const short = page.scrollHeight < window.innerHeight * (after + 1.5);
      setOn(short || (window.scrollY >= window.innerHeight * after && left > 120));
    };
    const ask = () => (frame ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [after, inline]);
  return (
    <div className="nv-ctabar" role="region" aria-label="Get in touch" data-on={on || undefined} data-always={always || undefined} data-inline={inline || undefined}>
      <style href="nv-cta-bar" precedence="novara">{css}</style>
      <div className="nv-ctabar-in">
        {note ? <p>{note}</p> : null}
        {quick.map((item) => <a key={item.href} className="nv-ctabar-quick" href={item.href}><Icon name={item.icon} size={21} /><span>{item.label}</span></a>)}
        <a className="nv-ctabar-main" href={primary.href}>{primary.label}</a>
      </div>
    </div>
  );
}
