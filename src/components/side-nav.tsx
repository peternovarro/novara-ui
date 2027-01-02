"use client";

import * as React from "react";
import { Icon, type IconName } from "./icon";

export interface SideNavProps {
  brand: string;
  /** Leave title out of the first group if it needs none. Icons are names from Icon, or your own path. */
  groups: readonly { title?: string; items: readonly { label: string; href: string; icon: IconName | (string & {}); badge?: string | number }[] }[];
  /** Address of the page they are on. */
  current?: string;
  /** Pinned to the bottom, such as the account. */
  foot?: { label: string; text?: string; href: string; image?: string };
  /** Remembers whether it was folded, under this name. */
  storageKey?: string;
  /** Runs when one is pressed, for apps that change page without loading. */
  onSelect?: (href: string) => void;
}

const css = `
.nv-side { --wide: 16rem; box-sizing: border-box; width: 100%; background: var(--novara-color-surface); color: var(--novara-color-text); font: 500 1rem/1.4 var(--novara-font-body); }
.nv-side-top { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; min-height: 3.75rem; padding: 0 0.625rem 0 1.125rem; border-bottom: 1px solid var(--novara-color-border); }
.nv-side-brand { overflow: hidden; font: var(--novara-weight-title, 400) 1.375rem/1.2 var(--novara-font-display); white-space: nowrap; }
.nv-side-top button { flex: none; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 0; border-radius: var(--novara-radius-md); background: none; color: inherit; cursor: pointer; }
.nv-side-top button:hover { background: color-mix(in oklab, currentColor 9%, transparent); }
.nv-side :focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -2px; }
.nv-side-body { display: none; flex-direction: column; gap: 1.25rem; padding: 0.875rem 0.625rem; border-bottom: 1px solid var(--novara-color-border); }
.nv-side[data-open] .nv-side-body { display: flex; }
.nv-side-title { margin: 0 0 0.375rem; padding: 0 0.625rem; overflow: hidden; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 600; white-space: nowrap; }
.nv-side ul { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
.nv-side-item { position: relative; display: flex; align-items: center; gap: 0.75rem; box-sizing: border-box; min-height: 2.75rem; padding: 0 0.75rem; border-radius: var(--novara-radius-md); color: inherit; font-weight: 600; text-decoration: none; white-space: nowrap; transition: background-color 160ms; }
.nv-side-item:hover { background: color-mix(in oklab, currentColor 7%, transparent); }
.nv-side-item[aria-current] { background: color-mix(in oklab, var(--novara-color-accent) 20%, transparent); }
.nv-side-item > svg { flex: none; }
.nv-side-item > span { flex: 1; overflow: hidden; text-overflow: ellipsis; }
.nv-side-item > b { flex: none; min-width: 1.5rem; padding: 0.125rem 0.375rem; border-radius: 1rem; background: color-mix(in oklab, currentColor 13%, transparent); box-sizing: border-box; font-size: 0.8125rem; font-weight: 700; text-align: center; font-variant-numeric: tabular-nums lining-nums; }
.nv-side-foot { margin-top: auto; padding-top: 0.625rem; border-top: 1px solid var(--novara-color-border); }
.nv-side-foot .nv-side-item { min-height: 3.5rem; padding: 0 0.5rem; }
.nv-side-foot img, .nv-side-foot i { flex: none; display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 50%; object-fit: cover; background: var(--novara-color-accent); color: var(--novara-color-bg); font-style: normal; font-weight: 700; }
.nv-side-foot small { display: block; overflow: hidden; color: var(--novara-color-textMuted); font-size: 0.8125rem; font-weight: 500; text-overflow: ellipsis; }
.nv-side-fold { display: none !important; }
@media (min-width: 48rem) {
  .nv-side { display: flex; flex-direction: column; width: var(--wide); height: 100%; min-height: 100%; border-right: 1px solid var(--novara-color-border); transition: width 380ms var(--novara-ease); }
  .nv-side-top, .nv-side-body { border-bottom: 0; }
  .nv-side-body { display: flex; flex: 1; min-height: 0; overflow: hidden auto; }
  .nv-side-menu { display: none !important; }
  .nv-side-fold { display: grid !important; }
  .nv-side-fold svg { transition: transform 380ms var(--novara-ease); }
  .nv-side[data-folded] { width: 4rem; }
  .nv-side[data-folded] .nv-side-body { overflow: visible; }
  .nv-side[data-folded] .nv-side-brand { display: none; }
  .nv-side[data-folded] .nv-side-fold svg { transform: rotate(180deg); }
  .nv-side[data-folded] .nv-side-title { visibility: hidden; height: 0; margin: 0; border-top: 1px solid var(--novara-color-border); visibility: visible; color: transparent; }
  .nv-side[data-folded] .nv-side-item > :is(span, b) { position: absolute; z-index: 5; left: calc(100% + 0.625rem); flex: none; padding: 0.5rem 0.75rem; border-radius: var(--novara-radius-md); background: var(--novara-color-text); color: var(--novara-color-bg); font-size: var(--novara-text-sm); opacity: 0; transform: translateX(-0.375rem); transition: opacity 140ms, transform 220ms var(--novara-ease); pointer-events: none; }
  .nv-side[data-folded] .nv-side-item:is(:hover, :focus-visible) > span { opacity: 1; transform: none; }
  .nv-side[data-folded] .nv-side-item > b { top: 0.3rem; left: auto; right: 0.3rem; min-width: 0; width: 0.5rem; height: 0.5rem; padding: 0; overflow: hidden; background: var(--novara-color-danger); color: transparent; opacity: 1; transform: none; }
  .nv-side[data-folded] .nv-side-foot .nv-side-item { padding: 0 0.25rem; }
}
@media (prefers-reduced-motion: reduce) { .nv-side, .nv-side * { transition: none !important; } }`;

/** A side menu for apps. It folds down to its icons when they want the room, and becomes a drop-down on a phone. */
export function SideNav({ brand, groups, current, foot, storageKey = "novara-side", onSelect }: SideNavProps) {
  const [folded, setFolded] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const body = React.useId();
  const menu = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    try {
      setFolded(localStorage.getItem(storageKey) === "folded");
    } catch { /* Storage can be blocked. Then it simply forgets. */ }
  }, [storageKey]);
  const fold = () => {
    setFolded(!folded);
    try {
      localStorage.setItem(storageKey, folded ? "open" : "folded");
    } catch { /* As above. */ }
  };
  const choose = (href: string) => (event: React.MouseEvent) => {
    setOpen(false);
    if (!onSelect) return;
    event.preventDefault();
    onSelect(href);
  };
  return (
    <nav className="nv-side" aria-label={brand} data-folded={folded || undefined} data-open={open || undefined} onKeyDown={(event) => { if (event.key !== "Escape" || !open) return; setOpen(false); menu.current?.focus(); }}>
      <style href="nv-side-nav" precedence="novara">{css}</style>
      <div className="nv-side-top">
        <span className="nv-side-brand">{brand}</span>
        <button type="button" className="nv-side-fold" aria-label={folded ? "Open the menu" : "Fold the menu"} aria-expanded={!folded} aria-controls={body} onClick={fold}><Icon name="M4.5 5h15v14h-15zM9.5 5v14M15.5 9.5L13 12l2.5 2.5" size={22} /></button>
        <button ref={menu} type="button" className="nv-side-menu" aria-label="Menu" aria-expanded={open} aria-controls={body} onClick={() => setOpen(!open)}><Icon name={open ? "close" : "menu"} size={24} /></button>
      </div>
      <div className="nv-side-body" id={body}>
        {groups.map((group, index) => (
          <div key={group.title ?? index}>
            {group.title ? <p className="nv-side-title">{group.title}</p> : null}
            <ul>{group.items.map((item) => (
              <li key={item.href}><a className="nv-side-item" href={item.href} aria-current={item.href === current ? "page" : undefined} onClick={choose(item.href)}><Icon name={item.icon} size={22} /><span>{item.label}</span>{item.badge ? <b>{item.badge}</b> : null}</a></li>
            ))}</ul>
          </div>
        ))}
        {foot ? <div className="nv-side-foot"><a className="nv-side-item" href={foot.href} onClick={choose(foot.href)}>{foot.image ? <img src={foot.image} alt="" /> : <i aria-hidden="true">{foot.label.slice(0, 1)}</i>}<span>{foot.label}{foot.text ? <small>{foot.text}</small> : null}</span></a></div> : null}
      </div>
    </nav>
  );
}
