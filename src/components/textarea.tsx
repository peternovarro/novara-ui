import * as React from "react";
import { Field, controlSurface } from "./field";

export interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "required"> {
  id: string;
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { id, label, description, error, required, style, ...rest },
  ref,
) {
  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      {(aria) => (
        <textarea
          {...rest}
          {...aria}
          ref={ref}
          data-novara-component="textarea"
          required={required}
          rows={rest.rows ?? 4}
          style={{ ...controlSurface, resize: "vertical", ...style }}
        />
      )}
    </Field>
  );
});
