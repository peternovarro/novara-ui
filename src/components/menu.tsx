"use client";

import * as React from "react";

export interface MenuItem {
  label: string;
  onSelect?: () => void;
  href?: string;
  /** Small text on the right, such as a shortcut. */
  hint?: string;
  tone?: "default" | "danger";
  disabled?: boolean;
  /** Draw a line above this item. */
  divided?: boolean;
}

export interface MenuProps {
  /** Text or icon for the button that opens it. */
  trigger: React.ReactNode;
  /** Needed when the trigger is only an icon. */
  label?: string;
  items: readonly MenuItem[];
  align?: "start" | "end";
  className?: string;
}

const css = `
.nv-menu { position: relative; display: inline-block; font-family: var(--novara-font-body); }
.nv-menu-trigger { display: inline-flex; align-items: center; gap: 0.5rem; box-sizing: border-box; min-width: 2.75rem; min-height: 2.75rem; justify-content: center; padding: 0 0.875rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: var(--novara-color-surface); color: var(--novara-color-text); font: 600 var(--novara-text-base)/1 var(--novara-font-body); cursor: pointer; }
.nv-menu-trigger:is(:hover, [aria-expanded="true"]) { border-color: var(--novara-color-text); }
.nv-menu-trigger:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-menu-list { position: fixed; z-index: 80; inset: var(--top, 0) auto auto var(--left, 0); box-sizing: border-box; min-width: 13rem; max-width: calc(100vw - 1rem); max-height: calc(100dvh - 1rem); overflow-y: auto; overscroll-behavior: contain; margin: 0; padding: 0.375rem; border: 1px solid var(--novara-color-borderStrong); border-radius: calc(var(--novara-radius-lg) + 4px); outline: none; background: var(--novara-color-surface); color: var(--novara-color-text); box-shadow: 0 26px 50px -24px rgb(0 0 0 / 0.7); transform-origin: 0 0; animation: nv-menu-in 260ms var(--novara-ease); }
.nv-menu-list[data-align="end"] { transform-origin: 100% 0; }
.nv-menu-list[data-up] { transform-origin: 0 100%; }
.nv-menu-list[data-up][data-align="end"] { transform-origin: 100% 100%; }
.nv-menu-item { display: flex; justify-content: space-between; align-items: center; gap: 1.5rem; box-sizing: border-box; width: 100%; min-height: 2.5rem; padding: 0 0.75rem; border: 0; border-radius: var(--novara-radius-sm); outline: none; background: none; color: inherit; font: 600 var(--novara-text-sm)/1.2 var(--novara-font-body); text-align: left; text-decoration: none; white-space: nowrap; cursor: pointer; }
.nv-menu-item:focus { background: color-mix(in oklab, currentColor 12%, transparent); }
.nv-menu-item[data-tone="danger"] { color: var(--novara-color-danger); }
.nv-menu-item[aria-disabled] { opacity: 0.4; cursor: default; }
.nv-menu-item small { font-size: var(--novara-text-xs); opacity: 0.7; }
.nv-menu-line { height: 1px; margin: 0.375rem 0.75rem; background: var(--novara-color-border); }
@media (pointer: coarse) { .nv-menu-item { min-height: 2.875rem; font-size: var(--novara-text-base); } }
@keyframes nv-menu-in { from { opacity: 0; transform: scale(0.94) translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { .nv-menu-list { animation: none; } }`;

/** A drop-down of actions. Arrow keys move, letters jump, and it opens upwards when there is no room below. */
export function Menu({ trigger, label, items, align = "start", className = "" }: MenuProps) {
  const [open, setOpen] = React.useState<false | "first" | "last">(false);
  const [up, setUp] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  const options = () => [...(list.current?.querySelectorAll<HTMLElement>(".nv-menu-item:not([aria-disabled])") ?? [])];

  React.useLayoutEffect(() => {
    if (!open) return;
    const panel = list.current!;
    const anchor = button.current!;
    // In the top layer nothing can cut it off, whatever it is inside. Without popover support it is simply fixed.
    if (panel.showPopover) {
      panel.popover = "manual";
      panel.showPopover();
    }
    const put = () => {
      const box = anchor.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = panel;
      const above = box.bottom + height + 14 > window.innerHeight && box.top > window.innerHeight - box.bottom;
      const keep = (at: number, size: number, room: number) => `${Math.max(8, Math.min(at, room - size - 8))}px`;
      panel.style.setProperty("--top", keep(above ? box.top - height - 6 : box.bottom + 6, height, window.innerHeight));
      panel.style.setProperty("--left", keep(align === "end" ? box.right - width : box.left, width, document.documentElement.clientWidth));
      setUp(above);
    };
    put();
    options().at(open === "last" ? -1 : 0)?.focus({ preventScroll: true });
    const away = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setOpen(false);
    window.addEventListener("pointerdown", away);
    window.addEventListener("resize", put);
    window.addEventListener("scroll", put, { passive: true, capture: true });
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("resize", put);
      window.removeEventListener("scroll", put, { capture: true });
    };
  }, [open, align]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const all = options();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: (at + 1) % all.length, ArrowUp: (at - 1 + all.length) % all.length, Home: 0, End: all.length - 1 }[event.key];
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
    } else if (event.key === "Tab") setOpen(false);
    else if (to !== undefined) {
      event.preventDefault();
      all[to]?.focus();
    } else if (event.key.length === 1 && /\S/.test(event.key)) {
      const order = [...all.slice(at + 1), ...all.slice(0, at + 1)];
      order.find((item) => item.textContent?.trim().toLowerCase().startsWith(event.key.toLowerCase()))?.focus();
    }
  };
  return (
    <div ref={root} className={`nv-menu ${className}`}>
      <style href="nv-menu" precedence="novara">{css}</style>
      <button
        ref={button}
        type="button"
        className="nv-menu-trigger"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={!!open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(open ? false : "first")}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          setOpen(event.key === "ArrowUp" ? "last" : "first");
        }}
      >
        {trigger}
      </button>
      {open ? (
        <div ref={list} id={id} className="nv-menu-list" role="menu" aria-label={label ?? (typeof trigger === "string" ? trigger : undefined)} data-align={align} data-up={up || undefined} onKeyDown={onKeyDown}>
          {items.map((item) => {
            const shared = {
              className: "nv-menu-item", role: "menuitem", tabIndex: -1, "data-tone": item.tone, "aria-disabled": item.disabled || undefined,
              onPointerMove: (event: React.PointerEvent<HTMLElement>) => event.pointerType === "mouse" && !item.disabled && event.currentTarget.focus({ preventScroll: true }),
              onClick: () => {
                if (item.disabled) return;
                close();
                item.onSelect?.();
              },
            };
            const body = <>{item.label}{item.hint ? <small>{item.hint}</small> : null}</>;
            return (
              <React.Fragment key={item.label}>
                {item.divided ? <div className="nv-menu-line" role="separator" /> : null}
                {item.href && !item.disabled ? <a {...shared} href={item.href}>{body}</a> : <button type="button" {...shared}>{body}</button>}
              </React.Fragment>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
