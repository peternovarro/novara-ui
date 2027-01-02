"use client";

import * as React from "react";

export interface NavBarProps {
  brand: React.ReactNode;
  links: readonly { label: string; href: string }[];
  /** The link that stands out. */
  cta?: { label: string; href: string };
  /** A number to ring. On a phone it becomes a round call button beside the menu. */
  phone?: string;
  /** Address of the page you are on. */
  current?: string;
  /** Starts see-through with white words, for standing over a photograph. */
  over?: boolean;
  /** Your router's link component. */
  linkAs?: React.ElementType;
  /** Where the brand links to. */
  homeHref?: string;
  className?: string;
}

const css = `
.nv-bar { position: sticky; z-index: 60; top: 0; container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); transition: transform 420ms var(--novara-ease), color 260ms; }
.nv-bar[data-away] { transform: translateY(-101%); }
.nv-bar[data-over] { margin-bottom: -4.5rem; }
.nv-bar[data-clear] { color: #fff; }
.nv-bar-row { position: relative; z-index: 2; display: flex; align-items: center; gap: 0.75rem; box-sizing: border-box; height: 4.5rem; padding: 0 var(--novara-gutter, 1.25rem); }
.nv-bar-row::before { content: ""; position: absolute; z-index: -1; inset: 0; border-bottom: 1px solid var(--novara-color-border); background: var(--novara-color-bg); transition: opacity 260ms; }
.nv-bar[data-clear] .nv-bar-row::before { opacity: 0; }
.nv-bar-brand { min-width: 0; margin-right: auto; color: inherit; font: var(--novara-weight-title, 400) 1.375rem/1.05 var(--novara-font-display); text-decoration: none; text-wrap: balance; }
.nv-bar-links { position: relative; display: none; margin: 0; padding: 0; list-style: none; }
.nv-bar-links a { display: flex; align-items: center; min-height: 2.75rem; padding: 0 0.875rem; color: inherit; font-size: 0.9375rem; font-weight: 600; text-decoration: none; }
.nv-bar-links::after { content: ""; position: absolute; bottom: 0.375rem; left: 0; width: 1px; height: 2px; background: currentColor; transform: translateX(var(--x, 0)) scaleX(var(--w, 0)); transform-origin: left; transition: transform 420ms var(--novara-ease); }
.nv-bar-phone { display: none; flex: none; align-items: center; gap: 0.5rem; color: inherit; font-size: 0.9375rem; font-weight: 700; font-variant-numeric: tabular-nums; text-decoration: none; white-space: nowrap; }
.nv-bar-cta { display: flex; flex: none; align-items: center; min-height: 2.75rem; padding: 0 1.125rem; border-radius: var(--novara-radius-md); background: var(--novara-color-accent); color: var(--novara-color-bg); font-size: 0.9375rem; font-weight: 700; text-decoration: none; white-space: nowrap; transition: background-color 180ms; }
.nv-bar-cta:hover { background: color-mix(in oklab, var(--novara-color-accent) 82%, var(--novara-color-text)); }
.nv-bar-round { display: grid; flex: none; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 1px solid color-mix(in oklab, currentColor 35%, transparent); border-radius: 50%; background: none; color: inherit; cursor: pointer; }
.nv-bar-round span { position: relative; width: 1rem; height: 0.5625rem; }
.nv-bar-round span::before, .nv-bar-round span::after { content: ""; position: absolute; right: 0; left: 0; height: 1.75px; background: currentColor; transition: transform 320ms var(--novara-ease); }
.nv-bar-round span::before { top: 0; }
.nv-bar-round span::after { bottom: 0; }
.nv-bar-round[aria-expanded="true"] span::before { transform: translateY(0.24rem) rotate(45deg); }
.nv-bar-round[aria-expanded="true"] span::after { transform: translateY(-0.24rem) rotate(-45deg); }
.nv-bar-panel { position: absolute; z-index: 1; inset: 4.5rem 0 auto; display: grid; grid-template-rows: 0fr; border-bottom: 1px solid transparent; background: var(--novara-color-bg); color: var(--novara-color-text); visibility: hidden; transition: grid-template-rows 420ms var(--novara-ease), visibility 420ms; }
.nv-bar-panel[data-open] { grid-template-rows: 1fr; border-color: var(--novara-color-borderStrong); box-shadow: 0 40px 60px -30px rgb(0 0 0 / 0.6); visibility: visible; }
.nv-bar-panel > div { overflow: hidden; min-height: 0; padding: 0 var(--novara-gutter, 1.25rem); }
.nv-bar-panel ul { max-height: calc(100dvh - 4.5rem); margin: 0; padding: 0.25rem 0 1.25rem; overflow-y: auto; list-style: none; }
.nv-bar-panel li + li { border-top: 1px solid var(--novara-color-border); }
.nv-bar-panel a { display: flex; align-items: center; min-height: 3.5rem; color: inherit; font: var(--novara-weight-title, 400) 1.375rem/1.2 var(--novara-font-display); text-decoration: none; }
.nv-bar-panel a[aria-current] { color: var(--novara-color-accent); }
.nv-bar :is(a, button):focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
@container (min-width: 58rem) {
  .nv-bar-links { display: flex; }
  .nv-bar-phone { display: flex; margin-left: 0.5rem; }
  .nv-bar-round, .nv-bar-panel { display: none; }
  .nv-bar-cta { margin-left: 0.5rem; }
}
@container (max-width: 24rem) { .nv-bar-cta { padding: 0 0.875rem; } }
@media (prefers-reduced-motion: reduce) { .nv-bar, .nv-bar * , .nv-bar *::before, .nv-bar *::after { transition: none !important; } }`;

const Handset = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.8a12 12 0 005.7 5.7L16 13l5 2v4a2 2 0 01-2.2 2A17 17 0 013 5.2A2 2 0 015 3z" /></svg>;

/** The everyday header. It steps aside as you read down and comes back the moment you turn round. */
export function NavBar({ brand, links, cta, phone, current, over = false, linkAs: Link = "a", homeHref = "/", className = "" }: NavBarProps) {
  const [open, setOpen] = React.useState(false);
  const [away, setAway] = React.useState(false);
  const [top, setTop] = React.useState(true);
  const root = React.useRef<HTMLElement>(null);
  const list = React.useRef<HTMLUListElement>(null);
  const toggle = React.useRef<HTMLButtonElement>(null);
  const id = React.useId();
  const tel = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "";

  React.useEffect(() => {
    let before = window.scrollY;
    const read = () => {
      const now = Math.max(0, window.scrollY);
      setTop(now < 24);
      // A few pixels of slack, so a resting thumb does not make it twitch.
      if (Math.abs(now - before) < 6) return;
      setAway(now > before && now > 160 && !root.current!.contains(document.activeElement));
      before = now;
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);
  React.useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => !root.current!.contains(event.target as Node) && setOpen(false);
    window.addEventListener("pointerdown", outside);
    return () => window.removeEventListener("pointerdown", outside);
  }, [open]);

  // The line under the links glides to whichever one you point at, then home to the page you are on.
  const rest = React.useCallback((to?: HTMLElement | null) => {
    const target = to ?? list.current?.querySelector<HTMLElement>("[aria-current]");
    list.current?.style.setProperty("--w", String(target ? target.offsetWidth - 28 : 0));
    if (target) list.current?.style.setProperty("--x", `${target.offsetLeft + 14}px`);
  }, []);
  React.useEffect(() => {
    rest();
    void document.fonts?.ready.then(() => rest());
  }, [rest, current, links]);

  return (
    <header
      ref={root}
      className={`nv-bar ${className}`}
      data-over={over || undefined}
      data-clear={(over && top && !open) || undefined}
      data-away={(away && !open) || undefined}
      onFocus={() => setAway(false)}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        toggle.current?.focus();
      }}
    >
      <style href="nv-nav-bar" precedence="novara">{css}</style>
      <div className="nv-bar-row">
        <Link className="nv-bar-brand" href={homeHref}>{brand}</Link>
        <nav aria-label="Main">
          <ul ref={list} className="nv-bar-links" onPointerLeave={() => rest()}>
            {links.map((link) => (
              <li key={link.href + link.label}>
                <Link href={link.href} aria-current={link.href === current ? "page" : undefined} onPointerEnter={(event: React.PointerEvent<HTMLElement>) => rest(event.currentTarget)}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        {phone ? <a className="nv-bar-phone" href={tel}><Handset />{phone}</a> : null}
        {cta ? <Link className="nv-bar-cta" href={cta.href}>{cta.label}</Link> : null}
        {phone ? <a className="nv-bar-round" href={tel} aria-label={`Call ${phone}`}><Handset /></a> : null}
        <button ref={toggle} type="button" className="nv-bar-round" aria-label="Menu" aria-expanded={open} aria-controls={`${id}-menu`} onClick={() => setOpen(!open)}><span /></button>
      </div>
      <nav className="nv-bar-panel" id={`${id}-menu`} aria-label="Menu" data-open={open || undefined}>
        <div>
          <ul>{links.map((link) => <li key={link.href + link.label}><Link href={link.href} aria-current={link.href === current ? "page" : undefined} onClick={() => setOpen(false)}>{link.label}</Link></li>)}</ul>
        </div>
      </nav>
    </header>
  );
}
