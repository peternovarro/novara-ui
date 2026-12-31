import * as React from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and blocks clicks. The button keeps its width and stays in the tab order. */
  loading?: boolean;
}

const css = `
.nv-button {
  position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
  box-sizing: border-box; min-height: 2.75rem; padding: 0 1.125rem;
  border: 1px solid transparent; border-radius: var(--novara-radius-md);
  font: 500 var(--novara-text-base)/1 var(--novara-font-body); cursor: pointer; user-select: none; -webkit-user-select: none; text-decoration: none;
  transition: background-color 180ms, border-color 180ms, color 180ms, transform 180ms var(--novara-ease);
}
.nv-button[data-size="sm"] { min-height: 2.125rem; padding: 0 0.75rem; font-size: var(--novara-text-sm); }
.nv-button[data-size="lg"] { min-height: 3.25rem; padding: 0 1.5rem; font-size: var(--novara-text-lg); }
.nv-button[data-variant="primary"] { background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-button[data-variant="primary"]:hover { background: color-mix(in oklab, var(--novara-color-accent) 82%, var(--novara-color-text)); }
.nv-button[data-variant="secondary"] { background: var(--novara-color-surface); color: var(--novara-color-text); border-color: var(--novara-color-borderStrong); }
.nv-button[data-variant="secondary"]:hover { border-color: var(--novara-color-text); }
.nv-button[data-variant="ghost"] { background: transparent; color: var(--novara-color-text); }
.nv-button[data-variant="ghost"]:hover { background: color-mix(in oklab, var(--novara-color-text) 9%, transparent); }
.nv-button[data-variant="danger"] { background: transparent; color: var(--novara-color-danger); border-color: currentColor; }
.nv-button[data-variant="danger"]:hover { background: var(--novara-color-danger); color: var(--novara-color-bg); }
.nv-button:active { transform: scale(0.97); }
.nv-button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-button:disabled { opacity: 0.45; pointer-events: none; }
.nv-button[aria-busy="true"] { cursor: progress; transform: none; }
.nv-button-label { display: inline-flex; align-items: center; gap: inherit; transition: opacity 180ms; }
.nv-button[aria-busy="true"] .nv-button-label { opacity: 0; }
.nv-button-spinner {
  position: absolute; width: 1.1em; height: 1.1em; box-sizing: border-box; border-radius: 50%;
  border: 2px solid currentColor; border-right-color: transparent; animation: nv-button-spin 700ms linear infinite;
}
@keyframes nv-button-spin { to { transform: rotate(1turn); } }
@media (prefers-reduced-motion: reduce) {
  .nv-button { transition: none; }
  .nv-button:active { transform: none; }
  .nv-button-spinner { animation-duration: 2.4s; }
}`;

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading = false, className = "", type = "button", onClick, children, ...rest },
  ref,
) {
  return (
    <>
      <style href="nv-button" precedence="novara">{css}</style>
      <button
        {...rest}
        ref={ref}
        type={type}
        className={`nv-button ${className}`}
        data-variant={variant}
        data-size={size}
        aria-busy={loading || undefined}
        aria-disabled={loading || undefined}
        onClick={loading ? (event) => event.preventDefault() : onClick}
      >
        <span className="nv-button-label">{children}</span>
        {loading ? <span className="nv-button-spinner" aria-hidden="true" /> : null}
      </button>
    </>
  );
});

export interface LinkButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** A real link that looks like a button. Use it when the press goes somewhere. */
export function LinkButton({ variant = "primary", size = "md", className = "", children, ...rest }: LinkButtonProps) {
  return (
    <>
      <style href="nv-button" precedence="novara">{css}</style>
      <a {...rest} className={`nv-button ${className}`} data-variant={variant} data-size={size}>
        <span className="nv-button-label">{children}</span>
      </a>
    </>
  );
}
