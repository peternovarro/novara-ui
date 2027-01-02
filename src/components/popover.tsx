"use client";

import * as React from "react";

export interface PopPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** What it opens beside. */
  anchor: React.RefObject<HTMLElement | null>;
  /** Runs on Escape, on a press anywhere else and when focus moves away. */
  onClose: (why: "escape" | "away") => void;
  align?: "start" | "end";
  /** At least as wide as the anchor. */
  match?: boolean;
  /** Never cover the anchor. It gets shorter and scrolls instead. */
  hug?: boolean;
}

export interface PopoverProps {
  /** Text or icon for the button that opens it. */
  trigger: React.ReactNode;
  /** Needed when the trigger is only an icon. */
  label?: string;
  /** A function is given close, for a button of your own that shuts it. */
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
  align?: "start" | "end";
  className?: string;
}

const css = `
.nv-popover { position: relative; display: inline-block; font-family: var(--novara-font-body); }
.nv-popover-trigger { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; box-sizing: border-box; min-width: 2.75rem; min-height: 2.75rem; padding: 0 1rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: var(--novara-color-surface); color: var(--novara-color-text); font: 600 var(--novara-text-base)/1 var(--novara-font-body); cursor: pointer; }
.nv-popover-trigger:is(:hover, [aria-expanded="true"]) { border-color: var(--novara-color-text); }
.nv-popover-trigger:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-pop { position: fixed; z-index: 80; inset: var(--top, 0) auto auto var(--left, 0); box-sizing: border-box; width: max-content; min-width: var(--wide, 0); max-width: min(24rem, calc(100vw - 1rem)); max-height: var(--room, calc(100dvh - 1rem)); overflow-y: auto; overscroll-behavior: contain; margin: 0; padding: 1.125rem; border: 1px solid var(--novara-color-borderStrong); border-radius: calc(var(--novara-radius-lg) + 4px); outline: none; background: var(--novara-color-surface); color: var(--novara-color-text); font: 500 var(--novara-text-base)/1.5 var(--novara-font-body); text-align: left; box-shadow: 0 26px 50px -24px rgb(0 0 0 / 0.7); transform-origin: 0 0; animation: nv-pop-in 260ms var(--novara-ease); }
.nv-pop[data-align="end"] { transform-origin: 100% 0; }
.nv-pop[data-up] { transform-origin: 0 100%; }
.nv-pop[data-up][data-align="end"] { transform-origin: 100% 100%; }
@keyframes nv-pop-in { from { opacity: 0; transform: scale(0.96) translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { .nv-pop { animation: none; } }`;

/** The floating part by itself, for building other things on. Draw it only while it is open. */
export function PopPanel({ anchor, onClose, align = "start", match = false, hug = false, className = "", children, ...rest }: PopPanelProps) {
  const panel = React.useRef<HTMLDivElement>(null);
  const shut = React.useRef(onClose);
  React.useEffect(() => void (shut.current = onClose));

  React.useLayoutEffect(() => {
    const box = panel.current!;
    const host = anchor.current;
    if (!host) return;
    // In the top layer nothing can cut it off, whatever it is inside. Without popover support it is simply fixed.
    if (box.showPopover) {
      box.popover = "manual";
      box.showPopover();
    }
    let up: boolean | undefined;
    const put = () => {
      const at = host.getBoundingClientRect();
      // The visual viewport is what is left once a phone keyboard is showing.
      const view = window.visualViewport;
      const top = view?.offsetTop ?? 0;
      const bottom = top + (view?.height ?? window.innerHeight);
      const wide = document.documentElement.clientWidth;
      if (match) box.style.setProperty("--wide", `${Math.min(at.width, wide - 16)}px`);
      const below = bottom - at.bottom - 14;
      const over = at.top - top - 14;
      box.style.setProperty("--room", `${bottom - top - 16}px`);
      // Once it has picked a side it stays there, or it would jump about as a list gets shorter.
      up ??= box.offsetHeight > below && over > below;
      if (hug) box.style.setProperty("--room", `${Math.max(96, up ? over : below)}px`);
      const { offsetWidth: width, offsetHeight: height } = box;
      const keep = (to: number, size: number, from: number, end: number) => `${Math.max(from + 8, Math.min(to, end - size - 8))}px`;
      box.style.setProperty("--top", keep(up ? at.top - height - 6 : at.bottom + 6, height, top, bottom));
      box.style.setProperty("--left", keep(align === "end" ? at.right - width : at.left, width, 0, wide));
      box.toggleAttribute("data-up", up);
    };
    const again = () => {
      up = undefined;
      put();
    };
    put();
    const outside = (target: EventTarget | null) => target instanceof Node && !box.contains(target) && !host.contains(target);
    const press = (event: PointerEvent) => outside(event.target) && shut.current("away");
    const focus = (event: FocusEvent) => outside(event.target) && shut.current("away");
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Only this closes, not the dialog it may be sitting in.
      event.preventDefault();
      event.stopPropagation();
      shut.current("escape");
    };
    const size = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(put);
    size?.observe(box);
    document.addEventListener("pointerdown", press, true);
    document.addEventListener("focusin", focus);
    document.addEventListener("keydown", key, true);
    window.addEventListener("scroll", put, { passive: true, capture: true });
    window.addEventListener("resize", again);
    window.visualViewport?.addEventListener("resize", again);
    window.visualViewport?.addEventListener("scroll", put);
    return () => {
      size?.disconnect();
      document.removeEventListener("pointerdown", press, true);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("keydown", key, true);
      window.removeEventListener("scroll", put, { capture: true });
      window.removeEventListener("resize", again);
      window.visualViewport?.removeEventListener("resize", again);
      window.visualViewport?.removeEventListener("scroll", put);
    };
  }, [anchor, align, match, hug]);

  return (
    <div {...rest} ref={panel} className={`nv-pop ${className}`} data-align={align}>
      <style href="nv-popover" precedence="novara">{css}</style>
      {children}
    </div>
  );
}

/** A small panel beside the button that opened it. It finds room for itself and gives focus back when it shuts. */
export function Popover({ trigger, label, children, align = "start", className = "" }: PopoverProps) {
  const [open, setOpen] = React.useState(false);
  const button = React.useRef<HTMLButtonElement>(null);
  const body = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  React.useEffect(() => {
    if (!open) return;
    const first = body.current?.querySelector<HTMLElement>("input, select, textarea, button, a[href], [tabindex]");
    (first ?? body.current?.parentElement)?.focus({ preventScroll: true });
  }, [open]);
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  return (
    <div className={`nv-popover ${className}`}>
      <style href="nv-popover" precedence="novara">{css}</style>
      <button ref={button} type="button" className="nv-popover-trigger" aria-label={label} aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>{trigger}</button>
      {open ? (
        <PopPanel id={id} anchor={button} align={align} role="dialog" aria-label={label ?? (typeof trigger === "string" ? trigger : undefined)} tabIndex={-1} onClose={(why) => (why === "escape" ? close() : setOpen(false))}>
          <div ref={body}>{typeof children === "function" ? children(close) : children}</div>
        </PopPanel>
      ) : null}
    </div>
  );
}
