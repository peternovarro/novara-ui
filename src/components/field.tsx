import * as React from "react";
import { cssVar } from "./tokens";

export function Field({
  id,
  label,
  description,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  children: (aria: {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid"?: true;
    "aria-required"?: true;
  }) => React.ReactNode;
}) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div data-novara-component="field" style={{ display: "flex", flexDirection: "column", gap: cssVar.spaceXs }}>
      <label htmlFor={id} style={{ color: cssVar.text, fontFamily: cssVar.fontBody, fontSize: cssVar.textSm }}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {description ? (
        <p id={descriptionId} style={{ color: cssVar.textMuted, fontSize: cssVar.textXs, margin: 0 }}>
          {description}
        </p>
      ) : null}
      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        "aria-required": required ? true : undefined,
      })}
      {error ? (
        <p id={errorId} role="alert" style={{ color: cssVar.accent, fontSize: cssVar.textXs, margin: 0 }}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export const controlSurface: React.CSSProperties = {
  background: cssVar.surface,
  borderColor: cssVar.border,
  borderRadius: cssVar.radiusSm,
  borderStyle: "solid",
  borderWidth: 1,
  color: cssVar.text,
  fontFamily: cssVar.fontBody,
  fontSize: cssVar.textBase,
  padding: `${cssVar.spaceXs} ${cssVar.spaceSm}`,
  width: "100%",
};
