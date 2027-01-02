"use client";

import * as React from "react";

export interface FooterRevealProps {
  brand: string;
  /** A last friendly line, set large. */
  headline: string;
  /** The one thing to do, such as a phone number or an address to write to. */
  contact?: { label: string; href: string };
  columns?: readonly { title: string; links: readonly { label: string; href: string }[] }[];
  /** Fills the background. Dark pictures suit the white text best. */
  image?: { src: string };
  legal?: string;
}

const css = `
.nv-reveal { position: relative; container-type: inline-size; width: 100%; overflow: hidden; background: #07090d; color: #fff; font-family: var(--novara-font-body); }
.nv-reveal-in { position: relative; isolation: isolate; display: flex; flex-direction: column; justify-content: space-between; gap: clamp(3rem, 9cqw, 7rem); box-sizing: border-box; min-height: min(44rem, 88vh); padding: clamp(3rem, 7cqw, 6rem) var(--novara-gutter, 1.25rem) calc(1.5rem + env(safe-area-inset-bottom, 0px)); transform: translateY(calc(var(--under, 0) * -1px)); }
.nv-reveal img { position: absolute; z-index: -2; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.nv-reveal-in::before { content: ""; position: absolute; z-index: -1; inset: 0; background: linear-gradient(rgb(5 8 14 / 0.62), rgb(5 8 14 / 0.52) 40%, rgb(5 8 14 / 0.9)); }
.nv-reveal h2 { max-width: 14ch; margin: 0; font: var(--novara-weight-display, 300) clamp(2.75rem, 9cqw, 7rem)/1.02 var(--novara-font-display); text-wrap: balance; }
.nv-reveal-contact { display: inline-block; margin-top: clamp(1.25rem, 3cqw, 2rem); padding-bottom: 0.25rem; border-bottom: 2px solid rgb(255 255 255 / 0.5); color: inherit; font: var(--novara-weight-title, 400) clamp(1.5rem, 3.6cqw, 2.75rem)/1.2 var(--novara-font-display); text-decoration: none; overflow-wrap: anywhere; transition: border-color 200ms; }
.nv-reveal-contact:hover { border-color: #fff; }
.nv-reveal-low { display: grid; gap: 2.25rem; }
.nv-reveal-columns { display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: 2rem 1.5rem; }
.nv-reveal-columns p { margin: 0 0 0.5rem; font-weight: 700; }
.nv-reveal ul { margin: 0; padding: 0; list-style: none; }
.nv-reveal ul a { display: inline-block; padding: 0.3rem 0; color: inherit; font-size: 1rem; font-weight: 500; line-height: 1.5; text-decoration: none; background: linear-gradient(currentColor, currentColor) no-repeat 0 calc(100% - 0.25rem) / 0 1px; transition: background-size 320ms var(--novara-ease); }
.nv-reveal ul a:hover { background-size: 100% 1px; }
.nv-reveal a:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
.nv-reveal-legal { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.375rem 2rem; margin: 0; padding-top: 1.25rem; border-top: 1px solid rgb(255 255 255 / 0.28); font-size: var(--novara-text-sm); font-weight: 500; line-height: 1.5; }`;

/** The page lifts like a curtain and the footer is already there behind it. */
export function FooterReveal({ brand, headline, contact, columns = [], image, legal }: FooterRevealProps) {
  const root = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = root.current!;
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      // The part of the page doing the scrolling may be the window or a box inside it.
      let port: HTMLElement | null = element.parentElement;
      while (port && !/auto|scroll/.test(getComputedStyle(port).overflowY)) port = port.parentElement;
      const edge = port && port !== document.body && port !== document.documentElement ? port.getBoundingClientRect().bottom : window.innerHeight;
      const room = port && port !== document.body && port !== document.documentElement ? port.clientHeight : window.innerHeight;
      const below = Math.max(0, Math.min(box.height, box.bottom - edge));
      // Taller than the screen, it can only move a little, or its top would never be seen.
      element.style.setProperty("--under", (below * (box.height <= room ? 1 : 0.3)).toFixed(1));
    };
    const ask = () => (frame ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", ask, { passive: true, capture: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask, { capture: true });
      window.removeEventListener("resize", ask);
    };
  }, []);
  return (
    <footer ref={root} className="nv-reveal">
      <style href="nv-footer-reveal" precedence="novara">{css}</style>
      <div className="nv-reveal-in">
        {image ? <img src={image.src} alt="" loading="lazy" /> : null}
        <div>
          <h2>{headline}</h2>
          {contact ? <a className="nv-reveal-contact" href={contact.href}>{contact.label}</a> : null}
        </div>
        <div className="nv-reveal-low">
          {columns.length ? <div className="nv-reveal-columns">{columns.map((column) => <nav key={column.title} aria-label={column.title}><p>{column.title}</p><ul>{column.links.map((link) => <li key={link.label}><a href={link.href}>{link.label}</a></li>)}</ul></nav>)}</div> : null}
          <p className="nv-reveal-legal"><span>{brand}</span>{legal ? <span>{legal}</span> : null}</p>
        </div>
      </div>
    </footer>
  );
}
