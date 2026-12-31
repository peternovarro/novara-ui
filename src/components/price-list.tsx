"use client";

import * as React from "react";

export interface PriceListProps {
  groups: readonly { title: string; note?: string; items: readonly { name: string; price: string; text?: string; tags?: readonly string[] }[] }[];
  headline?: string;
  /** Offers a filter for each tag, such as Vegan or Under 30 minutes. */
  filters?: readonly string[];
}

const css = `
.nv-prices { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-prices-title { margin: 0 0 1.25rem; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.5rem)/1.08 var(--novara-font-display); }
.nv-prices-filters { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 2rem; }
.nv-prices-filters button { min-height: 2.5rem; padding: 0 1rem; border: 1px solid var(--novara-color-borderStrong); border-radius: 1.25rem; background: none; color: inherit; font: 600 var(--novara-text-sm)/1 var(--novara-font-body); cursor: pointer; transition: background-color 180ms, color 180ms; }
.nv-prices-filters button[aria-pressed="true"] { border-color: transparent; background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-prices-filters button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-prices-groups { display: grid; gap: 2.5rem clamp(2rem, 7cqw, 5rem); }
.nv-prices-group h3 { margin: 0; font: var(--novara-weight-title, 400) 1.625rem/1.2 var(--novara-font-display); }
.nv-prices-group > p { margin: 0.25rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
.nv-prices-group ul { margin: 0.75rem 0 0; padding: 0; list-style: none; }
.nv-prices-item { padding: 0.75rem 0; transition: opacity 320ms; }
.nv-prices-item[data-off] { opacity: 0.25; }
.nv-prices-line { display: flex; align-items: baseline; gap: 0.625rem; font-weight: 700; }
.nv-prices-line::after { content: ""; flex: 1; order: 1; min-width: 1.5rem; border-bottom: 2px dotted var(--novara-color-borderStrong); transform: translateY(-0.22em); }
.nv-prices-line span:last-of-type { order: 2; font-variant-numeric: tabular-nums; }
.nv-prices-item p { max-width: 46ch; margin: 0.125rem 0 0; color: var(--novara-color-textMuted); font-size: 0.9375rem; line-height: 1.5; }
.nv-prices-tags { color: var(--novara-color-accent); font-size: var(--novara-text-sm); font-weight: 600; }
@container (min-width: 46rem) { .nv-prices-groups { grid-template-columns: 1fr 1fr; } }
@media (prefers-reduced-motion: reduce) { .nv-prices * { transition: none !important; } }`;

/** A menu, a treatment list or a rate card, with the dotted line running to the price. Filters dim what does not match rather than moving everything. */
export function PriceList({ groups, headline, filters = [] }: PriceListProps) {
  const [filter, setFilter] = React.useState<string | null>(null);
  const count = groups.flatMap((group) => group.items).filter((item) => !filter || item.tags?.includes(filter)).length;
  return (
    <section className="nv-prices" aria-label={headline ?? "Prices"}>
      <style href="nv-price-list" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-prices-title">{headline}</h2> : null}
      {filters.length ? (
        <div className="nv-prices-filters" role="group" aria-label="Highlight">
          {filters.map((name) => <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(filter === name ? null : name)}>{name}</button>)}
          <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{filter ? `${count} match ${filter}` : ""}</span>
        </div>
      ) : null}
      <div className="nv-prices-groups">
        {groups.map((group) => (
          <div key={group.title} className="nv-prices-group">
            <h3>{group.title}</h3>
            {group.note ? <p>{group.note}</p> : null}
            <ul>
              {group.items.map((item) => (
                <li key={item.name} className="nv-prices-item" data-off={(filter && !item.tags?.includes(filter)) || undefined}>
                  <div className="nv-prices-line"><span>{item.name}</span><span>{item.price}</span></div>
                  {item.text || item.tags?.length ? <p>{item.text}{item.tags?.length ? <span className="nv-prices-tags">{item.text ? " " : ""}{item.tags.join(", ")}</span> : null}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
