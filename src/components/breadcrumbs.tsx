import * as React from "react";

export interface BreadcrumbsProps {
  /** From the top level down. The last one is the current page. */
  items: readonly { label: string; href?: string }[];
  /** Your router's link component. */
  linkAs?: React.ElementType;
  className?: string;
}

const css = `
.nv-crumbs ol { display: flex; flex-wrap: wrap; margin: 0; padding: 0; color: var(--novara-color-textMuted); font: 600 var(--novara-text-sm)/1.5 var(--novara-font-body); list-style: none; }
.nv-crumbs li { display: flex; align-items: center; min-width: 0; }
.nv-crumbs li + li::before { content: ""; flex: none; width: 0.375rem; height: 0.375rem; margin: 0 0.75rem 0 0.5rem; border: solid currentColor; border-width: 1.5px 1.5px 0 0; transform: rotate(45deg); opacity: 0.6; }
.nv-crumbs a { color: inherit; text-decoration: none; padding: 0.25rem 0; }
.nv-crumbs a:hover { color: var(--novara-color-text); text-decoration: underline; text-underline-offset: 0.25em; }
.nv-crumbs a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-crumbs [aria-current] { overflow: hidden; color: var(--novara-color-text); text-overflow: ellipsis; white-space: nowrap; }`;

export function Breadcrumbs({ items, linkAs: Link = "a", className = "" }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={`nv-crumbs ${className}`}>
      <style href="nv-breadcrumbs" precedence="novara">{css}</style>
      <ol>
        {items.map((item, index) => (
          <li key={item.label}>
            {item.href && index < items.length - 1 ? <Link href={item.href}>{item.label}</Link> : <span aria-current={index === items.length - 1 ? "page" : undefined}>{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
