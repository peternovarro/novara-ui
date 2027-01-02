"use client";

import * as React from "react";

export interface CaseStudyProps {
  headline?: string;
  /** Two to six pieces of work. */
  cases: readonly {
    client: string;
    /** What changed, in one sentence. */
    result: string;
    image: { src: string; alt: string };
    /** Up to three numbers that show it. */
    figures?: readonly { value: string; label: string }[];
    quote?: { text: string; name: string; role?: string };
    link?: { label: string; href: string };
  }[];
}

const css = `
.nv-cases { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-cases > h2 { max-width: 18ch; margin: 0 0 clamp(1.5rem, 4cqw, 3rem); font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-cases-tabs { display: flex; gap: 0.25rem 1.5rem; margin: -0.375rem calc(var(--novara-gutter, 1.25rem) * -1); padding: 0.375rem var(--novara-gutter, 1.25rem); overflow-x: auto; scrollbar-width: none; }
.nv-cases-tabs::-webkit-scrollbar { display: none; }
.nv-cases-tabs button { position: relative; flex: none; min-height: 3rem; padding: 0; border: 0; background: none; color: var(--novara-color-textMuted); font: var(--novara-weight-title, 400) 1.375rem/1.2 var(--novara-font-display); text-align: left; cursor: pointer; transition: color 200ms, translate 420ms var(--novara-ease); }
.nv-cases-tabs button:hover, .nv-cases-tabs [aria-selected="true"] { color: var(--novara-color-text); }
.nv-cases-tabs button::after { content: ""; position: absolute; inset: auto 0 0.375rem; height: 2px; background: var(--novara-color-accent); scale: 0 1; transform-origin: 0 50%; transition: scale 420ms var(--novara-ease); }
.nv-cases-tabs [aria-selected="true"]::after { scale: 1; }
.nv-cases button:focus-visible, .nv-cases a:focus-visible, .nv-cases-one:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
/* Every one of them takes up the same space, so the page below does not move when another is chosen. */
.nv-cases-all { display: grid; margin-top: 1rem; }
.nv-cases-one { grid-area: 1 / 1; display: grid; align-content: start; gap: 1.5rem; visibility: hidden; opacity: 0; transition: opacity 320ms, visibility 320ms; }
.nv-cases-one[data-on] { visibility: visible; opacity: 1; }
.nv-cases-one > img { display: block; width: 100%; aspect-ratio: 3 / 2; border-radius: calc(var(--novara-radius-lg) + 4px); object-fit: cover; }
.nv-cases-one[data-on] > img { animation: nv-cases-in 900ms var(--novara-ease); }
.nv-cases-result { max-width: 24ch; margin: 0; font: var(--novara-weight-display, 300) clamp(1.75rem, 4.4cqw, 2.875rem)/1.16 var(--novara-font-display); text-wrap: balance; }
.nv-cases-figures { display: flex; flex-wrap: wrap; gap: 1rem clamp(1.5rem, 4cqw, 3rem); margin: 0; }
.nv-cases-figures div { display: flex; flex-direction: column-reverse; }
.nv-cases-figures dd { margin: 0; font: var(--novara-weight-display, 300) clamp(2.25rem, 5cqw, 3.25rem)/1.1 var(--novara-font-display); font-variant-numeric: lining-nums; }
.nv-cases-figures dt { max-width: 18ch; color: var(--novara-color-textMuted); font-weight: 600; line-height: 1.4; }
.nv-cases-one figure { margin: 0; padding-top: 1.25rem; border-top: 1px solid var(--novara-color-border); }
.nv-cases-one blockquote { max-width: 46ch; margin: 0; font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-cases-one figcaption { margin-top: 0.625rem; font-weight: 700; line-height: 1.45; }
.nv-cases-one figcaption span { color: var(--novara-color-textMuted); font-weight: 500; }
.nv-cases-one a { display: flex; align-items: center; width: fit-content; min-height: 2.75rem; margin-top: -0.5rem; color: inherit; font-weight: 700; line-height: 1.5; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.3em; }
@container (min-width: 60rem) {
  .nv-cases-grid { display: grid; grid-template-columns: 13rem minmax(0, 1fr); gap: clamp(2rem, 5cqw, 4.5rem); }
  .nv-cases-tabs { flex-direction: column; margin: 0; padding: 0; overflow: visible; }
  .nv-cases-tabs button { min-height: 2.75rem; padding: 0.375rem 0; font-size: 1.625rem; }
  .nv-cases-tabs button::after { inset: 50% auto auto -1.75rem; width: 1rem; }
  .nv-cases-tabs [aria-selected="true"] { translate: 1.75rem 0; }
  .nv-cases-all { margin: 0; }
  .nv-cases-one { grid-template-columns: 1fr 1fr; gap: 1.5rem clamp(2rem, 4cqw, 3.5rem); }
  .nv-cases-one > img { grid-row: 1 / span 9; height: 100%; min-height: 30rem; aspect-ratio: auto; }
  .nv-cases-one > :not(img) { grid-column: 2; }
}
@keyframes nv-cases-in { from { clip-path: inset(0 0 100% 0 round 1rem); } to { clip-path: inset(0 round 1rem); } }
@media (prefers-reduced-motion: reduce) { .nv-cases *, .nv-cases *::after { animation: none !important; transition: none !important; } }`;

/** Work you have done, told through what it changed. Choose a client to see the picture, the numbers and what they said. */
export function CaseStudy({ headline, cases }: CaseStudyProps) {
  const [on, setOn] = React.useState(0);
  const id = React.useId();
  const tabs = React.useRef<HTMLDivElement>(null);
  const choose = (index: number) => {
    setOn(index);
    const tab = tabs.current!.children[index] as HTMLElement;
    tab.focus({ preventScroll: true });
    // Only the row of names moves, never the page.
    tabs.current!.scrollTo?.({ left: tab.offsetLeft - tabs.current!.offsetLeft - 20, behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const to = { ArrowRight: on + 1, ArrowDown: on + 1, ArrowLeft: on - 1, ArrowUp: on - 1, Home: 0, End: cases.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    choose((to + cases.length) % cases.length);
  };
  return (
    <section className="nv-cases" aria-label={headline ?? "Our work"}>
      <style href="nv-case-study" precedence="novara">{css}</style>
      {headline ? <h2>{headline}</h2> : null}
      <div className="nv-cases-grid">
        <div ref={tabs} className="nv-cases-tabs" role="tablist" aria-label="Clients" onKeyDown={onKeyDown}>
          {cases.map((entry, index) => <button key={entry.client} type="button" role="tab" id={`${id}-t${index}`} aria-controls={`${id}-p${index}`} aria-selected={index === on} tabIndex={index === on ? 0 : -1} onClick={() => choose(index)}>{entry.client}</button>)}
        </div>
        <div className="nv-cases-all">
          {cases.map((entry, index) => (
            <div key={entry.client} className="nv-cases-one" role="tabpanel" id={`${id}-p${index}`} aria-labelledby={`${id}-t${index}`} data-on={index === on || undefined}>
              <img {...entry.image} loading="lazy" />
              <p className="nv-cases-result">{entry.result}</p>
              {entry.figures?.length ? <dl className="nv-cases-figures">{entry.figures.map((figure) => <div key={figure.label}><dt>{figure.label}</dt><dd>{figure.value}</dd></div>)}</dl> : null}
              {entry.quote ? <figure><blockquote>“{entry.quote.text}”</blockquote><figcaption>{entry.quote.name}{entry.quote.role ? <span>, {entry.quote.role}</span> : null}</figcaption></figure> : null}
              {entry.link ? <a href={entry.link.href}>{entry.link.label}</a> : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
