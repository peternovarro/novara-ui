"use client";

import * as React from "react";

export interface FaqSearchProps {
  headline: string;
  groups: readonly { title: string; items: readonly { question: string; answer: string }[] }[];
  /** Shown when nothing matches, such as a way to ask a person. */
  fallback?: { text: string; label: string; href: string };
  placeholder?: string;
}

const css = `
.nv-faqs { container-type: inline-size; width: 100%; background: var(--novara-color-bg); color: var(--novara-color-text); font-family: var(--novara-font-body); line-height: 1.6; }
.nv-faqs-grid { display: grid; gap: 2rem clamp(2rem, 7cqw, 6rem); padding: clamp(3.5rem, 9cqw, 7rem) var(--novara-gutter, 1.25rem); }
.nv-faqs h2 { margin: 0 0 1.25rem; font: var(--novara-weight-display, 300) clamp(2rem, 5cqw, 3.5rem)/1.12 var(--novara-font-display); text-wrap: balance; }
.nv-faqs-field { position: relative; display: block; max-width: 26rem; }
.nv-faqs-field svg { position: absolute; top: calc(50% - 8px); left: 1rem; pointer-events: none; }
.nv-faqs-field input { box-sizing: border-box; width: 100%; height: 3rem; padding: 0 1rem 0 2.625rem; border: 1px solid var(--novara-color-borderStrong); border-radius: 1.5rem; background: var(--novara-color-surface); color: inherit; font: 500 1rem/1 var(--novara-font-body); -webkit-appearance: none; appearance: none; }
.nv-faqs-field input::placeholder { color: var(--novara-color-textMuted); opacity: 1; }
.nv-faqs-field input:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-faqs-count { min-height: 1.6em; margin: 0.75rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
.nv-faqs h3 { margin: 0 0 0.25rem; color: var(--novara-color-textMuted); font: 600 var(--novara-text-sm)/1.5 var(--novara-font-body); }
.nv-faqs section + section { margin-top: 2rem; }
.nv-faqs details { border-bottom: 1px solid var(--novara-color-border); }
.nv-faqs summary { display: flex; justify-content: space-between; align-items: center; gap: 1.5rem; min-height: 3.5rem; padding: 0.375rem 0; font-size: var(--novara-text-lg); font-weight: 600; line-height: 1.4; list-style: none; cursor: pointer; }
.nv-faqs summary::-webkit-details-marker { display: none; }
.nv-faqs summary::after { content: ""; flex: none; width: 0.5rem; height: 0.5rem; margin: -0.25rem 0.25rem 0 0; border: solid currentColor; border-width: 0 1.75px 1.75px 0; transform: rotate(45deg); transition: transform 280ms var(--novara-ease); }
.nv-faqs details[open] summary::after { transform: translateY(0.25rem) rotate(225deg); }
.nv-faqs summary:hover { color: var(--novara-color-accent); }
.nv-faqs summary:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; border-radius: 4px; }
.nv-faqs details p { max-width: 62ch; margin: 0; padding: 0 0 1.25rem; color: var(--novara-color-textMuted); animation: nv-faqs-in 420ms var(--novara-ease); }
.nv-faqs mark { border-radius: 2px; background: color-mix(in oklab, var(--novara-color-accent) 38%, transparent); color: var(--novara-color-text); }
.nv-faqs-none { margin: 0; font-size: var(--novara-text-lg); }
.nv-faqs-none a { color: inherit; font-weight: 700; text-underline-offset: 0.2em; }
@keyframes nv-faqs-in { from { opacity: 0; transform: translateY(-6px); } }
@container (min-width: 56rem) { .nv-faqs-grid { grid-template-columns: 5fr 7fr; } .nv-faqs-side { position: sticky; top: 6rem; align-self: start; } }
@media (prefers-reduced-motion: reduce) { .nv-faqs * { animation: none !important; transition: none !important; } }`;

function Marked({ text, find }: { text: string; find: string }) {
  if (!find) return text;
  const at = text.toLowerCase().indexOf(find);
  return at < 0 ? text : <>{text.slice(0, at)}<mark>{text.slice(at, at + find.length)}</mark>{text.slice(at + find.length)}</>;
}

/** For more questions than anyone will scroll through. Typing narrows the list, opens what is left and marks the match. */
export function FaqSearch({ headline, groups, fallback, placeholder = "Search the answers" }: FaqSearchProps) {
  const [text, setText] = React.useState("");
  const find = text.trim().toLowerCase();
  const shown = groups
    .map((group) => ({ ...group, items: group.items.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(find)) }))
    .filter((group) => group.items.length);
  const count = shown.reduce((sum, group) => sum + group.items.length, 0);
  return (
    <section className="nv-faqs" aria-label={headline}>
      <style href="nv-faq-search" precedence="novara">{css}</style>
      <div className="nv-faqs-grid">
        <div className="nv-faqs-side">
          <h2>{headline}</h2>
          <label className="nv-faqs-field">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><circle cx="7" cy="7" r="5" /><path d="M11 11l4 4" /></svg>
            <input type="search" aria-label={placeholder} placeholder={placeholder} value={text} onChange={(event) => setText(event.target.value)} />
          </label>
          <p className="nv-faqs-count" role="status">{find ? `${count} ${count === 1 ? "answer" : "answers"}` : ""}</p>
        </div>
        <div>
          {shown.map((group) => (
            <section key={group.title} aria-label={group.title}>
              <h3>{group.title}</h3>
              {group.items.map((item) => (
                // Typing opens the matches. Clearing the box folds them away again.
                <details key={`${item.question}${find ? "-found" : ""}`} open={find.length > 1 || undefined}>
                  <summary><span><Marked text={item.question} find={find} /></span></summary>
                  <p><Marked text={item.answer} find={find} /></p>
                </details>
              ))}
            </section>
          ))}
          {count ? null : <p className="nv-faqs-none">{fallback ? <>{fallback.text} <a href={fallback.href}>{fallback.label}</a></> : "Nothing matches that. Try a different word."}</p>}
        </div>
      </div>
    </section>
  );
}
