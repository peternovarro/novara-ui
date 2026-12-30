import * as React from "react";
import { Field } from "./field";

export interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> {
  id: string;
  label: string;
  description?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { id, label, description, error, required, rows = 4, className = "", ...rest },
  ref,
) {
  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      {(aria) => <textarea {...rest} {...aria} ref={ref} rows={rows} required={required} className={`nv-control ${className}`} />}
    </Field>
  );
});
