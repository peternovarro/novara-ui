"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export interface NavOverlayProps {
  brand: React.ReactNode;
  links: readonly { label: string; href: string; note?: string }[];
  /** Small print at the foot of the menu, such as a phone number and address. */
  details?: readonly { label: string; href?: string }[];
  className?: string;
}

const css = `
.nv-overlay-bar { display: flex; gap: 1rem; justify-content: space-between; align-items: center; box-sizing: border-box; width: 100%; padding: 1rem var(--novara-gutter, 1.25rem); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-overlay-brand { color: inherit; font: var(--novara-weight-title, 400) 1.5rem/1.05 var(--novara-font-display); text-decoration: none; text-wrap: balance; }
.nv-overlay-button { display: flex; flex: none; align-items: center; gap: 0.625rem; min-height: 2.75rem; padding: 0 1rem; border: 1px solid currentColor; border-radius: 1.5rem; background: none; color: inherit; font: 700 var(--novara-text-sm)/1 var(--novara-font-body); cursor: pointer; }
.nv-overlay-button i { position: relative; width: 1rem; height: 0.5rem; }
.nv-overlay-button i::before, .nv-overlay-button i::after { content: ""; position: absolute; left: 0; width: 100%; height: 1.75px; background: currentColor; transition: transform 320ms var(--novara-ease), width 320ms var(--novara-ease); }
.nv-overlay-button i::before { top: 0; }
.nv-overlay-button i::after { bottom: 0; width: 65%; }
.nv-overlay-button:hover i::after { width: 100%; }
.nv-overlay-menu .nv-overlay-button i::before { transform: translateY(3px) rotate(45deg); }
.nv-overlay-menu .nv-overlay-button i::after { width: 100%; transform: translateY(-3px) rotate(-45deg); }
.nv-overlay-menu { position: fixed; inset: 0; z-index: 100; display: flex; flex-direction: column; overflow-y: auto; overscroll-behavior: contain; background: var(--novara-color-text); color: var(--novara-color-bg); font-family: var(--novara-font-body); animation: nv-overlay-open 720ms cubic-bezier(0.7, 0, 0.15, 1); outline: none; }
.nv-overlay-menu .nv-overlay-bar { color: inherit; }
.nv-overlay-links { display: grid; align-content: center; flex: 1; margin: 0; padding: 2rem var(--novara-gutter, 1.25rem); list-style: none; }
.nv-overlay-links li { overflow: hidden; border-top: 1px solid color-mix(in oklab, currentColor 22%, transparent); }
.nv-overlay-links li:last-child { border-bottom: 1px solid color-mix(in oklab, currentColor 22%, transparent); }
.nv-overlay-links a { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0 1rem; padding: 0.16em 0 0.08em; color: inherit; font: var(--novara-weight-display, 300) clamp(2.5rem, 10vmin, 5.5rem)/1.12 var(--novara-font-display); text-decoration: none; transition: padding 420ms var(--novara-ease), opacity 220ms; animation: nv-overlay-rise 820ms calc(180ms + var(--n) * 60ms) var(--novara-ease) backwards; }
.nv-overlay-links:hover a:not(:hover) { opacity: 0.42; }
.nv-overlay-links a:hover { padding-left: 0.35em; }
.nv-overlay-links small { font: 600 var(--novara-text-sm)/1.4 var(--novara-font-body); }
.nv-overlay-details { display: flex; flex-wrap: wrap; gap: 0.375rem 2rem; padding: 0 var(--novara-gutter, 1.25rem) calc(1.5rem + env(safe-area-inset-bottom, 0px)); font-size: var(--novara-text-sm); font-weight: 600; animation: nv-overlay-fade 500ms 480ms backwards; }
.nv-overlay-details a { color: inherit; }
:is(.nv-overlay-bar, .nv-overlay-menu) :is(a, button):focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
@keyframes nv-overlay-open { from { clip-path: circle(0 at calc(100% - 4rem) 2.4rem); } to { clip-path: circle(150vmax at calc(100% - 4rem) 2.4rem); } }
@keyframes nv-overlay-rise { from { transform: translateY(110%); } }
@keyframes nv-overlay-fade { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .nv-overlay-menu, .nv-overlay-menu * { animation: none !important; transition: none !important; } }`;

/** A quiet bar with a menu that opens out of its button and fills the screen. */
export function NavOverlay({ brand, links, details = [], className = "" }: NavOverlayProps) {
  const [open, setOpen] = React.useState(false);
  const menu = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menu.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      before?.focus();
    };
  }, [open]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") setOpen(false);
    if (event.key !== "Tab") return;
    const items = [...menu.current!.querySelectorAll<HTMLElement>("a, button")];
    const edge = event.shiftKey ? items[0] : items[items.length - 1];
    if (document.activeElement !== edge && !(event.shiftKey && document.activeElement === menu.current)) return;
    event.preventDefault();
    (event.shiftKey ? items[items.length - 1] : items[0])?.focus();
  };
  const bar = (label: string) => (
    <div className="nv-overlay-bar">
      <a className="nv-overlay-brand" href="/">{brand}</a>
      <button type="button" className="nv-overlay-button" aria-expanded={open} onClick={() => setOpen(!open)}>{label}<i aria-hidden="true" /></button>
    </div>
  );

  return (
    <header className={`nv-overlay ${className}`} style={{ width: "100%" }}>
      <style href="nv-nav-overlay" precedence="novara">{css}</style>
      {bar("Menu")}
      {open
        ? createPortal(
            <div ref={menu} className="nv-overlay-menu" role="dialog" aria-modal="true" aria-label="Menu" tabIndex={-1} onKeyDown={onKeyDown}>
              {bar("Close")}
              <ul className="nv-overlay-links">
                {links.map((link, index) => (
                  <li key={link.href + link.label}><a href={link.href} style={{ "--n": index } as React.CSSProperties} onClick={() => setOpen(false)}>{link.label}{link.note ? <small>{link.note}</small> : null}</a></li>
                ))}
              </ul>
              <div className="nv-overlay-details">{details.map((line) => line.href ? <a key={line.label} href={line.href}>{line.label}</a> : <span key={line.label}>{line.label}</span>)}</div>
            </div>,
            document.body,
          )
        : null}
    </header>
  );
}
