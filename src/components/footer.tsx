import * as React from "react";

export interface FooterProps {
  brand: string;
  tagline?: string;
  columns?: readonly { title: string; links: readonly { label: string; href: string }[] }[];
  /** The last line, such as a copyright or company number. */
  legal?: React.ReactNode;
}

const css = `
.nv-footer { container-type: inline-size; width: 100%; border-top: 1px solid var(--novara-color-border); background: var(--novara-color-bg); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-footer-grid { display: grid; gap: 2rem; padding: 2.5rem var(--novara-gutter, 1.25rem); }
.nv-footer-brand { margin: 0; font: var(--novara-weight-title, 400) 1.625rem/1.1 var(--novara-font-display); }
.nv-footer-tagline { max-width: 30ch; margin: 0.625rem 0 0; color: var(--novara-color-textMuted); line-height: 1.6; }
.nv-footer-columns { display: flex; flex-wrap: wrap; gap: 2rem 3.5rem; }
.nv-footer-title { margin: 0 0 0.75rem; font-size: var(--novara-text-sm); font-weight: 700; }
.nv-footer ul { display: grid; gap: 0.5rem; margin: 0; padding: 0; list-style: none; }
.nv-footer a { color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); text-decoration: none; background: linear-gradient(currentColor, currentColor) no-repeat 0 100% / 0 1px; transition: background-size 320ms var(--novara-ease), color 180ms; }
.nv-footer a:is(:hover, :focus-visible) { color: var(--novara-color-text); background-size: 100% 1px; }
.nv-footer-legal { margin: 0 var(--novara-gutter, 1.25rem); padding: 1.25rem 0; border-top: 1px solid var(--novara-color-border); color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
@container (min-width: 40rem) { .nv-footer-grid { grid-template-columns: 1fr auto; } }`;

export function Footer({ brand, tagline, columns = [], legal }: FooterProps) {
  return (
    <footer className="nv-footer">
      <style href="nv-footer" precedence="novara">{css}</style>
      <div className="nv-footer-grid">
        <div>
          <p className="nv-footer-brand">{brand}</p>
          {tagline ? <p className="nv-footer-tagline">{tagline}</p> : null}
        </div>
        <div className="nv-footer-columns">
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="nv-footer-title">{column.title}</p>
              <ul>{column.links.map((link) => <li key={link.label}><a href={link.href}>{link.label}</a></li>)}</ul>
            </nav>
          ))}
        </div>
      </div>
      {legal ? <div className="nv-footer-legal">{legal}</div> : null}
    </footer>
  );
}
