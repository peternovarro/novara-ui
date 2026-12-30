"use client";

import * as React from "react";

export interface DockItem {
  label: string;
  icon: React.ReactNode;
  href?: string;
  onSelect?: () => void;
}

export interface DockProps {
  items: readonly DockItem[];
  /** Label of the current item. */
  current?: string;
  /** Names the bar for screen readers. */
  label?: string;
  className?: string;
}

const css = `
.nv-dock { display: flex; align-items: flex-end; width: fit-content; max-width: 100%; box-sizing: border-box; height: 4rem; margin: 0; padding: 0 0.5rem 0.5rem; border: 1px solid var(--novara-color-borderStrong); border-radius: 1.25rem; background: color-mix(in oklab, var(--novara-color-surface) 88%, transparent); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); list-style: none; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.nv-dock li { flex: none; width: calc(3.25rem * var(--grow, 1)); transition: width 140ms ease-out; }
.nv-dock-item { position: relative; display: grid; place-items: center; box-sizing: border-box; width: calc(100% - 0.5rem); aspect-ratio: 1; margin: 0 auto; padding: 0; border: 0; border-radius: 28%; background: color-mix(in oklab, var(--novara-color-text) 10%, transparent); color: var(--novara-color-text); cursor: pointer; }
.nv-dock-item > svg { width: 48%; height: 48%; pointer-events: none; }
.nv-dock-item[aria-current] { background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-dock-item:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-dock-label { position: absolute; bottom: calc(100% + 0.625rem); left: 50%; padding: 0.375rem 0.625rem; border-radius: 6px; background: var(--novara-color-text); color: var(--novara-color-bg); font: 700 var(--novara-text-xs)/1.2 var(--novara-font-body); white-space: nowrap; opacity: 0; transform: translate(-50%, 6px); transition: opacity 120ms, transform 240ms var(--novara-ease); pointer-events: none; }
:is(.nv-dock-item:focus-visible, li[data-near] .nv-dock-item) .nv-dock-label { opacity: 1; transform: translate(-50%, 0); }
@media (prefers-reduced-motion: reduce) { .nv-dock li { width: 3.25rem; transition: none; } .nv-dock-label { transition: none; } }`;

/** Icons swell under the pointer. On a phone, slide a thumb along it and let go on the one you want. */
export function Dock({ items, current, label = "Dock", className = "" }: DockProps) {
  const [x, setX] = React.useState<number | null>(null);
  const list = React.useRef<HTMLUListElement>(null);
  // Where each icon sits before anything grows, so the maths does not chase its own result.
  const slot = (index: number) => 8 + 52 * index + 26;
  const near = x === null ? -1 : Math.min(items.length - 1, Math.max(0, Math.floor((x - 8) / 52)));

  const track = (event: React.PointerEvent) => {
    const rect = list.current!.getBoundingClientRect();
    const rest = 16 + 52 * items.length;
    // Undo the growth to get back to resting coordinates.
    setX(((event.clientX - rect.left) / rect.width) * rest);
  };
  const choose = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse") return;
    const target = list.current?.children[near]?.querySelector<HTMLElement>(".nv-dock-item");
    if (target && !target.contains(event.target as Node)) target.click();
    setX(null);
  };

  return (
    <nav aria-label={label} className={className}>
      <style href="nv-dock" precedence="novara">{css}</style>
      <ul ref={list} className="nv-dock" onPointerMove={track} onPointerDown={track} onPointerUp={choose} onPointerCancel={() => setX(null)} onPointerLeave={(event) => event.pointerType === "mouse" && setX(null)}>
        {items.map((item, index) => {
          const reach = x === null ? 0 : Math.max(0, 1 - Math.abs(x - slot(index)) / 120);
          const body = <>{item.icon}<span className="nv-dock-label">{item.label}</span></>;
          const shared = { className: "nv-dock-item", "aria-label": item.label, "aria-current": item.label === current ? ("page" as const) : undefined, draggable: false };
          return (
            <li key={item.label} data-near={index === near || undefined} style={{ "--grow": 1 + 0.55 * reach * reach * (3 - 2 * reach) } as React.CSSProperties}>
              {item.href ? <a {...shared} href={item.href} onClick={item.onSelect}>{body}</a> : <button type="button" {...shared} onClick={item.onSelect}>{body}</button>}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
