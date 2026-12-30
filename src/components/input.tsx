import * as React from "react";
import { Field } from "./field";

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> {
  id: string;
  label: string;
  description?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { id, label, description, error, required, className = "", ...rest },
  ref,
) {
  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      {(aria) => <input {...rest} {...aria} ref={ref} required={required} className={`nv-control ${className}`} />}
    </Field>
  );
});
