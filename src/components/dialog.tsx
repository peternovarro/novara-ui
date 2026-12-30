"use client";

import * as React from "react";
import { cssVar } from "./tokens";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

export function Dialog({ open, onClose, title, children, footer, initialFocusRef }: DialogProps) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const restoreRef = React.useRef<HTMLElement | null>(null);
  const titleId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    (initialFocusRef?.current ?? panelRef.current)?.focus();
    return () => restoreRef.current?.focus();
  }, [open, initialFocusRef]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
    if (!focusable || focusable.length === 0) return;
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!open) return null;

  return (
    <div
      data-novara-component="dialog-overlay"
      onClick={onClose}
      style={{
        alignItems: "center",
        background: cssVar.bg,
        display: "flex",
        inset: 0,
        justifyContent: "center",
        opacity: 0.98,
        padding: cssVar.spaceMd,
        position: "fixed",
      }}
    >
      <div
        ref={panelRef}
        aria-labelledby={titleId}
        aria-modal="true"
        data-novara-component="dialog"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={onKeyDown}
        role="dialog"
        style={{
          background: cssVar.surface,
          borderColor: cssVar.border,
          borderRadius: cssVar.radiusLg,
          borderStyle: "solid",
          borderWidth: 1,
          color: cssVar.text,
          fontFamily: cssVar.fontBody,
          maxWidth: "32rem",
          padding: cssVar.spaceLg,
          width: "100%",
        }}
        tabIndex={-1}
      >
        <h2 id={titleId} style={{ fontFamily: cssVar.fontDisplay, fontSize: cssVar.textLg, margin: 0 }}>
          {title}
        </h2>
        <div style={{ paddingTop: cssVar.spaceSm }}>{children}</div>
        {footer ? (
          <div style={{ display: "flex", gap: cssVar.spaceXs, justifyContent: "flex-end", paddingTop: cssVar.spaceMd }}>{footer}</div>
        ) : null}
      </div>
    </div>
  );
}
