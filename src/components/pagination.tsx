import * as React from "react";

export interface PaginationProps {
  page: number;
  pages: number;
  /** Runs when a page is chosen. */
  onPageChange?: (page: number) => void;
  /** Builds a link for each page, so they work without JavaScript and can be opened in a new tab. */
  hrefFor?: (page: number) => string;
  label?: string;
  className?: string;
}

const css = `
.nv-pages { display: flex; align-items: center; gap: 0.25rem; margin: 0; padding: 0; color: var(--novara-color-text); font: 600 var(--novara-text-sm)/1 var(--novara-font-body); font-variant-numeric: tabular-nums; list-style: none; }
.nv-pages li { min-width: 0; }
.nv-pages :is(a, button) { display: grid; place-items: center; box-sizing: border-box; width: 2.5rem; max-width: 100%; height: 2.5rem; padding: 0; border: 1px solid transparent; border-radius: var(--novara-radius-md); background: none; color: inherit; font: inherit; text-decoration: none; cursor: pointer; }
.nv-pages :is(a, button):hover { border-color: var(--novara-color-borderStrong); }
.nv-pages [aria-current] { background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-pages :is(a, button):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-pages :is(a, button)[aria-disabled] { opacity: 0.35; pointer-events: none; }
.nv-pages-gap { width: 1.5rem; max-width: 100%; color: var(--novara-color-textMuted); text-align: center; }`;

/** Keeps the same number of slots on every page, so the buttons never move under the pointer. */
export function Pagination({ page, pages, onPageChange, hrefFor, label = "Pages", className = "" }: PaginationProps) {
  const all = Array.from({ length: pages }, (_, index) => index + 1);
  const slots: (number | null)[] = pages <= 7 ? all
    : page <= 4 ? [1, 2, 3, 4, 5, null, pages]
    : page >= pages - 3 ? [1, null, ...all.slice(-5)]
    : [1, null, page - 1, page, page + 1, null, pages];
  const control = (to: number, name: string, body: React.ReactNode, off = false) => {
    const shared = { "aria-label": name, "aria-current": to === page && !off ? ("page" as const) : undefined, "aria-disabled": off || undefined };
    return hrefFor && !off
      ? <a {...shared} href={hrefFor(to)} onClick={onPageChange ? (event) => { event.preventDefault(); onPageChange(to); } : undefined}>{body}</a>
      : <button type="button" {...shared} onClick={() => !off && onPageChange?.(to)}>{body}</button>;
  };
  const arrow = (path: string) => <svg width="7" height="12" viewBox="0 0 7 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d={path} /></svg>;
  return (
    <nav aria-label={label} className={className}>
      <style href="nv-pagination" precedence="novara">{css}</style>
      <ul className="nv-pages">
        <li>{control(page - 1, "Previous page", arrow("M6 1L1 6l5 5"), page <= 1)}</li>
        {slots.map((slot, index) => <li key={index}>{slot === null ? <span className="nv-pages-gap" aria-hidden="true" style={{ display: "block" }}>…</span> : control(slot, `Page ${slot}`, slot)}</li>)}
        <li>{control(page + 1, "Next page", arrow("M1 1l5 5-5 5"), page >= pages)}</li>
      </ul>
    </nav>
  );
}
