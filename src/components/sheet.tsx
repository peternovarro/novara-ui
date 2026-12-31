"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}

const css = `
.nv-sheet-overlay { position: fixed; inset: 0; z-index: 100; background: rgb(4 7 12 / 0.6); animation: nv-sheet-fade 240ms; transition: opacity 260ms; }
.nv-sheet-overlay[data-leaving] { opacity: 0; }
.nv-sheet { position: absolute; right: 0; bottom: 0; left: 0; display: flex; flex-direction: column; box-sizing: border-box; max-height: calc(100dvh - 3rem); border: 1px solid var(--novara-color-borderStrong); border-bottom: 0; border-radius: 1.25rem 1.25rem 0 0; outline: none; background: var(--novara-color-surface); color: var(--novara-color-text); font-family: var(--novara-font-body); line-height: 1.6; box-shadow: 0 -30px 60px -30px rgb(0 0 0 / 0.6), 0 4rem 0 4rem var(--novara-color-surface); clip-path: inset(-4rem 0 -4rem 0); transform: translate3d(0, var(--y, 0px), 0); transition: transform 420ms var(--novara-ease); animation: nv-sheet-up 520ms var(--novara-ease); }
.nv-sheet[data-held] { transition: none; }
[data-leaving] .nv-sheet { transform: translate3d(0, 105%, 0); }
.nv-sheet-grab { flex: none; display: grid; place-items: center; width: 100%; height: 1.75rem; margin-bottom: -0.25rem; cursor: grab; touch-action: none; }
.nv-sheet-grab::before { content: ""; width: 2.5rem; height: 0.3125rem; border-radius: 1rem; background: var(--novara-color-borderStrong); }
.nv-sheet-head { flex: none; display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 0.25rem 1.25rem 0.75rem; touch-action: none; }
.nv-sheet-head h2 { margin: 0; font: var(--novara-weight-title, 400) 1.5rem/1.2 var(--novara-font-display); }
.nv-sheet-close { flex: none; width: 2.5rem; height: 2.5rem; padding: 0; border: 0; border-radius: 50%; background: color-mix(in oklab, currentColor 10%, transparent); color: inherit; font: 500 1.375rem/1 var(--novara-font-body); cursor: pointer; }
.nv-sheet-close:hover { background: color-mix(in oklab, currentColor 20%, transparent); }
.nv-sheet-close:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-sheet-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0.25rem 1.25rem 1.25rem; }
.nv-sheet-foot { flex: none; display: flex; gap: 0.625rem; padding: 0.875rem 1.25rem; border-top: 1px solid var(--novara-color-border); }
.nv-sheet-foot > button { flex: 1; }
.nv-sheet > :last-child { padding-bottom: calc(1.25rem + env(safe-area-inset-bottom, 0px)); }
@keyframes nv-sheet-fade { from { opacity: 0; } }
@keyframes nv-sheet-up { from { transform: translateY(100%); } }
@keyframes nv-sheet-side { from { transform: translateX(100%); } }
@media (min-width: 48rem) {
  .nv-sheet { top: 0.75rem; right: 0.75rem; bottom: 0.75rem; left: auto; width: 26rem; max-height: none; border-bottom: 1px solid var(--novara-color-borderStrong); border-radius: 1rem; box-shadow: 0 40px 80px -30px rgb(0 0 0 / 0.7); clip-path: none; animation-name: nv-sheet-side; }
  .nv-sheet-grab { display: none; }
  .nv-sheet-head { padding-top: 1.125rem; touch-action: auto; }
  [data-leaving] .nv-sheet { transform: translateX(105%); }
}
@media (prefers-reduced-motion: reduce) { .nv-sheet-overlay, .nv-sheet { animation: none; transition: none; } }`;

/** Slides up from the bottom on a phone, where a thumb can pull it back down. On a wide screen it opens at the side. */
export function Sheet({ open, onClose, title, children, footer }: SheetProps) {
  const [here, setHere] = React.useState(open);
  const [y, setY] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const panel = React.useRef<HTMLDivElement>(null);
  const from = React.useRef({ y: 0, time: 0 });
  const titleId = React.useId();
  if (open && !here) setHere(true);

  React.useEffect(() => {
    if (open) return;
    // Stay long enough to slide away.
    const timer = window.setTimeout(() => {
      setHere(false);
      setY(0);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [open]);
  React.useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = overflow;
      before?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!here || typeof document === "undefined") return null;
  const grab = {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse" && window.innerWidth >= 768) return;
      if ((event.target as HTMLElement).closest("button")) return;
      from.current = { y: event.clientY, time: event.timeStamp };
      setHeld(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: React.PointerEvent) => {
      if (!held) return;
      const pull = event.clientY - from.current.y;
      // Pulling up meets resistance.
      setY(pull > 0 ? pull : pull / 6);
    },
    onPointerUp: (event: React.PointerEvent) => {
      if (!held) return;
      setHeld(false);
      const speed = y / Math.max(1, event.timeStamp - from.current.time);
      if (y > panel.current!.offsetHeight * 0.35 || (speed > 0.5 && y > 30)) onClose();
      else setY(0);
    },
    onPointerCancel: () => { setHeld(false); setY(0); },
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
    }
    if (event.key !== "Tab") return;
    const items = [...panel.current!.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')];
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey ? active === first || active === panel.current : active === last) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  };
  return createPortal(
    <div className="nv-sheet-overlay" data-leaving={!open || undefined} onClick={(event) => event.target === event.currentTarget && onClose()}>
      <style href="nv-sheet" precedence="novara">{css}</style>
      <div ref={panel} className="nv-sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} data-held={held || undefined} style={{ "--y": `${y}px` } as React.CSSProperties} onKeyDown={onKeyDown}>
        <div className="nv-sheet-grab" aria-hidden="true" {...grab} />
        <div className="nv-sheet-head" {...grab}><h2 id={titleId}>{title}</h2><button type="button" className="nv-sheet-close" aria-label="Close" onClick={onClose}>×</button></div>
        <div className="nv-sheet-body">{children}</div>
        {footer ? <div className="nv-sheet-foot">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
