import * as React from "react";
import { Field, controlSurface } from "./field";

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id" | "required" | "children"> {
  id: string;
  label: string;
  options: readonly SelectOption[];
  description?: string;
  error?: string;
  required?: boolean;
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { id, label, options, description, error, required, placeholder, style, ...rest },
  ref,
) {
  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      {(aria) => (
        <select {...rest} {...aria} ref={ref} data-novara-component="select" required={required} style={{ ...controlSurface, ...style }}>
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map((option) => (
            <option key={option.value} disabled={option.disabled} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
});
