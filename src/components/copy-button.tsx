"use client";

import * as React from "react";

export interface CopyButtonProps {
  /** What lands on the clipboard. */
  text: string;
  label?: string;
  copiedLabel?: string;
  /** Show the icon alone. The label is still read out. */
  iconOnly?: boolean;
  className?: string;
}

const css = `
.nv-copy { display: inline-flex; align-items: center; gap: 0.5rem; min-width: 2.75rem; min-height: 2.75rem; justify-content: center; padding: 0 0.875rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: var(--novara-color-surface); color: var(--novara-color-text); font: 600 var(--novara-text-sm)/1 var(--novara-font-body); cursor: pointer; }
.nv-copy:hover { border-color: var(--novara-color-text); }
.nv-copy:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-copy[data-icon] { padding: 0; }
.nv-copy svg { flex: none; overflow: visible; }
.nv-copy-sheet { transition: transform 420ms var(--novara-ease), opacity 180ms; }
.nv-copy-tick { stroke-dasharray: 20; stroke-dashoffset: 20; transition: stroke-dashoffset 420ms var(--novara-ease); }
.nv-copy[data-state="copied"] .nv-copy-sheet { opacity: 0; transform: translate(-3px, -3px); }
.nv-copy[data-state="copied"] .nv-copy-tick { stroke-dashoffset: 0; transition-delay: 120ms; }
.nv-copy-words { display: grid; text-align: left; }
.nv-copy-words span { grid-area: 1 / 1; visibility: hidden; }
.nv-copy-words span[data-on] { visibility: visible; }
@media (prefers-reduced-motion: reduce) { .nv-copy * { transition: none !important; } }`;

/** Copies text, then says so without changing size. */
export function CopyButton({ text, label = "Copy", copiedLabel = "Copied", iconOnly = false, className = "" }: CopyButtonProps) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle");
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1800);
  };
  const words = { idle: label, copied: copiedLabel, failed: "Copy failed" };
  return (
    <button type="button" className={`nv-copy ${className}`} data-state={state} data-icon={iconOnly || undefined} aria-label={iconOnly ? label : undefined} onClick={copy}>
      <style href="nv-copy-button" precedence="novara">{css}</style>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <g className="nv-copy-sheet"><rect x="5.5" y="5.5" width="9" height="9" rx="2" /><path d="M10.5 2.9A2 2 0 008.7 1.5H3.5a2 2 0 00-2 2v5.2a2 2 0 001.4 1.8" /></g>
        <path className="nv-copy-tick" d="M2.5 8.5l4 4 7-9" strokeWidth="2" />
      </svg>
      {iconOnly ? null : <span className="nv-copy-words" aria-hidden="true">{(["idle", "copied", "failed"] as const).map((key) => <span key={key} data-on={state === key || undefined}>{words[key]}</span>)}</span>}
      <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{state === "idle" ? "" : words[state]}</span>
      {iconOnly ? null : <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{label}</span>}
    </button>
  );
}
