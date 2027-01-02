"use client";

import * as React from "react";

export interface FaqPaneProps {
  headline?: string;
  groups: readonly { title: string; items: readonly { question: string; /** Blank lines start a new paragraph. */ answer: string; link?: { label: string; href: string } }[] }[];
}

const css = `
.nv-pane { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-pane h2 { max-width: 16ch; margin: 0 0 clamp(1.5rem, 5cqw, 3.5rem); font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-pane h3 { margin: 2rem 0 0.25rem; color: var(--novara-color-textMuted); font: 600 1rem/1.5 var(--novara-font-body); }
.nv-pane-all > h3:first-child { margin-top: 0; }
.nv-pane h4 { margin: 0; font: inherit; }
.nv-pane-ask { display: flex; align-items: center; justify-content: space-between; gap: 1rem; width: 100%; min-height: 3.25rem; padding: 0.625rem 0; border: 0; border-top: 1px solid var(--novara-color-border); background: none; color: inherit; font: 600 1.0625rem/1.4 var(--novara-font-body); text-align: left; cursor: pointer; transition: color 180ms, padding 420ms var(--novara-ease); }
.nv-pane-ask svg { flex: none; transition: rotate 320ms var(--novara-ease), opacity 200ms; }
.nv-pane-ask[aria-expanded="true"] svg { rotate: 90deg; }
.nv-pane-tell { display: none; padding: 0.25rem 0 1.5rem; scroll-margin-top: 6rem; }
.nv-pane-tell[data-on] { display: block; animation: nv-pane-in 420ms var(--novara-ease); }
.nv-pane-big { display: none; }
.nv-pane-tell p { max-width: 58ch; margin: 0 0 0.875em; font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.65; text-wrap: pretty; }
.nv-pane-acts { display: flex; flex-wrap: wrap; gap: 0 1.5rem; }
.nv-pane-acts :is(a, button) { display: inline-flex; align-items: center; min-height: 2.75rem; padding: 0; border: 0; background: none; color: inherit; font: 700 1rem/1.4 var(--novara-font-body); text-decoration: underline; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.3em; cursor: pointer; }
.nv-pane-acts button { color: var(--novara-color-textMuted); font-weight: 600; text-decoration-color: transparent; }
.nv-pane-acts button:hover { color: inherit; text-decoration-color: currentColor; }
.nv-pane :is(a, button):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@keyframes nv-pane-in { from { opacity: 0; transform: translateY(8px); } }
/* With room for it, the questions stay on the left and the answer has a side to itself. The last row takes up whatever the answer needs. */
@container (min-width: 46rem) {
  .nv-pane-all { display: grid; grid-template-columns: 5fr 7fr; grid-template-rows: repeat(var(--rows), auto) 1fr; column-gap: clamp(3rem, 8cqw, 7rem); }
  .nv-pane-all > :is(h3, h4) { grid-column: 1; }
  .nv-pane-tell { position: sticky; top: 6rem; grid-row: 1 / -1; grid-column: 2; align-self: start; padding: 0; }
  .nv-pane-big { display: block; margin: 0 0 1.25rem !important; font: var(--novara-weight-display, 300) clamp(2rem, 4cqw, 3rem)/1.14 var(--novara-font-display) !important; text-wrap: balance; }
  .nv-pane-ask { color: var(--novara-color-textMuted); }
  .nv-pane-ask:hover, .nv-pane-ask[aria-expanded="true"] { color: var(--novara-color-text); }
  .nv-pane-ask[aria-expanded="true"] { padding-left: 0.75rem; box-shadow: inset 3px 0 var(--novara-color-accent); }
  .nv-pane-ask svg { opacity: 0; }
  .nv-pane-ask[aria-expanded="true"] svg { opacity: 1; rotate: none; }
}
@media (prefers-reduced-motion: reduce) { .nv-pane * { animation: none !important; transition: none !important; } }
@media print { .nv-pane-tell { display: block; } .nv-pane-acts button { display: none; } }`;

/** The part of the address that opens one question. */
export const questionId = (question: string) => question.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");

/** Questions on one side and the answer, large, on the other. Each answer has an address of its own to send to somebody. */
export function FaqPane({ headline, groups }: FaqPaneProps) {
  const [open, setOpen] = React.useState<string | null>(groups[0]?.items[0]?.question ?? null);
  const [copied, setCopied] = React.useState<string | null>(null);
  const root = React.useRef<HTMLElement>(null);
  const id = React.useId();
  const all = groups.flatMap((group) => group.items);
  const known = all.map((item) => questionId(item.question)).join(" ");

  // Opens the one in the address, when they arrive and when they follow a link on the page.
  React.useEffect(() => {
    const look = () => {
      let name = window.location.hash.slice(1);
      try {
        name = decodeURIComponent(name);
      } catch {
        // A stray % in the address. It is used as it is.
      }
      const found = name ? root.current!.querySelector<HTMLElement>(`[data-answer="${CSS.escape(name)}"]`) : null;
      if (!found) return;
      setOpen(found.dataset.question!);
      root.current!.scrollIntoView();
    };
    look();
    window.addEventListener("hashchange", look);
    return () => window.removeEventListener("hashchange", look);
  }, [known]);
  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const press = (question: string) => {
    // Where the answer has its own side there is always one showing. Otherwise a second press folds it up.
    const beside = getComputedStyle(root.current!.querySelector(".nv-pane-all")!).display === "grid";
    setOpen(open === question && !beside ? null : question);
  };
  const share = (question: string) => {
    const address = new URL(window.location.href);
    address.hash = questionId(question);
    void navigator.clipboard?.writeText(address.href).then(() => setCopied(question), () => undefined);
  };
  return (
    <section ref={root} className="nv-pane" aria-label={headline ?? "Questions"} style={{ scrollMarginTop: "5rem" }}>
      <style href="nv-faq-pane" precedence="novara">{css}</style>
      {headline ? <h2>{headline}</h2> : null}
      <div className="nv-pane-all" style={{ "--rows": all.length + groups.length } as React.CSSProperties}>
        {groups.map((group) => [
          <h3 key={group.title}>{group.title}</h3>,
          ...group.items.flatMap((item) => {
            const name = questionId(item.question);
            const on = open === item.question;
            return [
              <h4 key={name}><button type="button" className="nv-pane-ask" id={`${id}-${name}`} aria-expanded={on} aria-controls={`${id}-${name}-a`} onClick={() => press(item.question)}>{item.question}<svg width="9" height="14" viewBox="0 0 9 14" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M1.5 1l6 6-6 6" /></svg></button></h4>,
              <div key={`${name}-a`} className="nv-pane-tell" id={`${id}-${name}-a`} role="region" aria-labelledby={`${id}-${name}`} data-on={on || undefined} data-answer={name} data-question={item.question}>
                <p className="nv-pane-big" aria-hidden="true">{item.question}</p>
                {item.answer.split(/\n\s*\n/).map((text) => <p key={text}>{text}</p>)}
                <div className="nv-pane-acts">
                  {item.link ? <a href={item.link.href}>{item.link.label}</a> : null}
                  <button type="button" aria-live="polite" onClick={() => share(item.question)}>{copied === item.question ? "Copied" : "Copy a link to this"}</button>
                </div>
              </div>,
            ];
          }),
        ])}
      </div>
    </section>
  );
}
