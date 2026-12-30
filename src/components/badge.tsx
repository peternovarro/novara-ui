import * as React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "accent" | "success" | "danger";
  /** Adds a status dot. "pulse" is for something happening right now. */
  dot?: boolean | "pulse";
  /** Replaces the visible text for screen readers. */
  srLabel?: string;
}

const css = `
.nv-badge {
  --tone: var(--novara-color-textMuted);
  display: inline-flex; align-items: center; gap: 0.45em; box-sizing: border-box; padding: 0.3em 0.75em;
  border: 1px solid color-mix(in oklab, var(--tone) 45%, transparent); border-radius: var(--novara-radius-full);
  background: color-mix(in oklab, var(--tone) 12%, transparent); color: var(--tone);
  font: 600 var(--novara-text-xs)/1.2 var(--novara-font-body); white-space: nowrap;
}
.nv-badge[data-tone="accent"] { --tone: var(--novara-color-accent); }
.nv-badge[data-tone="success"] { --tone: var(--novara-color-success); }
.nv-badge[data-tone="danger"] { --tone: var(--novara-color-danger); }
.nv-badge-dot { position: relative; width: 0.5em; height: 0.5em; border-radius: 50%; background: currentColor; }
.nv-badge-dot[data-pulse]::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit; background: inherit;
  animation: nv-badge-pulse 1.8s var(--novara-ease) infinite;
}
.nv-badge-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@keyframes nv-badge-pulse { to { transform: scale(3); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .nv-badge-dot[data-pulse]::after { animation: none; } }`;

export function Badge({ tone = "neutral", dot, srLabel, className = "", children, ...rest }: BadgeProps) {
  return (
    <>
      <style href="nv-badge" precedence="novara">{css}</style>
      <span {...rest} className={`nv-badge ${className}`} data-tone={tone}>
        {dot ? <span className="nv-badge-dot" data-pulse={dot === "pulse" || undefined} aria-hidden="true" /> : null}
        {srLabel ? <span aria-hidden="true">{children}</span> : children}
        {srLabel ? <span className="nv-badge-sr">{srLabel}</span> : null}
      </span>
    </>
  );
}
