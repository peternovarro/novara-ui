import * as React from "react";
import { cssVar } from "./tokens";

export type ToastTone = "info" | "success" | "error";

export interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: ToastTone;
  children?: React.ReactNode;
}

export function Toast({ tone = "info", style, children, ...rest }: ToastProps) {
  const assertive = tone === "error";
  return (
    <div
      {...rest}
      aria-live={assertive ? "assertive" : "polite"}
      data-novara-component="toast"
      data-tone={tone}
      role={assertive ? "alert" : "status"}
      style={{
        background: cssVar.surface,
        borderColor: tone === "info" ? cssVar.border : cssVar.accent,
        borderRadius: cssVar.radiusMd,
        borderStyle: "solid",
        borderWidth: 1,
        color: cssVar.text,
        fontFamily: cssVar.fontBody,
        fontSize: cssVar.textSm,
        padding: `${cssVar.spaceSm} ${cssVar.spaceMd}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function ToastRegion({ children, label = "Notifications" }: { children?: React.ReactNode; label?: string }) {
  return (
    <div aria-label={label} data-novara-component="toast-region" role="region" style={{ display: "flex", flexDirection: "column", gap: cssVar.spaceXs }}>
      {children}
    </div>
  );
}
