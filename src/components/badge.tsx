import * as React from "react";
import { cssVar } from "./tokens";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "accent";
  srLabel?: string;
}

export function Badge({ tone = "neutral", srLabel, style, children, ...rest }: BadgeProps) {
  return (
    <span
      {...rest}
      data-novara-component="badge"
      data-tone={tone}
      style={{
        alignItems: "center",
        background: tone === "accent" ? cssVar.accent : "transparent",
        borderColor: tone === "accent" ? cssVar.accent : cssVar.border,
        borderRadius: cssVar.radiusFull,
        borderStyle: "solid",
        borderWidth: 1,
        color: tone === "accent" ? cssVar.bg : cssVar.textMuted,
        display: "inline-flex",
        fontFamily: cssVar.fontBody,
        fontSize: cssVar.textXs,
        padding: `0 ${cssVar.spaceXs}`,
        ...style,
      }}
    >
      {srLabel ? <span aria-hidden="true">{children}</span> : children}
      {srLabel ? (
        <span
          style={{
            border: 0,
            clip: "rect(0 0 0 0)",
            height: 1,
            overflow: "hidden",
            padding: 0,
            position: "absolute",
            whiteSpace: "nowrap",
            width: 1,
          }}
        >
          {srLabel}
        </span>
      ) : null}
    </span>
  );
}
