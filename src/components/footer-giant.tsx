"use client";

import * as React from "react";

export interface FooterGiantProps {
  /** Set as wide as the page. Short names work best. */
  brand: string;
  columns?: readonly { title: string; links: readonly { label: string; href: string }[] }[];
  legal?: React.ReactNode;
}

const css = `
.nv-giant { container-type: inline-size; width: 100%; overflow: hidden; background: var(--novara-color-text); color: var(--novara-color-bg); font-family: var(--novara-font-body); }
.nv-giant-columns { display: flex; flex-wrap: wrap; gap: 2rem clamp(2.5rem, 9cqw, 8rem); padding: 3.5rem var(--novara-gutter, 1.25rem) 2.5rem; }
.nv-giant-columns p { margin: 0 0 0.625rem; font-size: var(--novara-text-sm); opacity: 0.72; }
.nv-giant-columns ul { display: grid; gap: 0.375rem; margin: 0; padding: 0; list-style: none; }
.nv-giant a { color: inherit; font-weight: 700; text-decoration: none; background: linear-gradient(currentColor, currentColor) no-repeat 0 100% / 0 1.5px; transition: background-size 320ms var(--novara-ease); }
.nv-giant a:is(:hover, :focus-visible) { background-size: 100% 1.5px; }
.nv-giant a:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.nv-giant-word { display: flex; justify-content: space-between; box-sizing: border-box; margin: 0; padding: 0 var(--novara-gutter, 1.25rem); font: var(--novara-weight-display, 300) var(--fit, 16cqw)/1.15 var(--novara-font-display); white-space: pre; }
.nv-giant-word span { display: inline-block; transform: translateY(calc((1 - var(--on, 1)) * 105%)); transition: transform 1100ms calc(var(--n) * 45ms) var(--novara-ease); }
.nv-giant-word span:hover { transform: translateY(-7%); transition: transform 180ms; }
.nv-giant-clip { overflow: hidden; }
.nv-giant-legal { padding: 1rem var(--novara-gutter, 1.25rem) calc(1.25rem + env(safe-area-inset-bottom, 0px)); font-size: var(--novara-text-sm); opacity: 0.78; }
@media (prefers-reduced-motion: reduce) { .nv-giant-word span { transition: none; } }`;

/** Ends the page on the name, fitted edge to edge at any width. The letters climb into place when it scrolls into view. */
export function FooterGiant({ brand, columns = [], legal }: FooterGiantProps) {
  const word = React.useRef<HTMLParagraphElement>(null);
  React.useEffect(() => {
    const element = word.current!;
    const fit = () => {
      const style = getComputedStyle(element);
      const room = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const size = parseFloat(style.fontSize);
      const used = [...element.children].reduce((sum, letter) => sum + (letter as HTMLElement).offsetWidth, 0);
      if (used && Math.abs(room / used - 1) > 0.015) element.style.setProperty("--fit", `${Math.floor(size * (room / used) * 0.995)}px`);
    };
    fit();
    // A new font changes the letters and not the box around them, so both are watched. Fitting a frame later keeps it from setting itself off.
    let frame = 0;
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    });
    [element, ...element.children].forEach((part) => resize.observe(part));
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && element.getBoundingClientRect().top > window.innerHeight) element.style.setProperty("--on", "0");
    const watch = new IntersectionObserver(([entry]) => entry?.isIntersecting && (element.style.setProperty("--on", "1"), watch.disconnect()), { threshold: 0.25 });
    watch.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
    };
  }, [brand]);
  return (
    <footer className="nv-giant">
      <style href="nv-footer-giant" precedence="novara">{css}</style>
      {columns.length ? <div className="nv-giant-columns">{columns.map((column) => <nav key={column.title} aria-label={column.title}><p>{column.title}</p><ul>{column.links.map((link) => <li key={link.label}><a href={link.href}>{link.label}</a></li>)}</ul></nav>)}</div> : null}
      <div className="nv-giant-clip"><p ref={word} className="nv-giant-word" role="img" aria-label={brand}>{[...brand].map((letter, index) => <span key={index} aria-hidden="true" style={{ "--n": index } as React.CSSProperties}>{letter}</span>)}</p></div>
      {legal ? <div className="nv-giant-legal">{legal}</div> : null}
    </footer>
  );
}
