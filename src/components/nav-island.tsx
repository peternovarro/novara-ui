"use client";

import * as React from "react";

export interface NavIslandProps {
  brand: React.ReactNode;
  links: readonly { label: string; href: string }[];
  cta?: { label: string; href: string };
  /** href of the page you are on. */
  current?: string;
  className?: string;
}

const css = `
.nv-island { position: sticky; z-index: 60; top: 0.75rem; container-type: inline-size; width: 100%; font-family: var(--novara-font-body); }
.nv-island-pill { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; box-sizing: border-box; width: min(100% - 1.5rem, 26rem); margin: 0 auto; padding: 0.375rem; border: 1px solid var(--novara-color-borderStrong); border-radius: 1.75rem; background: color-mix(in oklab, var(--novara-color-surface) 86%, transparent); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); color: var(--novara-color-text); box-shadow: 0 18px 40px -22px rgb(0 0 0 / 0.6); transition: width 520ms var(--novara-ease), margin-bottom 420ms var(--novara-ease); }
.nv-island[data-open] .nv-island-pill { background: var(--novara-color-surface); }
.nv-island-brand { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; margin: 0 0.875rem; overflow: hidden; color: inherit; font: var(--novara-weight-title, 400) 1.25rem/1.05 var(--novara-font-display); text-decoration: none; text-wrap: balance; }
.nv-island-cta { display: grid; place-items: center; min-height: 2.5rem; padding: 0 1.125rem; border-radius: 1.25rem; background: var(--novara-color-text); color: var(--novara-color-bg); font-size: var(--novara-text-sm); font-weight: 700; text-decoration: none; white-space: nowrap; transition: background-color 180ms; }
.nv-island-cta:hover { background: var(--novara-color-accent); }
.nv-island-toggle { position: relative; width: 2.75rem; height: 2.5rem; padding: 0; border: 0; background: none; color: inherit; cursor: pointer; }
.nv-island-toggle::before, .nv-island-toggle::after { content: ""; position: absolute; left: 0.8rem; right: 0.8rem; top: calc(50% - 1px); height: 1.75px; border-radius: 1px; background: currentColor; transform: translateY(-3.5px); transition: transform 320ms var(--novara-ease); }
.nv-island-toggle::after { transform: translateY(3.5px); }
.nv-island-toggle[aria-expanded="true"]::before { transform: rotate(45deg); }
.nv-island-toggle[aria-expanded="true"]::after { transform: rotate(-45deg); }
.nv-island-drop { display: grid; grid-column: 1 / -1; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 420ms var(--novara-ease), visibility 420ms; }
.nv-island[data-open] .nv-island-drop { grid-template-rows: 1fr; visibility: visible; }
.nv-island-links { position: relative; display: flex; flex-direction: column; min-height: 0; margin: 0; padding: 0; overflow: hidden; list-style: none; }
.nv-island-links a { position: relative; z-index: 1; display: block; padding: 0.7rem 0.875rem; color: var(--novara-color-textMuted); font-weight: 600; text-decoration: none; transition: color 180ms; }
.nv-island-links li:first-child a { margin-top: 0.375rem; }
.nv-island-links a:is(:hover, :focus-visible, [aria-current]) { color: var(--novara-color-text); }
.nv-island-mark { display: none; }
.nv-island :is(a, button):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 1px; border-radius: 1.25rem; }
/* The open menu lies over the page. Pushing the page down would spoil where its links land. */
@container (max-width: 43.99rem) { .nv-island[data-open] .nv-island-pill { margin-bottom: calc(-1 * var(--drop, 0px)); } }
@container (min-width: 44rem) {
  .nv-island-pill { grid-template-columns: minmax(0, auto) 1fr auto; width: fit-content; max-width: calc(100% - 1.5rem); }
  /* Over a hero it floats instead of taking up a row. */
  .nv-island:has(+ :is(.nv-hero, .nv-hsplit, .nv-reel, .nv-aperture, .nv-ctap), + main > :is(.nv-hero, .nv-hsplit, .nv-reel, .nv-aperture, .nv-ctap):first-child) .nv-island-pill { margin-bottom: -4rem; }
  .nv-island-toggle { display: none; }
  .nv-island-drop { display: block; grid-column: 2; grid-row: 1; visibility: visible; }
  .nv-island-links { flex-direction: row; overflow: visible; padding: 0 0.75rem; }
  .nv-island-links a { padding: 0.7rem 0.9rem; font-size: var(--novara-text-sm); transition: color 180ms, padding 420ms var(--novara-ease); }
  .nv-island-links li:first-child a { margin: 0; }
  .nv-island[data-small] .nv-island-links a { padding-inline: 0.6rem; }
  .nv-island-mark { display: block; position: absolute; top: 0; bottom: 0; left: 0; border-radius: 1.25rem; background: color-mix(in oklab, var(--novara-color-text) 10%, transparent); transition: transform 420ms var(--novara-ease), width 420ms var(--novara-ease), opacity 180ms; }
}
@media (prefers-reduced-motion: reduce) { .nv-island * { transition: none !important; } }`;

/** A floating bar. The highlight slides between links, it tightens once you scroll, and on a phone it unfolds into a menu. */
export function NavIsland({ brand, links, cta, current, className = "" }: NavIslandProps) {
  const [open, setOpen] = React.useState(false);
  const [small, setSmall] = React.useState(false);
  const [mark, setMark] = React.useState<{ left: number; width: number } | null>(null);
  const [drop, setDrop] = React.useState(0);
  const list = React.useRef<HTMLUListElement>(null);
  const id = React.useId();

  React.useEffect(() => {
    const read = () => setSmall(window.scrollY > 80);
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);

  const toggle = () => {
    setDrop(list.current?.scrollHeight ?? 0);
    setOpen(!open);
  };
  const aim = (event: React.SyntheticEvent<HTMLElement>) => setMark({ left: event.currentTarget.offsetLeft, width: event.currentTarget.offsetWidth });
  return (
    <header className={`nv-island ${className}`} data-open={open || undefined} data-small={small || undefined} onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <style href="nv-nav-island" precedence="novara">{css}</style>
      <div className="nv-island-pill" style={{ "--drop": `${drop}px` } as React.CSSProperties}>
        <a className="nv-island-brand" href="/">{brand}</a>
        {cta ? <a className="nv-island-cta" href={cta.href}>{cta.label}</a> : <span />}
        <button type="button" className="nv-island-toggle" aria-label="Menu" aria-expanded={open} aria-controls={id} onClick={toggle} />
        <nav className="nv-island-drop" id={id} aria-label="Main">
          <ul ref={list} className="nv-island-links" onPointerLeave={() => setMark(null)} onBlur={() => setMark(null)}>
            <span className="nv-island-mark" aria-hidden="true" style={{ width: mark?.width ?? 0, opacity: mark ? 1 : 0, transform: `translateX(${mark?.left ?? 0}px)` }} />
            {links.map((link) => (
              <li key={link.href + link.label}>
                <a href={link.href} aria-current={link.href === current ? "page" : undefined} onPointerEnter={aim} onFocus={aim} onClick={() => setOpen(false)}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
