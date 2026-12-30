import * as React from "react";
import { Field } from "./field";

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id" | "children"> {
  id: string;
  label: string;
  options: readonly SelectOption[];
  description?: string;
  error?: string;
  /** Shown until something is chosen. */
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { id, label, options, description, error, required, placeholder, className = "", ...rest },
  ref,
) {
  const start = rest.value === undefined && rest.defaultValue === undefined && placeholder ? { defaultValue: "" } : {};
  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      {(aria) => (
        <select {...start} {...rest} {...aria} ref={ref} required={required} className={`nv-control ${className}`}>
          {placeholder ? <option value="" disabled>{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} disabled={option.disabled} value={option.value}>{option.label}</option>
          ))}
        </select>
      )}
    </Field>
  );
});
