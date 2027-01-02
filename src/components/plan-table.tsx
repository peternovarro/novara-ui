"use client";

import * as React from "react";

export interface PlanTableProps {
  /** Two to four. */
  plans: readonly { name: string; price?: string; cta?: { label: string; href: string }; featured?: boolean }[];
  /** One value for each plan, in the same order. true is a tick, false a dash, and words are shown as they are. */
  groups: readonly { title?: string; rows: readonly { label: string; note?: string; values: readonly (boolean | string)[] }[] }[];
  /** Names the table for screen readers. */
  label?: string;
}

const css = `
.nv-plans { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-plans table, .nv-plans tbody { display: block; width: 100%; }
.nv-plans tr { display: grid; grid-template-columns: repeat(var(--count), minmax(0, 1fr)); }
.nv-plans :is(th, td) { box-sizing: border-box; min-width: 0; padding: 0; font-weight: 500; line-height: 1.45; text-align: center; }
.nv-plans thead { position: sticky; z-index: 2; top: var(--nv-plans-top, 0px); display: block; background: var(--novara-color-bg); border-bottom: 1px solid var(--novara-color-borderStrong); }
.nv-plans thead td { display: none; }
.nv-plans thead th { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; padding: 1rem 0.5rem; }
.nv-plans thead strong { font: var(--novara-weight-title, 400) clamp(1.1875rem, 3cqw, 1.625rem)/1.2 var(--novara-font-display); }
.nv-plans thead span { color: var(--novara-color-textMuted); font-size: 1rem; }
.nv-plans thead a { display: grid; place-items: center; box-sizing: border-box; width: 100%; max-width: 12rem; min-height: 2.75rem; margin-top: 0.5rem; padding: 0.375rem 0.5rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); color: inherit; font-size: 1rem; font-weight: 700; line-height: 1.2; text-decoration: none; transition: background-color 180ms, color 180ms; }
.nv-plans thead a:hover { background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-plans thead [data-featured] a { border-color: transparent; background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-plans thead a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-plans [data-featured] { background: color-mix(in oklab, var(--novara-color-accent) 13%, transparent); }
.nv-plans-group th { grid-column: 1 / -1; padding: 2rem 0 0.625rem; font: var(--novara-weight-title, 400) 1.375rem/1.2 var(--novara-font-display); text-align: left; }
.nv-plans-row { border-bottom: 1px solid var(--novara-color-border); }
.nv-plans-row th { grid-column: 1 / -1; padding: 0.875rem 0 0.25rem; font-weight: 700; text-align: left; }
.nv-plans-row small { display: block; max-width: 44ch; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 500; }
.nv-plans-row td { display: grid; place-items: center; padding: 0.625rem 0.5rem; }
.nv-plans svg { width: 1.375rem; height: 1.375rem; fill: none; stroke: var(--novara-color-success); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.nv-plans svg[data-no] { stroke: var(--novara-color-textMuted); stroke-width: 2; }
@container (min-width: 44rem) {
  .nv-plans tr { grid-template-columns: minmax(12rem, 1.5fr) repeat(var(--count), minmax(0, 1fr)); }
  .nv-plans thead td { display: block; }
  .nv-plans-row th { grid-column: auto; padding: 1rem 1.5rem 1rem 0; }
  .nv-plans-row td { padding: 1rem 0.75rem; }
  .nv-plans-row:hover { background: color-mix(in oklab, var(--novara-color-text) 4%, transparent); }
}`;

/** Every plan side by side, feature by feature. The names stay in view, and on a phone each feature gets its own line. */
export function PlanTable({ plans, groups, label = "Compare plans" }: PlanTableProps) {
  // The roles are spelled out because laying a table out as a grid makes some browsers forget that it is one.
  return (
    <div className="nv-plans">
      <style href="nv-plan-table" precedence="novara">{css}</style>
      <table role="table" aria-label={label} style={{ "--count": plans.length } as React.CSSProperties}>
        <thead role="rowgroup">
          <tr role="row">
            <td role="cell" />
            {plans.map((plan) => (
              <th key={plan.name} role="columnheader" scope="col" data-featured={plan.featured || undefined}>
                <strong>{plan.name}</strong>{plan.price ? <span>{plan.price}</span> : null}{plan.cta ? <a href={plan.cta.href}>{plan.cta.label}</a> : null}
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((group, index) => (
          <tbody key={group.title ?? index} role="rowgroup">
            {group.title ? <tr role="row" className="nv-plans-group"><th role="columnheader" scope="colgroup" colSpan={plans.length + 1}>{group.title}</th></tr> : null}
            {group.rows.map((row) => (
              <tr key={row.label} role="row" className="nv-plans-row">
                <th role="rowheader" scope="row">{row.label}{row.note ? <small>{row.note}</small> : null}</th>
                {plans.map((plan, at) => {
                  const value = row.values[at] ?? false;
                  return (
                    <td key={plan.name} role="cell" data-featured={plan.featured || undefined}>
                      {typeof value === "string" ? value : <svg viewBox="0 0 24 24" role="img" aria-label={value ? "Yes" : "No"} data-no={value ? undefined : ""}><path d={value ? "M5 12.5l4.5 4.5L19 7.5" : "M8 12h8"} /></svg>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
