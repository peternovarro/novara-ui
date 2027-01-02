"use client";

import * as React from "react";
import { richText } from "./article";
import { Contents } from "./contents";

export interface PolicyProps {
  title: string;
  /** When it last changed, as 2027-03-14. */
  updated: string;
  intro?: string;
  /** Each part has the full wording, and a line saying what it means. Links as [words](/address) and **bold** work in both. */
  parts: readonly { heading: string; short?: string; body: readonly (string | readonly string[])[] }[];
  /** Who to ask about it. */
  contact?: { text: string; label: string; href: string };
  locale?: string;
  as?: "h1" | "h2";
}

const css = `
.nv-policy { container-type: inline-size; width: 100%; background: var(--novara-color-bg); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-policy-in { box-sizing: border-box; padding: clamp(3rem, 7cqw, 6rem) var(--novara-gutter, 1.25rem) clamp(3.5rem, 8cqw, 7rem); }
.nv-policy-title { margin: 0; font: var(--novara-weight-display, 300) clamp(2.5rem, 7.5cqw, 5rem)/1.04 var(--novara-font-display); letter-spacing: -0.015em; text-wrap: balance; }
.nv-policy-intro { max-width: 50ch; margin: 1.25rem 0 0; font-size: clamp(1.125rem, 2.2cqw, 1.375rem); font-weight: 500; line-height: 1.55; text-wrap: pretty; }
.nv-policy-line { display: flex; flex-wrap: wrap; align-items: center; gap: 0 1.5rem; margin: 1.25rem 0 0; color: var(--novara-color-textMuted); font-weight: 600; }
.nv-policy-line button { min-height: 2.75rem; padding: 0; border: 0; background: none; color: var(--novara-color-text); font: 700 var(--novara-text-base)/1 var(--novara-font-body); text-decoration: underline var(--novara-color-accent) 2px; text-underline-offset: 0.3em; cursor: pointer; }
.nv-policy-fold { margin: 2rem 0 0; border-block: 1px solid var(--novara-color-border); }
.nv-policy-fold summary { display: flex; align-items: center; min-height: 3.25rem; font-weight: 700; cursor: pointer; }
.nv-policy-fold ol { display: grid; margin: 0 0 1rem; padding-left: 1.5rem; }
.nv-policy-fold li a { display: block; padding: 0.625rem 0; color: inherit; font-weight: 600; text-underline-offset: 0.25em; }
.nv-policy-side { display: none; }
.nv-policy-part { padding-top: clamp(2.25rem, 5cqw, 3.5rem); scroll-margin-top: 4rem; }
.nv-policy-part h3 { margin: 0 0 1rem; font: var(--novara-weight-title, 400) clamp(1.625rem, 3.6cqw, 2.125rem)/1.2 var(--novara-font-display); text-wrap: balance; }
.nv-policy-short { margin: 0 0 1.25rem; padding: 1rem 1.125rem; border-radius: calc(var(--novara-radius-md) + 4px); background: color-mix(in oklab, var(--novara-color-accent) 15%, var(--novara-color-bg)); font-weight: 600; line-height: 1.5; text-wrap: pretty; }
.nv-policy-short b { display: block; margin-bottom: 0.25rem; font-size: var(--novara-text-sm); font-weight: 700; }
.nv-policy-words { max-width: 40rem; font-size: 1.0625rem; font-weight: 500; line-height: 1.75; }
.nv-policy-words > * { margin: 0 0 1.125rem; }
.nv-policy-words > :last-child { margin-bottom: 0; }
.nv-policy-words p { text-wrap: pretty; }
.nv-policy-words ul { display: grid; gap: 0.5rem; padding-left: 1.375rem; }
.nv-policy-words li::marker { color: var(--novara-color-accent); }
.nv-policy :is(.nv-policy-words, .nv-policy-short, .nv-policy-ask) a { color: inherit; font-weight: 700; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.22em; }
.nv-policy :is(a, button, summary):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-policy-ask { max-width: 40rem; margin: clamp(2.5rem, 6cqw, 4rem) 0 0; padding-top: 1.5rem; border-top: 1px solid var(--novara-color-border); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; }
@container (min-width: 62rem) {
  .nv-policy-fold { display: none; }
  .nv-policy-grid { display: grid; grid-template-columns: 14rem minmax(0, 1fr); gap: 0 clamp(3rem, 6cqw, 6rem); margin-top: 1.5rem; }
  .nv-policy-side { display: block; padding-top: 3.5rem; }
  .nv-policy .nv-policy-side > * { position: sticky; top: 7rem; }
  .nv-policy-part { display: grid; grid-template-columns: minmax(0, 1fr) 15rem; gap: 0 clamp(2rem, 4cqw, 3.5rem); align-items: start; }
  .nv-policy-part h3 { grid-column: 1 / -1; }
  .nv-policy-words { grid-row: 2; grid-column: 1; }
  .nv-policy-short { grid-row: 2; grid-column: 2; margin: 0.25rem 0 0; }
}
@media print { .nv-policy-side, .nv-policy-fold, .nv-policy-line button { display: none !important; } .nv-policy-part { break-inside: avoid; } }`;

const slug = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "part";

/** Privacy, terms or returns, with what each part means said plainly beside the full wording. */
export function Policy({ title, updated, intro, parts, contact, locale = "en-GB", as: Title = "h1" }: PolicyProps) {
  const list = parts.map((part, index) => {
    const id = slug(part.heading);
    const before = parts.slice(0, index).filter((other) => slug(other.heading) === id).length;
    return { ...part, id: before ? `${id}-${before + 1}` : id, label: part.heading };
  });
  return (
    <article className="nv-policy">
      <style href="nv-policy" precedence="novara">{css}</style>
      <div className="nv-policy-in">
        <header>
          <Title className="nv-policy-title">{title}</Title>
          {intro ? <p className="nv-policy-intro">{intro}</p> : null}
          <div className="nv-policy-line">
            <span>Last changed <time dateTime={updated}>{new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${updated.slice(0, 10)}T00:00:00Z`))}</time></span>
            <button type="button" onClick={() => window.print()}>Print it</button>
          </div>
        </header>
        {list.length > 2 ? <details className="nv-policy-fold"><summary>On this page</summary><ol>{list.map((part) => <li key={part.id}><a href={`#${part.id}`}>{part.heading}</a></li>)}</ol></details> : null}
        <div className="nv-policy-grid">
          <div className="nv-policy-side">{list.length > 2 ? <Contents items={list} /> : null}</div>
          <div>
            {list.map((part) => (
              <section key={part.id} id={part.id} className="nv-policy-part" aria-labelledby={`${part.id}-title`}>
                <h3 id={`${part.id}-title`}>{part.heading}</h3>
                {part.short ? <p className="nv-policy-short"><b>In short</b>{richText(part.short)}</p> : null}
                <div className="nv-policy-words">{part.body.map((block, index) => (typeof block === "string" ? <p key={index}>{richText(block)}</p> : <ul key={index}>{block.map((entry) => <li key={entry}>{richText(entry)}</li>)}</ul>))}</div>
              </section>
            ))}
            {contact ? <p className="nv-policy-ask">{contact.text} <a href={contact.href}>{contact.label}</a></p> : null}
          </div>
        </div>
      </div>
    </article>
  );
}
