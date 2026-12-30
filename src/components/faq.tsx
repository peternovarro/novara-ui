"use client";

import * as React from "react";

export interface FaqProps {
  items: readonly { question: string; answer: React.ReactNode }[];
  /** Index open at the start. Pass -1 for none. */
  defaultOpen?: number;
}

const css = `
.nv-faq { width: 100%; border-top: 1px solid var(--novara-color-border); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-faq-item { border-bottom: 1px solid var(--novara-color-border); }
.nv-faq-heading { margin: 0; }
.nv-faq-trigger {
  display: flex; justify-content: space-between; align-items: center; gap: 1.5rem; width: 100%; padding: 1.125rem 0.25rem;
  border: 0; background: none; color: inherit; font: 600 var(--novara-text-base)/1.4 var(--novara-font-body); text-align: left; cursor: pointer;
}
.nv-faq-trigger:hover { color: var(--novara-color-accent); }
.nv-faq-trigger:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -2px; }
.nv-faq-mark { position: relative; flex: none; width: 0.875rem; height: 0.875rem; }
.nv-faq-mark::before, .nv-faq-mark::after { content: ""; position: absolute; top: 50%; left: 0; width: 100%; height: 1.5px; background: currentColor; transition: transform 420ms var(--novara-ease); }
.nv-faq-mark::after { transform: rotate(90deg); }
[aria-expanded="true"] .nv-faq-mark::before { transform: rotate(180deg); }
[aria-expanded="true"] .nv-faq-mark::after { transform: rotate(360deg); }
.nv-faq-panel { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 420ms var(--novara-ease), visibility 420ms; }
.nv-faq-panel[data-open] { grid-template-rows: 1fr; visibility: visible; }
.nv-faq-answer { min-height: 0; overflow: hidden; max-width: 62ch; color: var(--novara-color-textMuted); line-height: 1.65; }
.nv-faq-answer-inner { padding: 0 0.25rem 1.25rem; }
@media (prefers-reduced-motion: reduce) { .nv-faq-panel, .nv-faq-mark::before, .nv-faq-mark::after { transition: none; } }`;

export function Faq({ items, defaultOpen = 0 }: FaqProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const id = React.useId();
  return (
    <div className="nv-faq">
      <style href="nv-faq" precedence="novara">{css}</style>
      {items.map((item, index) => {
        const expanded = open === index;
        return (
          <div className="nv-faq-item" key={item.question}>
            <h3 className="nv-faq-heading">
              <button type="button" className="nv-faq-trigger" id={`${id}-q${index}`} aria-controls={`${id}-a${index}`} aria-expanded={expanded} onClick={() => setOpen(expanded ? -1 : index)}>
                {item.question}
                <span className="nv-faq-mark" aria-hidden="true" />
              </button>
            </h3>
            <div className="nv-faq-panel" id={`${id}-a${index}`} role="region" aria-labelledby={`${id}-q${index}`} data-open={expanded || undefined}>
              <div className="nv-faq-answer"><div className="nv-faq-answer-inner">{item.answer}</div></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
