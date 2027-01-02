"use client";

import * as React from "react";

export interface LoadMoreProps {
  /** How many are on the page now. */
  shown: number;
  /** How many there are altogether. */
  total: number;
  /** Fetch some more. Return the promise, and the button waits for it and says so if it fails. */
  onMore: () => unknown;
  /** What they are, in the plural. */
  noun?: string;
  label?: string;
  /** How many times to do it unasked as the end comes into view. After that it waits to be pressed, so people can reach the footer. */
  unasked?: number;
  className?: string;
}

const css = `
.nv-more { display: grid; justify-items: center; gap: 0.875rem; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-more-count { margin: 0; color: var(--novara-color-textMuted); font-weight: 600; line-height: 1.5; text-align: center; font-variant-numeric: tabular-nums; }
.nv-more-line { width: min(13rem, 60%); height: 3px; overflow: hidden; border-radius: 2px; background: var(--novara-color-border); }
.nv-more-line i { display: block; height: 100%; border-radius: 2px; background: var(--novara-color-accent); transform-origin: 0 50%; transition: transform 620ms var(--novara-ease); }
.nv-more button { position: relative; min-width: 11rem; min-height: 3rem; padding: 0 1.5rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: none; color: inherit; font: 700 1rem/1 var(--novara-font-body); cursor: pointer; transition: border-color 180ms; }
.nv-more button:hover { border-color: currentColor; }
.nv-more button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-more button[aria-disabled] { cursor: progress; }
.nv-more button[aria-disabled] > span { visibility: hidden; }
.nv-more-dots { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 0.375rem; }
.nv-more-dots i { width: 0.5rem; height: 0.5rem; border-radius: 50%; background: currentColor; animation: nv-more-dot 900ms ease-in-out infinite; }
.nv-more-dots i:nth-child(2) { animation-delay: 130ms; }
.nv-more-dots i:nth-child(3) { animation-delay: 260ms; }
.nv-more-wrong { margin: 0; color: var(--novara-color-danger); font-weight: 600; line-height: 1.5; }
@keyframes nv-more-dot { 0%, 60%, 100% { opacity: 0.3; } 30% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .nv-more-line i { transition: none; } .nv-more-dots i { animation-duration: 2.4s; } }`;

/** The end of a long list: how much of it they have seen, and a button for some more. */
export function LoadMore({ shown, total, onMore, noun = "results", label = "Show me more", unasked = 0, className = "" }: LoadMoreProps) {
  const [busy, setBusy] = React.useState(false);
  const [wrong, setWrong] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const turns = React.useRef(0);
  const left = Math.max(0, total - shown);

  const fetchMore = async () => {
    if (busy) return;
    setBusy(true);
    setWrong(false);
    try {
      await onMore();
    } catch {
      setWrong(true);
    }
    setBusy(false);
  };
  const latest = React.useRef(fetchMore);
  latest.current = fetchMore;
  React.useEffect(() => {
    if (!unasked || busy || wrong || !left || turns.current >= unasked) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || turns.current >= unasked) return;
      turns.current += 1;
      void latest.current();
    }, { rootMargin: "0px 0px 240px" });
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, [unasked, busy, wrong, left]);

  return (
    <div ref={root} className={`nv-more ${className}`}>
      <style href="nv-load-more" precedence="novara">{css}</style>
      <p className="nv-more-count" role="status">{left ? `${shown} of ${total} ${noun}` : `That is all ${total} ${noun}`}</p>
      <div className="nv-more-line" aria-hidden="true"><i style={{ transform: `scaleX(${total ? Math.min(1, shown / total) : 1})` }} /></div>
      {wrong ? <p className="nv-more-wrong" role="alert">That did not load. Check your connection and try again.</p> : null}
      {left ? <button type="button" aria-disabled={busy || undefined} onClick={fetchMore}><span>{wrong ? "Try again" : label}</span>{busy ? <span className="nv-more-dots" style={{ visibility: "visible" }} role="img" aria-label="Loading"><i /><i /><i /></span> : null}</button> : null}
    </div>
  );
}
