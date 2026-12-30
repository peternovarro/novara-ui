import * as React from "react";

export interface SkeletonProps {
  /** Lines of text to stand in for. The last is shorter. */
  lines?: number;
  /** Add a picture above the lines, as width / height. */
  picture?: string;
  /** Add a round avatar beside the lines. */
  avatar?: boolean;
  /** Read out while it is showing. */
  label?: string;
  className?: string;
}

const css = `
.nv-bones { display: grid; gap: 1rem; width: 100%; --bone: color-mix(in oklab, var(--novara-color-text) 13%, transparent); }
.nv-bones-row { display: grid; grid-template-columns: auto 1fr; gap: 0.875rem; align-items: center; }
.nv-bones-lines { display: grid; gap: 0.625rem; }
.nv-bones i { display: block; height: 0.8rem; border-radius: 4px; background: linear-gradient(100deg, transparent 35%, color-mix(in oklab, var(--novara-color-text) 14%, transparent) 50%, transparent 65%) var(--bone); background-size: 100vw 100%; background-attachment: fixed; background-repeat: no-repeat; animation: nv-bones 1.7s linear infinite; }
.nv-bones i[data-picture] { height: auto; border-radius: var(--novara-radius-lg); }
.nv-bones i[data-avatar] { width: 2.75rem; height: 2.75rem; border-radius: 50%; }
@keyframes nv-bones { from { background-position: -100vw 0; } to { background-position: 100vw 0; } }
@supports (-webkit-touch-callout: none) { .nv-bones i { background-attachment: scroll; background-size: 200% 100%; } }
@media (prefers-reduced-motion: reduce) { .nv-bones i { animation: none; } }`;

/** Grey shapes where content will be. One glint crosses all of them together, as if they were a single surface. */
export function Skeleton({ lines = 3, picture, avatar = false, label = "Loading", className = "" }: SkeletonProps) {
  const text = <div className="nv-bones-lines">{Array.from({ length: lines }, (_, index) => <i key={index} style={{ width: index === lines - 1 && lines > 1 ? "62%" : `${100 - ((index * 7) % 13)}%` }} />)}</div>;
  return (
    <div className={`nv-bones ${className}`} role="status" aria-label={label}>
      <style href="nv-skeleton" precedence="novara">{css}</style>
      {picture ? <i data-picture style={{ aspectRatio: picture }} /> : null}
      {avatar ? <div className="nv-bones-row"><i data-avatar />{text}</div> : text}
    </div>
  );
}
