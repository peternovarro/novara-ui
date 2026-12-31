"use client";

import * as React from "react";

export interface MegaLink {
  label: string;
  href: string;
  /** A few words under the link. */
  note?: string;
}

export interface MegaItem {
  label: string;
  /** Makes it a plain link. Leave it out and give columns for a panel. */
  href?: string;
  columns?: readonly { title?: string; links: readonly MegaLink[] }[];
  /** A picture link at the end of the panel. */
  feature?: { src: string; alt: string; title: string; href: string };
}

export interface NavMegaProps {
  brand: React.ReactNode;
  items: readonly MegaItem[];
  /** Anything for the right-hand end, such as a search or a call to action. */
  children?: React.ReactNode;
  /** Your router's link component. */
  linkAs?: React.ElementType;
  /** Where the brand links to. */
  homeHref?: string;
  className?: string;
}

const css = `
.nv-mega { position: sticky; z-index: 60; top: 0; container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-mega-bar { position: relative; z-index: 2; display: flex; align-items: center; gap: 0.5rem; box-sizing: border-box; height: 4rem; padding: 0 var(--novara-gutter, 1.25rem); border-bottom: 1px solid var(--novara-color-border); background: var(--novara-color-bg); }
.nv-mega-brand { display: flex; align-items: center; gap: 0.5rem; margin-right: 1rem; color: inherit; min-width: 0; font: var(--novara-weight-title, 400) 1.25rem/1.05 var(--novara-font-display); text-decoration: none; text-wrap: balance; }
.nv-mega-items { display: none; margin: 0; padding: 0; list-style: none; }
.nv-mega-item { display: flex; align-items: center; gap: 0.375rem; min-height: 2.5rem; padding: 0 0.75rem; border: 0; border-radius: var(--novara-radius-md); background: none; color: inherit; font: 600 var(--novara-text-sm)/1 var(--novara-font-body); text-decoration: none; cursor: pointer; }
.nv-mega-item:is(:hover, [aria-expanded="true"]) { background: var(--novara-color-surface); }
.nv-mega-item svg { transition: transform 320ms var(--novara-ease); }
.nv-mega-item[aria-expanded="true"] svg { transform: rotate(180deg); }
.nv-mega-end { display: flex; align-items: center; gap: 0.5rem; min-width: min-content; margin-left: auto; }
.nv-mega-toggle { position: relative; flex: none; width: 2.75rem; height: 2.75rem; margin-right: -0.7rem; padding: 0; border: 0; background: none; color: inherit; cursor: pointer; }
.nv-mega-toggle::before, .nv-mega-toggle::after { content: ""; position: absolute; left: 0.7rem; right: 0.7rem; top: calc(50% - 1px); height: 1.75px; background: currentColor; transform: translateY(-3.5px); transition: transform 320ms var(--novara-ease); }
.nv-mega-toggle::after { transform: translateY(3.5px); }
.nv-mega-toggle[aria-expanded="true"]::before { transform: rotate(45deg); }
.nv-mega-toggle[aria-expanded="true"]::after { transform: rotate(-45deg); }
.nv-mega-panel { position: absolute; z-index: 1; inset: 4rem 0 auto; height: 0; overflow: hidden; border-bottom: 0 solid var(--novara-color-borderStrong); background: var(--novara-color-bg); box-shadow: 0 40px 60px -40px rgb(0 0 0 / 0.55); visibility: hidden; transition: height 460ms var(--novara-ease), visibility 460ms; }
.nv-mega-panel[data-open] { border-bottom-width: 1px; visibility: visible; }
.nv-mega-inner { display: grid; gap: 2rem; box-sizing: border-box; padding: 1.75rem var(--novara-gutter, 1.25rem) 2rem; animation: nv-mega-in 420ms var(--novara-ease); }
.nv-mega-columns { display: grid; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); align-content: start; gap: 2rem clamp(1.5rem, 3cqw, 3rem); }
.nv-mega-title { margin: 0 0 0.625rem; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 600; }
.nv-mega-columns ul, .nv-mega-sheet ul { display: grid; gap: 0.125rem; margin: 0; padding: 0; list-style: none; }
.nv-mega-link { display: block; padding: 0.375rem 0; color: inherit; font-weight: 600; text-decoration: none; }
.nv-mega-link small { display: block; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 500; line-height: 1.45; }
.nv-mega-link:hover { color: var(--novara-color-accent); }
.nv-mega-feature { position: relative; display: block; overflow: hidden; min-height: 13rem; border-radius: var(--novara-radius-lg); color: #fff; text-decoration: none; }
.nv-mega-feature img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 900ms var(--novara-ease); }
.nv-mega-feature:hover img { transform: scale(1.05); }
.nv-mega-feature span { position: absolute; inset: auto 0 0; padding: 2.5rem 1rem 0.875rem; background: linear-gradient(transparent, rgb(0 0 0 / 0.75)); font-weight: 700; }
.nv-mega-sheet { position: absolute; z-index: 1; inset: 4rem 0 auto; max-height: calc(100dvh - 4rem); overflow-y: auto; overscroll-behavior: contain; box-sizing: border-box; padding: 0.5rem var(--novara-gutter, 1.25rem) calc(1.5rem + env(safe-area-inset-bottom, 0px)); border-bottom: 1px solid var(--novara-color-borderStrong); background: var(--novara-color-bg); box-shadow: 0 40px 60px -30px rgb(0 0 0 / 0.6); clip-path: inset(0 0 100% 0); visibility: hidden; transition: clip-path 420ms var(--novara-ease), visibility 420ms; }
.nv-mega-sheet[data-open] { clip-path: inset(0 0 -5rem 0); visibility: visible; }
.nv-mega-sheet details, .nv-mega-sheet > .nv-mega-link { border-bottom: 1px solid var(--novara-color-border); }
.nv-mega-sheet summary, .nv-mega-sheet > .nv-mega-link { display: flex; justify-content: space-between; align-items: center; min-height: 3.5rem; padding: 0; font: var(--novara-weight-title, 400) 1.375rem/1.2 var(--novara-font-display); list-style: none; cursor: pointer; }
.nv-mega-sheet summary::-webkit-details-marker { display: none; }
.nv-mega-sheet details[open] summary svg { transform: rotate(180deg); }
.nv-mega-sheet details > div { padding-bottom: 1rem; }
.nv-mega-sheet details .nv-mega-link { padding: 0.55rem 0; }
.nv-mega :is(a, button, summary):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@keyframes nv-mega-in { from { opacity: 0; transform: translateY(8px); } }
@container (min-width: 56rem) {
  .nv-mega-items { display: flex; }
  .nv-mega-toggle, .nv-mega-sheet { display: none; }
  .nv-mega-inner:has(.nv-mega-feature) { grid-template-columns: 1fr minmax(14rem, 20rem); }
}
@container (max-width: 55.99rem) { .nv-mega-panel { display: none; } }
@media (prefers-reduced-motion: reduce) { .nv-mega * { transition: none !important; animation: none !important; } }`;

const Chevron = () => <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M1 1l4 4 4-4" /></svg>;

/** One panel serves every item and changes height as you move between them. On a phone it becomes a sheet with folding groups. */
export function NavMega({ brand, items, children, linkAs: Link = "a", homeHref = "/", className = "" }: NavMegaProps) {
  const [active, setActive] = React.useState(-1);
  const [sheet, setSheet] = React.useState(false);
  const [height, setHeight] = React.useState(0);
  const root = React.useRef<HTMLElement>(null);
  const inner = React.useRef<HTMLDivElement>(null);
  const timer = React.useRef(0);
  const id = React.useId();
  const item = items[active];

  React.useEffect(() => {
    if (active < 0) return setHeight(0);
    setHeight(inner.current?.offsetHeight ?? 0);
  }, [active]);
  React.useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (root.current?.contains(event.target as Node)) return;
      setActive(-1);
      setSheet(false);
    };
    window.addEventListener("pointerdown", outside);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener("pointerdown", outside);
    };
  }, []);

  // A short wait means crossing the bar on the way to somewhere else does not open anything.
  const hover = (event: React.PointerEvent, index: number, wait: number) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setActive(index), wait);
  };
  const close = () => {
    window.clearTimeout(timer.current);
    setActive(-1);
    setSheet(false);
  };
  const links = (list: readonly MegaLink[]) => (
    <ul>{list.map((link) => <li key={link.href + link.label}><Link className="nv-mega-link" href={link.href} onClick={close}>{link.label}{link.note ? <small>{link.note}</small> : null}</Link></li>)}</ul>
  );

  return (
    <header
      ref={root}
      className={`nv-mega ${className}`}
      onPointerLeave={(event) => hover(event, -1, 220)}
      onKeyDown={(event) => event.key === "Escape" && close()}
      onBlur={(event) => event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && close()}
    >
      <style href="nv-nav-mega" precedence="novara">{css}</style>
      <div className="nv-mega-bar">
        <Link className="nv-mega-brand" href={homeHref} onClick={close}>{brand}</Link>
        <nav aria-label="Main">
          <ul className="nv-mega-items">
            {items.map((entry, index) => (
              <li key={entry.label}>
                {entry.columns ? (
                  <button type="button" className="nv-mega-item" aria-expanded={active === index} aria-controls={`${id}-panel`} onPointerEnter={(event) => hover(event, index, active < 0 ? 90 : 0)} onClick={() => { window.clearTimeout(timer.current); setActive(active === index ? -1 : index); }}>
                    {entry.label}<Chevron />
                  </button>
                ) : (
                  <Link className="nv-mega-item" href={entry.href ?? "/"} onPointerEnter={(event: React.PointerEvent) => hover(event, -1, 90)} onClick={close}>{entry.label}</Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="nv-mega-end">
          {children}
          <button type="button" className="nv-mega-toggle" aria-label="Menu" aria-expanded={sheet} aria-controls={`${id}-sheet`} onClick={() => setSheet(!sheet)} />
        </div>
      </div>
      <div className="nv-mega-panel" id={`${id}-panel`} data-open={item ? true : undefined} style={{ height }} onPointerEnter={(event) => hover(event, active, 0)}>
        {item?.columns ? (
          <div ref={inner} key={active} className="nv-mega-inner">
            <div className="nv-mega-columns">
              {item.columns.map((column, index) => <div key={column.title ?? index}>{column.title ? <p className="nv-mega-title">{column.title}</p> : null}{links(column.links)}</div>)}
            </div>
            {item.feature ? <Link className="nv-mega-feature" href={item.feature.href} onClick={close}><img src={item.feature.src} alt={item.feature.alt} /><span>{item.feature.title}</span></Link> : null}
          </div>
        ) : null}
      </div>
      <nav className="nv-mega-sheet" id={`${id}-sheet`} aria-label="Menu" data-open={sheet || undefined}>
        {items.map((entry) => entry.columns ? (
          <details key={entry.label} name={`${id}-group`}>
            <summary>{entry.label}<Chevron /></summary>
            <div>{entry.columns.map((column, index) => <div key={column.title ?? index}>{column.title && entry.columns!.length > 1 ? <p className="nv-mega-title" style={{ margin: "0.75rem 0 0.25rem" }}>{column.title}</p> : null}{links(column.links)}</div>)}</div>
          </details>
        ) : <Link key={entry.label} className="nv-mega-link" href={entry.href ?? "/"} onClick={close}>{entry.label}</Link>)}
      </nav>
    </header>
  );
}
