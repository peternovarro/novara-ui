import * as React from "react";

const css = `
.nv-field { display: flex; flex-direction: column; gap: 0.45rem; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-field-label { font-size: var(--novara-text-sm); font-weight: 600; }
.nv-field-note { margin: 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
.nv-field-error { margin: 0; color: var(--novara-color-danger); font-size: var(--novara-text-sm); font-weight: 600; }
.nv-control {
  box-sizing: border-box; width: 100%; min-height: 2.75rem; padding: 0.625rem 0.875rem;
  border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-sm);
  background: var(--novara-color-surface); color: var(--novara-color-text);
  font: 500 var(--novara-text-base)/1.4 var(--novara-font-body);
  transition: border-color 180ms, box-shadow 180ms;
}
.nv-control::placeholder { color: var(--novara-color-textMuted); opacity: 1; }
.nv-control:hover { border-color: var(--novara-color-text); }
.nv-control:focus-visible { outline: none; border-color: var(--novara-color-accent); box-shadow: 0 0 0 3px color-mix(in oklab, var(--novara-color-accent) 35%, transparent); }
.nv-control[aria-invalid="true"] { border-color: var(--novara-color-danger); }
.nv-control:disabled { opacity: 0.5; }
textarea.nv-control { resize: vertical; }
select.nv-control {
  appearance: none; -webkit-appearance: none; cursor: pointer; padding-right: 2.5rem; background-repeat: no-repeat; background-size: 0.38rem 0.38rem;
  background-image: linear-gradient(45deg, transparent 50%, currentColor 50%), linear-gradient(-45deg, transparent 50%, currentColor 50%); background-position: right 1.05rem center, right 0.7rem center;
}
@media (prefers-reduced-motion: reduce) { .nv-control { transition: none; } }`;

export interface FieldProps {
  id: string;
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  children: (aria: { id: string; "aria-describedby"?: string; "aria-invalid"?: true }) => React.ReactNode;
}

/** Label, help text and error, wired to whichever control you render inside. */
export function Field({ id, label, description, error, required, children }: FieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="nv-field">
      <style href="nv-field" precedence="novara">{css}</style>
      <label className="nv-field-label" htmlFor={id}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {description ? <p className="nv-field-note" id={descriptionId}>{description}</p> : null}
      {children({
        id,
        "aria-describedby": [descriptionId, errorId].filter(Boolean).join(" ") || undefined,
        "aria-invalid": error ? true : undefined,
      })}
      {error ? <p className="nv-field-error" id={errorId} role="alert">{error}</p> : null}
    </div>
  );
}
