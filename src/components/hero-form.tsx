"use client";

import * as React from "react";

export interface HeroField {
  /** Sent as this name in the address or to onSearch. */
  name: string;
  label: string;
  /** What sort of answer it takes. Dates and choices open the picker of the phone or computer. */
  kind?: "text" | "date" | "number" | "select";
  /** Choices, for a select. */
  options?: readonly string[];
  placeholder?: string;
  /** Hint for the browser, such as postal-code. */
  autoComplete?: string;
  /** They cannot send the form without it. */
  required?: boolean;
}

export interface HeroFormProps {
  headline: string;
  sub?: string;
  image: { src: string; alt: string };
  /** One to four. More than that belongs on a page of its own. */
  fields: readonly HeroField[];
  submitLabel: string;
  /** Page that reads the answers from its address. */
  action?: string;
  /** Handle it here instead of going to another page. */
  onSearch?: (values: Record<string, string>) => void;
  /** Small print under the form. */
  note?: string;
  as?: "h1" | "h2";
}

const css = `
.nv-heroform { container-type: inline-size; width: 100%; color: #fff; font-family: var(--novara-font-body); }
.nv-heroform-frame { position: relative; isolation: isolate; display: flex; flex-direction: column; justify-content: flex-end; box-sizing: border-box; min-height: clamp(38rem, 58cqw, 46rem); overflow: hidden; padding: 6rem var(--novara-gutter, 1.25rem) clamp(1.5rem, 5cqw, 4rem); }
.nv-heroform-frame > img { position: absolute; z-index: -2; inset: 0; width: 100%; height: 100%; object-fit: cover; animation: nv-heroform-settle 2200ms var(--novara-ease) backwards; }
.nv-heroform-frame::before { content: ""; position: absolute; z-index: -1; inset: 0; background: linear-gradient(to top, rgb(5 9 16 / 0.86), rgb(5 9 16 / 0.5) 48%, rgb(5 9 16 / 0.12) 82%); }
.nv-heroform-title { max-width: 15ch; margin: 0; font: var(--novara-weight-display, 300) clamp(2.625rem, 7.6cqw, 5.75rem)/1.03 var(--novara-font-display); text-wrap: balance; }
.nv-heroform-sub { max-width: 46ch; margin: 1rem 0 0; font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.55; text-wrap: pretty; }
.nv-heroform form { display: grid; gap: 1px; margin-top: clamp(1.5rem, 3.5cqw, 2.5rem); padding: 0.375rem; border-radius: calc(var(--novara-radius-lg) + 6px); background: var(--novara-color-bg); color: var(--novara-color-text); box-shadow: 0 30px 60px -30px rgb(0 0 0 / 0.8); }
.nv-heroform-field { position: relative; display: block; min-width: 0; padding: 0.625rem 1rem 0.5rem; border-radius: var(--novara-radius-lg); transition: background-color 160ms; }
.nv-heroform-field:hover { background: color-mix(in oklab, var(--novara-color-text) 5%, transparent); }
.nv-heroform-field:focus-within { background: color-mix(in oklab, var(--novara-color-accent) 12%, transparent); box-shadow: inset 0 0 0 2px var(--novara-color-accent); }
.nv-heroform-field span { display: block; font-size: var(--novara-text-sm); font-weight: 700; line-height: 1.4; }
.nv-heroform-field :is(input, select) { display: block; box-sizing: border-box; width: 100%; min-width: 0; height: 2rem; margin: 0; padding: 0; border: 0; border-radius: 0; outline: 0; background: none; color: inherit; font: 500 1.0625rem/1.4 var(--novara-font-body); text-align: left; -webkit-appearance: none; appearance: none; }
.nv-heroform-field input::-webkit-date-and-time-value { text-align: left; }
.nv-heroform-field input::placeholder { color: var(--novara-color-textMuted); opacity: 1; }
.nv-heroform-field select { padding-right: 1.5rem; cursor: pointer; background: linear-gradient(45deg, transparent 50%, currentColor 50%) right 0.45rem center / 0.4rem 0.4rem no-repeat, linear-gradient(-45deg, transparent 50%, currentColor 50%) right 0.05rem center / 0.4rem 0.4rem no-repeat; }
.nv-heroform-field option { background: var(--novara-color-bg); color: var(--novara-color-text); }
.nv-heroform form > button { min-height: 3.5rem; margin-top: 0.25rem; padding: 0 1.75rem; border: 0; border-radius: var(--novara-radius-lg); background: var(--novara-color-accent); color: var(--novara-color-bg); font: 700 1.0625rem/1.2 var(--novara-font-body); cursor: pointer; transition: background-color 180ms; }
.nv-heroform form > button:hover { background: color-mix(in oklab, var(--novara-color-accent) 82%, var(--novara-color-text)); }
.nv-heroform form > button:focus-visible { outline: 2px solid var(--novara-color-text); outline-offset: 2px; }
.nv-heroform-note { margin: 1rem 0 0; font-size: var(--novara-text-sm); font-weight: 500; }
@keyframes nv-heroform-settle { from { transform: scale(1.12); } }
@container (min-width: 46rem) {
  .nv-heroform form { grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); grid-template-columns: none; align-items: stretch; max-width: calc(13rem * var(--count) + 12rem); }
  .nv-heroform form > button { margin: 0 0 0 0.375rem; }
  .nv-heroform-field + .nv-heroform-field::before { content: ""; position: absolute; top: 0.875rem; bottom: 0.875rem; left: -1px; width: 1px; background: var(--novara-color-border); }
}
@media (prefers-reduced-motion: reduce) { .nv-heroform-frame > img { animation: none; } }`;

/** A photograph, a promise and the first question. People start straight away instead of hunting for the form. */
export function HeroForm({ headline, sub, image, fields, submitLabel, action, onSearch, note, as: Title = "h1" }: HeroFormProps) {
  return (
    <section className="nv-heroform" aria-label={headline}>
      <style href="nv-hero-form" precedence="novara">{css}</style>
      <div className="nv-heroform-frame">
        <img {...image} fetchPriority="high" />
        <Title className="nv-heroform-title">{headline}</Title>
        {sub ? <p className="nv-heroform-sub">{sub}</p> : null}
        <form
          action={action}
          method="get"
          style={{ "--count": fields.length } as React.CSSProperties}
          onSubmit={(event) => {
            if (!onSearch) return;
            event.preventDefault();
            onSearch(Object.fromEntries([...new FormData(event.currentTarget)].map(([name, value]) => [name, String(value)])));
          }}
        >
          {fields.map(({ name, label, kind = "text", options = [], ...rest }) => (
            <label key={name} className="nv-heroform-field">
              <span>{label}</span>
              {kind === "select"
                ? <select name={name} required={rest.required} defaultValue={rest.placeholder ? "" : undefined}>{rest.placeholder ? <option value="" disabled={rest.required}>{rest.placeholder}</option> : null}{options.map((option) => <option key={option}>{option}</option>)}</select>
                : <input name={name} type={kind} min={kind === "number" ? 1 : undefined} {...rest} />}
            </label>
          ))}
          <button type="submit">{submitLabel}</button>
        </form>
        {note ? <p className="nv-heroform-note">{note}</p> : null}
      </div>
    </section>
  );
}
