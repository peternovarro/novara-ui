"use client";

import * as React from "react";

export interface TableColumn<Row> {
  key: string;
  header: string;
  numeric?: boolean;
  render: (row: Row) => React.ReactNode;
  /** Return the raw value to make this column sortable. */
  sortValue?: (row: Row) => string | number;
}

export interface TableProps<Row> extends React.TableHTMLAttributes<HTMLTableElement> {
  caption: string;
  columns: readonly TableColumn<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row, index: number) => string;
  captionVisible?: boolean;
  emptyMessage?: string;
}

const css = `
.nv-table-scroll { overflow-x: auto; }
.nv-table { width: 100%; border-collapse: collapse; color: var(--novara-color-text); font: 500 var(--novara-text-sm)/1.4 var(--novara-font-body); }
.nv-table caption { padding-bottom: 0.75rem; color: var(--novara-color-textMuted); text-align: left; }
.nv-table caption[data-hidden] { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); padding: 0; }
.nv-table :is(th, td) { padding: 0.75rem; border-bottom: 1px solid var(--novara-color-border); text-align: left; white-space: nowrap; }
.nv-table [data-numeric] { text-align: right; font-variant-numeric: tabular-nums; }
.nv-table th { color: var(--novara-color-textMuted); font-weight: 600; }
.nv-table th button { padding: 0.25rem 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.nv-table th button:hover, .nv-table th[aria-sort] { color: var(--novara-color-text); }
.nv-table th button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-table-arrow { display: inline-block; width: 1em; opacity: 0; transition: transform 180ms, opacity 180ms; }
.nv-table th button:hover .nv-table-arrow { opacity: 0.5; }
.nv-table th[aria-sort] .nv-table-arrow { opacity: 1; }
.nv-table th[aria-sort="descending"] .nv-table-arrow { transform: rotate(180deg); }
.nv-table tbody tr { transition: background-color 180ms; }
.nv-table tbody tr:hover { background: color-mix(in oklab, var(--novara-color-accent) 9%, transparent); }`;

export function Table<Row>({
  caption, columns, rows, rowKey, captionVisible = true, emptyMessage = "No results.", className = "", ...rest
}: TableProps<Row>) {
  const [sort, setSort] = React.useState<{ key: string; down: boolean } | null>(null);
  const sorted = React.useMemo(() => {
    const value = columns.find((column) => column.key === sort?.key)?.sortValue;
    if (!sort || !value) return rows;
    return [...rows].sort((a, b) => {
      const x = value(a);
      const y = value(b);
      const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return sort.down ? -order : order;
    });
  }, [columns, rows, sort]);

  return (
    <div className="nv-table-scroll">
      <style href="nv-table" precedence="novara">{css}</style>
      <table {...rest} className={`nv-table ${className}`}>
        <caption data-hidden={captionVisible ? undefined : true}>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => {
              const active = sort?.key === column.key;
              return (
                <th key={column.key} scope="col" data-numeric={column.numeric || undefined} aria-sort={active ? (sort.down ? "descending" : "ascending") : undefined}>
                  {column.sortValue ? (
                    <button type="button" onClick={() => setSort({ key: column.key, down: active ? !sort.down : false })}>
                      {column.header}
                      <span className="nv-table-arrow" aria-hidden="true">↑</span>
                    </button>
                  ) : column.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr><td colSpan={columns.length}>{emptyMessage}</td></tr>
          ) : (
            sorted.map((row, index) => (
              <tr key={rowKey(row, index)}>
                {columns.map((column) => (
                  <td key={column.key} data-numeric={column.numeric || undefined}>{column.render(row)}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
