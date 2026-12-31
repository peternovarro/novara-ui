"use client";

import * as React from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

const css = `
.nv-dialog-overlay {
  position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; overflow-y: auto; padding: 1rem;
  background: rgb(4 7 12 / 0.62); backdrop-filter: blur(6px); animation: nv-dialog-fade 200ms ease-out;
}
.nv-dialog {
  box-sizing: border-box; width: 100%; max-width: 30rem; padding: 1.75rem; outline: none;
  border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-lg);
  background: var(--novara-color-surface); color: var(--novara-color-text); font-family: var(--novara-font-body);
  line-height: 1.6; box-shadow: 0 32px 80px -24px rgb(0 0 0 / 0.7); animation: nv-dialog-rise 420ms var(--novara-ease);
}
.nv-dialog-title { margin: 0 0 0.5rem; font: var(--novara-weight-title, 400) 1.5rem/1.2 var(--novara-font-display); text-wrap: balance; }
.nv-dialog-footer { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.625rem; margin-top: 1.5rem; }
@keyframes nv-dialog-fade { from { opacity: 0; } }
@keyframes nv-dialog-rise { from { opacity: 0; transform: translateY(20px) scale(0.98); } }
@media (prefers-reduced-motion: reduce) { .nv-dialog-overlay, .nv-dialog { animation: none; } }`;

export function Dialog({ open, onClose, title, children, footer, initialFocusRef }: DialogProps) {
  const panel = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    (initialFocusRef?.current ?? panel.current)?.focus();
    return () => {
      document.body.style.overflow = overflow;
      before?.focus();
    };
  }, [open, initialFocusRef]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
    }
    if (event.key !== "Tab" || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (!first || !last) event.preventDefault();
    else if (event.shiftKey && (active === first || active === panel.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className="nv-dialog-overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <style href="nv-dialog" precedence="novara">{css}</style>
      <div ref={panel} className="nv-dialog" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} onKeyDown={onKeyDown}>
        <h2 className="nv-dialog-title" id={titleId}>{title}</h2>
        <div>{children}</div>
        {footer ? <div className="nv-dialog-footer">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
