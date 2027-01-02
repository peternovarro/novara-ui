"use client";

import * as React from "react";

export interface GuestBookProps {
  headline?: string;
  text?: string;
  /** One to a page. place is where they came from, or the room they had. */
  entries: readonly { text: string; name: string; place?: string; /** As 2027-03-14. */ date?: string; /** Their handwriting, as the name of a font on your page. */ hand?: string }[];
  /** The colour of the cover, as any CSS colour. */
  cover?: string;
  locale?: string;
}

const css = `
.nv-book { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-book-head { margin-bottom: clamp(1.5rem, 4cqw, 2.75rem); }
.nv-book-head h2 { margin: 0; font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-book-head p { max-width: 46ch; margin: 1rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-book-case { position: relative; display: grid; max-width: 64rem; margin: 0 auto; padding: 0.625rem; border-radius: 10px; background: var(--cover); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.12), 0 2px 4px rgb(0 0 0 / 0.3), 0 44px 60px -40px rgb(0 0 0 / 0.75); touch-action: pan-y; }
.nv-book-page { position: relative; display: flex; flex-direction: column; grid-area: 1 / 1; box-sizing: border-box; min-width: 0; min-height: 25rem; padding: clamp(1.5rem, 5cqw, 3rem) clamp(1.375rem, 5cqw, 3rem) 1.375rem; border-radius: 3px 6px 6px 3px; background: linear-gradient(90deg, rgb(70 50 20 / 0.17), transparent 9%) #fbf7ec; color: #1f2b46; }
.nv-book-page[data-side="left"] { border-radius: 6px 3px 3px 6px; background: linear-gradient(-90deg, rgb(70 50 20 / 0.17), transparent 9%) #fbf7ec; }
/* Handwriting fonts differ a great deal in size, so each is brought to the same height. */
.nv-book-page :is(p, b) { font-family: var(--hand, "Bradley Hand"), "Bradley Hand", "Segoe Print", "Ink Free", "Noteworthy", cursive; font-size-adjust: 0.44; }
.nv-book-page p { margin: 0; font-size: clamp(1.1875rem, 3cqw, 1.4375rem); font-weight: 400; line-height: 1.7; text-wrap: pretty; }
.nv-book-page footer { margin-top: auto; padding-top: 1.5rem; }
.nv-book-page footer b { display: block; font-size: clamp(1.375rem, 3.6cqw, 1.75rem); font-weight: 400; line-height: 1.4; }
.nv-book-page footer span { display: flex; justify-content: space-between; gap: 1rem; margin-top: 0.25rem; color: #58606e; font-size: var(--novara-text-sm); font-weight: 600; line-height: 1.45; }
.nv-book-page footer i { font-style: normal; font-variant-numeric: tabular-nums; }
.nv-book-page:not([data-now]) { visibility: hidden; }
.nv-book-leaf { z-index: 2; backface-visibility: hidden; -webkit-backface-visibility: hidden; pointer-events: none; }
.nv-book-leaf[data-fold="off"] { transform-origin: 0 50%; animation: nv-book-off 430ms cubic-bezier(0.5, 0, 0.9, 0.6) forwards; }
.nv-book-leaf[data-fold="on"] { transform-origin: 100% 50%; animation: nv-book-on 480ms 430ms cubic-bezier(0.1, 0.5, 0.4, 1) backwards; }
.nv-book-leaf[data-fold="off-left"] { transform-origin: 100% 50%; animation: nv-book-off-left 430ms cubic-bezier(0.5, 0, 0.9, 0.6) forwards; }
.nv-book-leaf[data-fold="on-right"] { transform-origin: 0 50%; animation: nv-book-on-right 480ms 430ms cubic-bezier(0.1, 0.5, 0.4, 1) backwards; }
.nv-book-leaf[data-fold="away"] { transform-origin: 0 50%; animation: nv-book-away 720ms cubic-bezier(0.5, 0, 0.5, 1) forwards; }
.nv-book-leaf[data-fold="back"] { transform-origin: 0 50%; animation: nv-book-away 720ms cubic-bezier(0.5, 0, 0.5, 1) reverse backwards; }
.nv-book-keys { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-top: 1.25rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.nv-book-keys button { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 1px solid var(--novara-color-borderStrong); border-radius: 50%; background: none; color: inherit; cursor: pointer; transition: background-color 180ms, color 180ms, opacity 180ms; }
.nv-book-keys button:hover:not([aria-disabled]) { background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-book-keys button[aria-disabled] { opacity: 0.35; cursor: default; }
.nv-book-keys button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-book-keys span { min-width: 7.5rem; text-align: center; }
@container (min-width: 46rem) {
  .nv-book-case { grid-template-columns: 1fr 1fr; }
  .nv-book-page { visibility: visible !important; min-height: 29rem; }
  .nv-book-page[data-side="right"] { grid-column: 2; }
}
@keyframes nv-book-off { to { transform: perspective(1800px) rotateY(-90deg); filter: brightness(0.8); } }
@keyframes nv-book-on { from { transform: perspective(1800px) rotateY(90deg); filter: brightness(0.8); } }
@keyframes nv-book-off-left { to { transform: perspective(1800px) rotateY(90deg); filter: brightness(0.8); } }
@keyframes nv-book-on-right { from { transform: perspective(1800px) rotateY(-90deg); filter: brightness(0.8); } }
@keyframes nv-book-away { 80% { opacity: 1; } to { transform: perspective(1800px) rotateY(-105deg); opacity: 0; filter: brightness(0.8); } }`;

/** A visitors' book to leaf through. Two pages at a time where there is room, and one on a phone. */
export function GuestBook({ headline, text, entries, cover = "#5b2e2a", locale = "en-GB" }: GuestBookProps) {
  const [at, setAt] = React.useState(0);
  const [turn, setTurn] = React.useState<{ from: number; to: number; wide: boolean } | null>(null);
  const book = React.useRef<HTMLDivElement>(null);
  const swipe = React.useRef<number | null>(null);
  const isWide = () => getComputedStyle(book.current!).gridTemplateColumns.includes(" ");
  const go = (way: 1 | -1) => {
    const wide = isWide();
    const from = wide ? at - (at % 2) : at;
    const to = from + way * (wide ? 2 : 1);
    if (turn || to < 0 || to >= entries.length) return;
    setAt(to);
    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setTurn({ from, to, wide });
  };
  // A page that is hidden part way through never says that it finished.
  React.useEffect(() => {
    if (!turn) return;
    const timer = window.setTimeout(() => setTurn(null), turn.wide ? 920 : 730);
    return () => window.clearTimeout(timer);
  }, [turn]);

  const page = (index: number, side: "left" | "right", more: { fold?: string; now?: boolean } = {}) => {
    const entry = entries[index];
    return (
      <article key={more.fold ?? side} className={`nv-book-page${more.fold ? " nv-book-leaf" : ""}`} data-side={side} data-fold={more.fold} data-now={more.now || more.fold || undefined} aria-hidden={more.fold ? true : undefined} style={entry?.hand ? { "--hand": `"${entry.hand}"` } as React.CSSProperties : undefined}>
        {entry ? (
          <>
            <p>{entry.text}</p>
            <footer>
              <b>{entry.name}</b>
              <span>
                <span style={{ margin: 0 }}>{[entry.place, entry.date ? new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${entry.date.slice(0, 10)}T00:00:00Z`)) : ""].filter(Boolean).join(", ")}</span>
                <i>{index + 1}</i>
              </span>
            </footer>
          </>
        ) : null}
      </article>
    );
  };
  const even = at - (at % 2);
  const forward = turn ? turn.to > turn.from : false;
  let pages: React.ReactNode[];
  if (turn?.wide) {
    // What lies flat while the leaf goes over: the side it leaves shows the new page, and the side it lands on keeps the old one until it does.
    const { from, to } = turn;
    pages = forward
      ? [page(from, "left"), page(to + 1, "right"), page(from + 1, "right", { fold: "off" }), page(to, "left", { fold: "on" })]
      : [page(to, "left"), page(from + 1, "right"), page(from, "left", { fold: "off-left" }), page(to + 1, "right", { fold: "on-right" })];
  } else if (turn) pages = [page(forward ? turn.to : turn.from, "right", { now: true }), page(forward ? turn.from : turn.to, "right", { fold: forward ? "away" : "back" })];
  else pages = [page(even, "left", { now: at === even }), page(even + 1, "right", { now: at !== even })];

  const key = (way: 1 | -1, label: string, path: string) => {
    const end = way < 0 ? at === 0 : at >= entries.length - 1;
    return <button type="button" aria-label={label} aria-disabled={end || undefined} onClick={() => go(way)}><svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d={path} /></svg></button>;
  };
  return (
    <section className="nv-book" aria-label={headline ?? "Visitors' book"}>
      <style href="nv-guest-book" precedence="novara">{css}</style>
      {headline || text ? <div className="nv-book-head">{headline ? <h2>{headline}</h2> : null}{text ? <p>{text}</p> : null}</div> : null}
      <div
        ref={book}
        className="nv-book-case"
        style={{ "--cover": cover } as React.CSSProperties}
        aria-live="polite"
        onPointerDown={(event) => { swipe.current = event.clientX; }}
        onPointerUp={(event) => {
          const far = event.clientX - (swipe.current ?? event.clientX);
          swipe.current = null;
          if (Math.abs(far) > 44 && !window.getSelection()?.toString()) go(far < 0 ? 1 : -1);
        }}
        onPointerCancel={() => { swipe.current = null; }}
      >
        {pages}
      </div>
      <div className="nv-book-keys">
        {key(-1, "Turn back", "M6 1L1 6l5 5M1 6h15")}
        <span>{at + 1} of {entries.length}</span>
        {key(1, "Turn the page", "M10 1l5 5-5 5M15 6H0")}
      </div>
    </section>
  );
}
