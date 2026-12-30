import * as React from "react";
import { cssVar } from "./tokens";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const surfaces: Record<ButtonVariant, React.CSSProperties> = {
  primary: { background: cssVar.accent, color: cssVar.bg, borderColor: cssVar.accent },
  secondary: { background: cssVar.surface, color: cssVar.text, borderColor: cssVar.border },
  ghost: { background: "transparent", color: cssVar.text, borderColor: "transparent" },
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading = false, disabled, style, children, ...rest },
  ref,
) {
  const inactive = disabled || loading;
  return (
    <button
      {...rest}
      ref={ref}
      aria-busy={loading || undefined}
      aria-disabled={inactive || undefined}
      data-novara-component="button"
      data-variant={variant}
      disabled={disabled}
      onClick={loading ? undefined : rest.onClick}
      style={{
        alignItems: "center",
        borderRadius: cssVar.radiusMd,
        borderStyle: "solid",
        borderWidth: 1,
        cursor: inactive ? "not-allowed" : "pointer",
        display: "inline-flex",
        fontFamily: cssVar.fontBody,
        fontSize: size === "sm" ? cssVar.textSm : cssVar.textBase,
        gap: cssVar.spaceXs,
        justifyContent: "center",
        opacity: inactive ? 0.6 : 1,
        padding: size === "sm" ? `${cssVar.spaceXs} ${cssVar.spaceSm}` : `${cssVar.spaceSm} ${cssVar.spaceMd}`,
        transition: `opacity ${cssVar.durationFast} ${cssVar.ease}`,
        ...surfaces[variant],
        ...style,
      }}
      type={rest.type ?? "button"}
    >
      {children}
    </button>
  );
});
