import * as React from "react";
import { Field, controlSurface } from "./field";

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "required"> {
  id: string;
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { id, label, description, error, required, style, ...rest },
  ref,
) {
  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      {(aria) => <input {...rest} {...aria} ref={ref} data-novara-component="input" required={required} style={{ ...controlSurface, ...style }} />}
    </Field>
  );
});
