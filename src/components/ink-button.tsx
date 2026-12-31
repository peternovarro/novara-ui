"use client";

import * as React from "react";

export interface InkButtonProps {
  children: React.ReactNode;
  /** Makes it a link. */
  href?: string;
  onClick?: (event: React.MouseEvent) => void;
  type?: "button" | "submit";
  className?: string;
}

const css = `
.nv-ink { position: relative; isolation: isolate; display: inline-flex; align-items: center; gap: 0.75rem; box-sizing: border-box; min-height: 3.5rem; padding: 0 1.75rem; overflow: hidden; border: 1.5px solid var(--novara-color-text); border-radius: 2rem; background: none; color: var(--novara-color-text); font: 700 var(--novara-text-base)/1 var(--novara-font-body); text-decoration: none; cursor: pointer; -webkit-tap-highlight-color: transparent; transition: color 260ms; }
.nv-ink::before { content: ""; position: absolute; z-index: -1; left: var(--ix, 50%); top: var(--iy, 50%); width: 0; padding-top: 0; border-radius: 46% 54% 52% 48% / 55% 47% 53% 45%; background: var(--novara-color-text); transform: translate(-50%, -50%) rotate(0); transition: width 620ms var(--novara-ease), padding-top 620ms var(--novara-ease), transform 900ms var(--novara-ease); }
.nv-ink svg { transition: transform 420ms var(--novara-ease); }
.nv-ink:is([data-wet], :focus-visible) { color: var(--novara-color-bg); }
.nv-ink:is([data-wet], :focus-visible)::before { width: 260%; padding-top: 260%; transform: translate(-50%, -50%) rotate(60deg); }
.nv-ink:is([data-wet], :focus-visible) svg { transform: translateX(5px); }
.nv-ink:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .nv-ink, .nv-ink::before, .nv-ink svg { transition: none; } }`;

/** Colour spreads from wherever the pointer or fingertip lands, and drains away towards where it leaves. */
export function InkButton({ children, href, onClick, type = "button", className = "" }: InkButtonProps) {
  const [wet, setWet] = React.useState(false);
  const spot = (event: React.PointerEvent<HTMLElement>, on: boolean) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--ix", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--iy", `${event.clientY - rect.top}px`);
    setWet(on);
  };
  const shared = {
    className: `nv-ink ${className}`,
    "data-wet": wet || undefined,
    onClick,
    onPointerEnter: (event: React.PointerEvent<HTMLElement>) => spot(event, true),
    onPointerLeave: (event: React.PointerEvent<HTMLElement>) => spot(event, false),
    onPointerCancel: () => setWet(false),
  };
  const body = (
    <>
      <style href="nv-ink-button" precedence="novara">{css}</style>
      {children}
      <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M11.5 1l5 5-5 5M16.5 6H1" /></svg>
    </>
  );
  return href ? <a {...shared} href={href}>{body}</a> : <button {...shared} type={type}>{body}</button>;
}
