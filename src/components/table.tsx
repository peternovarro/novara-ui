import * as React from "react";
import { cssVar } from "./tokens";

export interface TableColumn<Row> {
  key: string;
  header: string;
  numeric?: boolean;
  render: (row: Row) => React.ReactNode;
}

export interface TableProps<Row> extends React.HTMLAttributes<HTMLTableElement> {
  caption: string;
  columns: readonly TableColumn<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row, index: number) => string;
  captionVisible?: boolean;
  emptyMessage?: string;
}

const visuallyHidden: React.CSSProperties = {
  border: 0,
  clip: "rect(0 0 0 0)",
  height: 1,
  overflow: "hidden",
  padding: 0,
  position: "absolute",
  whiteSpace: "nowrap",
  width: 1,
};

export function Table<Row>({
  caption,
  columns,
  rows,
  rowKey,
  captionVisible = true,
  emptyMessage = "No results.",
  style,
  ...rest
}: TableProps<Row>) {
  const cell: React.CSSProperties = {
    borderBottomColor: cssVar.border,
    borderBottomStyle: "solid",
    borderBottomWidth: 1,
    padding: `${cssVar.spaceXs} ${cssVar.spaceSm}`,
  };

  return (
    <table
      {...rest}
      data-novara-component="table"
      style={{
        borderCollapse: "collapse",
        color: cssVar.text,
        fontFamily: cssVar.fontBody,
        fontSize: cssVar.textSm,
        width: "100%",
        ...style,
      }}
    >
      <caption style={captionVisible ? { color: cssVar.textMuted, paddingBottom: cssVar.spaceSm, textAlign: "left" } : visuallyHidden}>
        {caption}
      </caption>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.key} scope="col" style={{ ...cell, textAlign: column.numeric ? "right" : "left" }}>
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td colSpan={columns.length} style={{ ...cell, color: cssVar.textMuted }}>
              {emptyMessage}
            </td>
          </tr>
        ) : (
          rows.map((row, index) => (
            <tr key={rowKey(row, index)}>
              {columns.map((column) => (
                <td key={column.key} style={{ ...cell, textAlign: column.numeric ? "right" : "left" }}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
