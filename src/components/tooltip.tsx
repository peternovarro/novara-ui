"use client";

import * as React from "react";

export interface TooltipProps {
  content: string;
  /** One focusable element, such as a button or link. */
  children: React.ReactElement<{ "aria-describedby"?: string }>;
  side?: "top" | "bottom";
  /** Milliseconds of hovering before it opens. Keyboard focus opens it at once. */
  delay?: number;
}

const css = `
.nv-tooltip { position: relative; display: inline-flex; }
.nv-tooltip-bubble { position: absolute; z-index: 50; left: 50%; bottom: 100%; width: max-content; max-width: 16rem; padding-bottom: 0.625rem; opacity: 0; visibility: hidden; transform: translate(-50%, 6px); transition: opacity 160ms, transform 320ms var(--novara-ease), visibility 160ms; }
.nv-tooltip-bubble span { position: relative; display: block; padding: 0.5rem 0.75rem; border-radius: 6px; background: var(--novara-color-text); color: var(--novara-color-bg); font: 600 var(--novara-text-sm)/1.4 var(--novara-font-body); }
.nv-tooltip-bubble span::after { content: ""; position: absolute; left: 50%; bottom: -4px; width: 9px; height: 9px; margin-left: -4.5px; background: inherit; transform: rotate(45deg); }
.nv-tooltip[data-side="bottom"] .nv-tooltip-bubble { top: 100%; bottom: auto; padding: 0.625rem 0 0; transform: translate(-50%, -6px); }
.nv-tooltip[data-side="bottom"] .nv-tooltip-bubble span::after { top: -4px; bottom: auto; }
.nv-tooltip[data-open] .nv-tooltip-bubble { opacity: 1; visibility: visible; transform: translate(-50%, 0); }
@media (prefers-reduced-motion: reduce) { .nv-tooltip-bubble { transition: none; } }`;

export function Tooltip({ content, children, side = "top", delay = 250 }: TooltipProps) {
  const [open, setOpen] = React.useState(false);
  const timer = React.useRef(0);
  const host = React.useRef<HTMLSpanElement>(null);
  const id = React.useId();
  const show = (wait: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), wait);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  React.useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => !host.current?.contains(event.target as Node) && setOpen(false);
    window.addEventListener("pointerdown", away);
    return () => window.removeEventListener("pointerdown", away);
  }, [open]);

  return (
    <span
      ref={host}
      className="nv-tooltip"
      data-side={side}
      data-open={open || undefined}
      onPointerEnter={(event) => event.pointerType === "mouse" && show(delay)}
      onPointerLeave={(event) => event.pointerType === "mouse" && hide()}
      // Touch has no hover, so a tap opens it and a tap elsewhere closes it.
      onPointerUp={(event) => event.pointerType === "touch" && show(0)}
      onFocus={() => show(0)}
      onBlur={hide}
      onKeyDown={(event) => event.key === "Escape" && hide()}
    >
      <style href="nv-tooltip" precedence="novara">{css}</style>
      {React.cloneElement(children, { "aria-describedby": id })}
      <span className="nv-tooltip-bubble" role="tooltip" id={id}><span>{content}</span></span>
    </span>
  );
}
