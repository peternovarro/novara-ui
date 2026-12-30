import * as React from "react";

export interface OdometerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  value: number;
  /** Any Intl.NumberFormat options, such as { style: "currency", currency: "GBP" }. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Milliseconds for the wheels to settle. */
  duration?: number;
}

const css = `
.nv-odometer { display: inline-flex; line-height: 1.15; font-variant-numeric: tabular-nums; }
.nv-odometer-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.nv-odometer-window { display: inline-block; height: 1.15em; overflow: hidden; }
.nv-odometer-wheel { display: block; transition: transform var(--turn) var(--novara-ease); }
.nv-odometer-wheel span { display: block; height: 1.15em; text-align: center; }
@media (prefers-reduced-motion: reduce) { .nv-odometer-wheel { transition: none; } }`;

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function Odometer({ value, format, locale = "en-GB", duration = 900, className = "", style, ...rest }: OdometerProps) {
  const text = new Intl.NumberFormat(locale, format).format(value);
  const characters = text.split("");
  return (
    <span {...rest} className={`nv-odometer ${className}`} style={{ ...style, "--turn": `${duration}ms` } as React.CSSProperties}>
      <style href="nv-odometer" precedence="novara">{css}</style>
      <span className="nv-odometer-sr">{text}</span>
      {characters.map((character, index) => {
        // Keyed from the right, so units stay units when the number gains a digit.
        const key = characters.length - index;
        if (!/\d/.test(character)) return <span key={`${key}${character}`} aria-hidden="true">{character}</span>;
        return (
          <span key={key} className="nv-odometer-window" aria-hidden="true">
            <span className="nv-odometer-wheel" style={{ transform: `translateY(${Number(character) * -10}%)` }}>
              {DIGITS.map((digit) => <span key={digit}>{digit}</span>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}
