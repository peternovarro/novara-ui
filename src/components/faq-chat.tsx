"use client";

import * as React from "react";

export interface FaqChatProps {
  headline?: string;
  intro?: string;
  /** The first thing said, before anyone has asked. */
  greeting: string;
  /** Ready-made questions and answers. Nobody types, so nothing here can be made up. */
  items: readonly { question: string; answer: string }[];
  /** Who is answering. */
  from?: { name: string; photo?: string };
  /** What to offer when the answer is not here. */
  fallback?: { text: string; label: string; href: string };
}

const css = `
.nv-chat { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-chat-head h2 { margin: 0; font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-chat-head > p { max-width: 40ch; margin: 1rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-chat-box { display: flex; flex-direction: column; min-width: 0; border: 1px solid var(--novara-color-border); border-radius: calc(var(--novara-radius-lg) + 10px); background: var(--novara-color-bgAlt); overflow: hidden; }
/* Without overflow-anchor, Safari holds on to a line in here and moves the whole page when the box scrolls. */
.nv-chat-log { display: flex; flex-direction: column; gap: 0.5rem; box-sizing: border-box; height: 18rem; margin: 0; padding: 1.25rem 1rem; overflow-y: auto; overscroll-behavior: contain; overflow-anchor: none; list-style: none; }
.nv-chat-log:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -3px; }
.nv-chat-line { display: flex; align-items: flex-end; gap: 0.5rem; max-width: min(88%, 32rem); animation: nv-chat-in 420ms var(--novara-ease); transform-origin: 0 100%; }
.nv-chat-line p { margin: 0; padding: 0.6875rem 1rem; border-radius: 1.25rem 1.25rem 1.25rem 0.375rem; background: var(--novara-color-surface); font-weight: 500; line-height: 1.5; overflow-wrap: anywhere; }
.nv-chat-line[data-mine] { align-self: flex-end; transform-origin: 100% 100%; }
.nv-chat-line[data-mine] p { border-radius: 1.25rem 1.25rem 0.375rem 1.25rem; background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-chat-line img { flex: none; width: 2rem; height: 2rem; border-radius: 50%; object-fit: cover; }
.nv-chat-line span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.nv-chat-dots { display: flex; gap: 0.25rem; padding: 1.0625rem 1rem !important; }
.nv-chat-dots i { width: 0.4375rem; height: 0.4375rem; border-radius: 50%; background: currentColor; opacity: 0.35; animation: nv-chat-dot 1.1s infinite; }
.nv-chat-dots i:nth-child(2) { animation-delay: 140ms; }
.nv-chat-dots i:nth-child(3) { animation-delay: 280ms; }
.nv-chat-ask { padding: 0.875rem 1rem 1rem; border-top: 1px solid var(--novara-color-border); }
.nv-chat-ask > p { margin: 0 0 0.625rem; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 600; line-height: 1.5; }
.nv-chat-ask > p:last-child { margin: 0.75rem 0 0; }
.nv-chat-ask a { display: inline-block; color: var(--novara-color-text); font-weight: 700; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.25em; }
.nv-chat-chips { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.nv-chat-chips button { min-height: 2.75rem; padding: 0.5rem 1rem; border: 1px solid var(--novara-color-borderStrong); border-radius: 1.375rem; background: none; color: inherit; font: 600 0.9375rem/1.3 var(--novara-font-body); text-align: left; cursor: pointer; transition: background-color 160ms, border-color 160ms; }
.nv-chat-chips button:hover { border-color: var(--novara-color-text); background: color-mix(in oklab, currentColor 8%, transparent); }
.nv-chat-chips button[aria-disabled="true"] { opacity: 0.45; cursor: default; }
.nv-chat :is(a, button):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@container (min-width: 56rem) { .nv-chat-grid[data-two] { grid-template-columns: 5fr 7fr; } .nv-chat-log { height: 23rem; padding: 1.5rem; } .nv-chat-ask { padding: 1rem 1.5rem 1.25rem; } }
.nv-chat-grid { display: grid; gap: 2rem clamp(2rem, 6cqw, 5rem); align-items: start; }
@keyframes nv-chat-in { from { opacity: 0; transform: translateY(10px) scale(0.94); } }
@keyframes nv-chat-dot { 30% { opacity: 1; transform: translateY(-3px); } 60%, 100% { opacity: 0.35; transform: none; } }
@media (prefers-reduced-motion: reduce) { .nv-chat-line, .nv-chat-dots i { animation: none; } }`;

/** Common questions as a conversation. Press one and the answer comes back, always in words you wrote yourself. */
export function FaqChat({ headline, intro, greeting, items, from, fallback }: FaqChatProps) {
  const [asked, setAsked] = React.useState<readonly number[]>([]);
  const [typing, setTyping] = React.useState(false);
  const timer = React.useRef(0);
  const log = React.useRef<HTMLOListElement>(null);
  const chips = React.useRef<HTMLDivElement>(null);
  const slot = React.useRef(-1);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  React.useEffect(() => {
    // Only the box scrolls. The page stays where it was.
    if (asked.length) log.current?.scrollTo?.({ top: log.current.scrollHeight, behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [asked, typing]);

  React.useEffect(() => {
    if (slot.current < 0) return;
    // The question they pressed has gone, so the next one along takes its place for the keyboard.
    const next = chips.current?.querySelectorAll("button");
    (next?.[Math.min(slot.current, next.length - 1)] ?? log.current)?.focus({ preventScroll: true });
    slot.current = -1;
  }, [asked]);

  const ask = (index: number, from: number) => {
    if (typing) return;
    slot.current = from;
    setAsked([...asked, index]);
    setTyping(true);
    // About as long as somebody quick would take, and never long enough to be annoying.
    timer.current = window.setTimeout(() => setTyping(false), Math.min(1300, 450 + items[index]!.answer.length * 5));
  };
  const left = items.map((_, index) => index).filter((index) => !asked.includes(index));
  const face = from?.photo ? <img src={from.photo} alt="" /> : null;
  const said = (text: React.ReactNode) => <>{face}<p><span>{from?.name ?? "Answer"}: </span>{text}</p></>;
  return (
    <section className="nv-chat" aria-label={headline ?? "Questions"}>
      <style href="nv-faq-chat" precedence="novara">{css}</style>
      <div className="nv-chat-grid" data-two={headline || intro ? true : undefined}>
        {headline || intro ? <div className="nv-chat-head">{headline ? <h2>{headline}</h2> : null}{intro ? <p>{intro}</p> : null}</div> : null}
        <div className="nv-chat-box">
          <ol ref={log} className="nv-chat-log" role="log" aria-label="Questions and answers" tabIndex={0}>
            <li className="nv-chat-line">{said(greeting)}</li>
            {asked.map((index, at) => (
              <React.Fragment key={index}>
                <li className="nv-chat-line" data-mine=""><p><span>You: </span>{items[index]!.question}</p></li>
                {typing && at === asked.length - 1 ? <li className="nv-chat-line" aria-hidden="true">{face}<p className="nv-chat-dots"><i /><i /><i /></p></li> : <li className="nv-chat-line">{said(items[index]!.answer)}</li>}
              </React.Fragment>
            ))}
          </ol>
          <div className="nv-chat-ask">
            <p>{left.length ? "Ask about" : "That is everything people usually ask."}</p>
            {left.length ? <div ref={chips} className="nv-chat-chips">{left.map((index, at) => <button key={index} type="button" aria-disabled={typing || undefined} onClick={() => ask(index, at)}>{items[index]!.question}</button>)}</div> : null}
            {fallback ? <p>{fallback.text} <a href={fallback.href}>{fallback.label}</a></p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
