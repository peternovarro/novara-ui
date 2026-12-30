import * as React from "react";
import { cssVar } from "./tokens";

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: "div" | "article" | "li";
  padded?: boolean;
}

export const Card = React.forwardRef<HTMLElement, CardProps>(function Card(
  { as: Element = "div", padded = true, style, children, ...rest },
  ref,
) {
  return React.createElement(
    Element,
    {
      ...rest,
      ref,
      "data-novara-component": "card",
      style: {
        background: cssVar.surface,
        borderColor: cssVar.border,
        borderRadius: cssVar.radiusLg,
        borderStyle: "solid",
        borderWidth: 1,
        color: cssVar.text,
        fontFamily: cssVar.fontBody,
        padding: padded ? cssVar.spaceLg : undefined,
        ...style,
      },
    },
    children,
  );
});
