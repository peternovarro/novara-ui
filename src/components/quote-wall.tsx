import * as React from "react";

export interface QuoteWallProps {
  quotes: readonly { quote: string; name: string; role?: string }[];
  /** Height of the window the columns drift through. */
  height?: string;
  /** Seconds for the first column to loop. The others run a little slower. */
  duration?: number;
  label?: string;
}

const css = `
.nv-qwall { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-qwall-window { display: grid; gap: 0 0.75rem; height: var(--tall); overflow: hidden; mask-image: linear-gradient(transparent, black 12%, black 88%, transparent); }
.nv-qwall-column { display: none; }
.nv-qwall-column:first-child { display: block; }
.nv-qwall-run { display: grid; gap: 0.75rem; margin: 0; padding: 0 0 0.75rem; list-style: none; animation: nv-qwall var(--loop) linear infinite; }
.nv-qwall-column:nth-child(even) .nv-qwall-run { animation-direction: reverse; }
.nv-qwall-window:is(:hover, :focus-within) .nv-qwall-run { animation-play-state: paused; }
.nv-qwall-run figure { margin: 0; padding: 1.125rem 1.25rem; border: 1px solid var(--novara-color-border); border-radius: calc(var(--novara-radius-lg) + 4px); background: var(--novara-color-surface); }
.nv-qwall-run blockquote { margin: 0; line-height: 1.55; }
.nv-qwall-run figcaption { margin-top: 0.75rem; font-size: var(--novara-text-sm); font-weight: 700; }
.nv-qwall-run figcaption span { color: var(--novara-color-textMuted); font-weight: 500; }
@keyframes nv-qwall { to { transform: translateY(-100%); } }
@container (min-width: 38rem) { .nv-qwall-window { grid-template-columns: 1fr 1fr; } .nv-qwall-column:nth-child(2) { display: block; } }
@container (min-width: 60rem) { .nv-qwall-window { grid-template-columns: repeat(3, 1fr); } .nv-qwall-column:nth-child(3) { display: block; } }
@media (prefers-reduced-motion: reduce) { .nv-qwall-window { overflow-y: auto; mask-image: none; } .nv-qwall-run { animation: none; } .nv-qwall-run[aria-hidden] { display: none; } }`;

/** Short quotes drifting past in columns. Pointing at it, or touching it, stops everything. */
export function QuoteWall({ quotes, height = "26rem", duration = 38, label = "What people say" }: QuoteWallProps) {
  // Each column starts at a different quote, so neighbours never match.
  const columns = [0, 1, 2].map((column) => quotes.map((_, index) => quotes[(index + Math.floor((column * quotes.length) / 3)) % quotes.length]!));
  const list = (items: typeof quotes) => items.map((entry) => (
    <li key={entry.name}><figure><blockquote>{entry.quote}</blockquote><figcaption>{entry.name}{entry.role ? <span>, {entry.role}</span> : null}</figcaption></figure></li>
  ));
  return (
    <section className="nv-qwall" aria-label={label} style={{ "--tall": height } as React.CSSProperties}>
      <style href="nv-quote-wall" precedence="novara">{css}</style>
      <div className="nv-qwall-window">
        {columns.map((items, column) => (
          <div key={column} className="nv-qwall-column" aria-hidden={column > 0 || undefined} style={{ "--loop": `${duration * (1 + column * 0.22)}s` } as React.CSSProperties}>
            <ul className="nv-qwall-run">{list(items)}</ul>
            <ul className="nv-qwall-run" aria-hidden="true">{list(items)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}
