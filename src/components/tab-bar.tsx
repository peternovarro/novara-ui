"use client";

import * as React from "react";
import { Icon, type IconName } from "./icon";

export interface TabBarProps {
  /** Three to five. Icons are names from Icon, or your own path. */
  items: readonly { label: string; href: string; icon: IconName | (string & {}); badge?: number }[];
  /** Address of the page they are on. */
  current?: string;
  label?: string;
  /** Show it on wide screens too. It is normally only for phones. */
  always?: boolean;
  /** Sits where you put it instead of at the bottom of the screen. */
  inline?: boolean;
  /** Runs when one is pressed, for apps that change page without loading. */
  onSelect?: (href: string) => void;
}

const css = `
.nv-tabbar { z-index: 90; box-sizing: border-box; width: 100%; padding: 0.375rem max(0.5rem, env(safe-area-inset-right, 0px)) calc(0.375rem + env(safe-area-inset-bottom, 0px)) max(0.5rem, env(safe-area-inset-left, 0px)); border-top: 1px solid var(--novara-color-border); background: var(--novara-color-surface); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-tabbar:not([data-inline]) { position: fixed; right: 0; bottom: 0; left: 0; }
.nv-tabbar ul { position: relative; display: grid; grid-template-columns: repeat(var(--count), 1fr); max-width: 32rem; margin: 0 auto; padding: 0; list-style: none; }
.nv-tabbar ul::before { content: ""; position: absolute; top: 0; left: calc((var(--at) + 0.5) * 100% / var(--count)); width: 3.75rem; height: 2rem; margin-left: -1.875rem; border-radius: 1rem; background: color-mix(in oklab, var(--novara-color-accent) 22%, transparent); opacity: var(--seen); transition: left 460ms var(--novara-ease); }
.nv-tabbar a { position: relative; display: grid; justify-items: center; gap: 0.25rem; min-height: 3.25rem; color: var(--novara-color-textMuted); font-size: 0.8125rem; font-weight: 600; line-height: 1.2; text-align: center; text-decoration: none; -webkit-tap-highlight-color: transparent; transition: color 200ms; }
.nv-tabbar a > span:first-child { position: relative; display: grid; place-items: center; width: 3.75rem; height: 2rem; transition: transform 260ms var(--novara-ease); }
.nv-tabbar a:active > span:first-child { transform: scale(0.86); }
.nv-tabbar a:is(:hover, [aria-current]) { color: var(--novara-color-text); }
.nv-tabbar a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -2px; border-radius: var(--novara-radius-md); }
.nv-tabbar a[aria-current] svg { stroke-width: 2.2; }
.nv-tabbar b { position: absolute; top: -0.05rem; left: calc(50% + 0.3rem); display: grid; place-items: center; box-sizing: border-box; min-width: 1.125rem; height: 1.125rem; padding: 0 0.25rem; border-radius: 0.5625rem; background: var(--novara-color-danger); color: var(--novara-color-bg); font: 700 0.6875rem/1 var(--novara-font-body); font-variant-numeric: tabular-nums lining-nums; }
@media (min-width: 48rem) { .nv-tabbar:not([data-always], [data-inline]) { display: none; } }
@media (prefers-reduced-motion: reduce) { .nv-tabbar * , .nv-tabbar ul::before { transition: none !important; } }`;

/** The bar at the bottom of a phone, under the thumb. The mark slides to wherever they go. */
export function TabBar({ items, current, label = "Main", always = false, inline = false, onSelect }: TabBarProps) {
  const at = items.findIndex((item) => item.href === current);
  return (
    <nav className="nv-tabbar" aria-label={label} data-always={always || undefined} data-inline={inline || undefined}>
      <style href="nv-tab-bar" precedence="novara">{css}</style>
      <ul style={{ "--count": items.length, "--at": Math.max(0, at), "--seen": at < 0 ? 0 : 1 } as React.CSSProperties}>
        {items.map((item) => (
          <li key={item.href}>
            <a href={item.href} aria-current={item.href === current ? "page" : undefined} aria-label={item.badge ? `${item.label}, ${item.badge} new` : undefined} onClick={(event) => { if (!onSelect) return; event.preventDefault(); onSelect(item.href); }}>
              <span><Icon name={item.icon} size={24} />{item.badge ? <b aria-hidden="true">{item.badge > 99 ? "99+" : item.badge}</b> : null}</span>
              <span>{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
