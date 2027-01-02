"use client";

import * as React from "react";
import { Button } from "./button";
import { Input } from "./input";
import { Textarea } from "./textarea";

export interface EnquiryQuestion {
  /** Name used when the answers are sent. */
  name: string;
  /** One question, asked the way you would say it. */
  question: string;
  /** Why you ask, or an example. */
  help?: string;
  /** Answers to tap. Leave it out for a box to type in. */
  choices?: readonly string[];
  /** What goes in the box. */
  kind?: "text" | "long" | "email" | "phone";
  /** Lets them skip it. */
  optional?: boolean;
}

export interface EnquiryProps {
  headline?: string;
  /** Asked in this order. Four to six is plenty. */
  questions: readonly EnquiryQuestion[];
  /** Sends the answers. Throw to show the error. */
  onSend?: (answers: Record<string, string>) => void | Promise<void>;
  /** Posts the answers as JSON to this address when onSend is not given. One of the two is needed. */
  action?: string;
  submitLabel?: string;
  /** Shown once it has gone. Say when you will reply. */
  thanks?: string;
}

const css = `
.nv-enq { container-type: inline-size; width: 100%; max-width: 44rem; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-enq-head { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; min-height: 1.5rem; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 600; font-variant-numeric: tabular-nums; }
.nv-enq-head h2 { margin: 0; color: var(--novara-color-text); font: inherit; }
.nv-enq-bar { height: 3px; margin: 0.75rem 0 clamp(2rem, 7cqw, 3.5rem); background: var(--novara-color-border); }
.nv-enq-bar i { display: block; height: 100%; background: var(--novara-color-accent); transform: scaleX(var(--p)); transform-origin: left; transition: transform 520ms var(--novara-ease); }
.nv-enq-step { min-height: 21rem; animation: nv-enq-next 460ms var(--novara-ease); }
.nv-enq-step[data-back] { animation-name: nv-enq-back; }
.nv-enq-ask { margin: 0; outline: none; font: var(--novara-weight-display, 300) clamp(1.875rem, 6.5cqw, 3rem)/1.12 var(--novara-font-display); text-wrap: balance; }
.nv-enq-help { max-width: 46ch; margin: 0.75rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); line-height: 1.55; }
.nv-enq-choices { display: grid; gap: 0.625rem; margin: 1.75rem 0 0; padding: 0; list-style: none; }
.nv-enq-choices button { display: flex; justify-content: space-between; align-items: center; gap: 1rem; box-sizing: border-box; width: 100%; min-height: 3.5rem; padding: 0.75rem 1.125rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: none; color: inherit; font: 600 1.0625rem/1.3 var(--novara-font-body); text-align: left; cursor: pointer; transition: background-color 180ms, border-color 180ms, color 180ms; }
.nv-enq-choices button:hover { border-color: var(--novara-color-text); }
.nv-enq-choices button[aria-pressed="true"] { border-color: transparent; background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-enq-choices svg { flex: none; opacity: 0; }
.nv-enq-choices [aria-pressed="true"] svg { opacity: 1; }
.nv-enq-choices button:focus-visible, .nv-enq-check button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-enq-box { margin-top: 1.75rem; }
.nv-enq-box .nv-field-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.nv-enq-box .nv-control { min-height: 3.5rem; font-size: 1.125rem; }
.nv-enq-keys { display: flex; flex-wrap: wrap; gap: 0.625rem; margin-top: 1.75rem; }
.nv-enq-check { margin: 1.5rem 0 0; border-top: 1px solid var(--novara-color-border); }
.nv-enq-check > div { display: grid; grid-template-columns: 1fr auto; gap: 0.125rem 1rem; padding: 0.875rem 0; border-bottom: 1px solid var(--novara-color-border); }
.nv-enq-check dt { color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
.nv-enq-check dd { grid-row: 2; margin: 0; font-weight: 600; line-height: 1.45; overflow-wrap: anywhere; white-space: pre-line; }
.nv-enq-check button { grid-row: 1 / span 2; grid-column: 2; align-self: center; min-height: 2.75rem; padding: 0 0.25rem; border: 0; background: none; color: inherit; font: 600 var(--novara-text-sm)/1 var(--novara-font-body); text-decoration: underline; text-underline-offset: 0.3em; cursor: pointer; }
.nv-enq-wrong { margin: 1.25rem 0 0; color: var(--novara-color-danger); font-weight: 600; line-height: 1.5; }
.nv-enq-done { display: grid; align-content: start; justify-items: start; min-height: 21rem; outline: none; }
.nv-enq-done svg { color: var(--novara-color-success); }
.nv-enq-done path { stroke-dasharray: 60; animation: nv-enq-draw 700ms 120ms var(--novara-ease) backwards; }
@keyframes nv-enq-next { from { opacity: 0; transform: translateX(2rem); } }
@keyframes nv-enq-back { from { opacity: 0; transform: translateX(-2rem); } }
@keyframes nv-enq-draw { from { stroke-dashoffset: 60; } }
@media (prefers-reduced-motion: reduce) { .nv-enq * { animation: none !important; transition: none !important; } }`;

const INPUT = { text: {}, long: {}, email: { type: "email", inputMode: "email", autoComplete: "email" }, phone: { type: "tel", inputMode: "tel", autoComplete: "tel" } } as const;

function problem({ kind = "text", optional }: EnquiryQuestion, value: string) {
  const text = value.trim();
  if (!text) return optional ? "" : "Write something here to carry on";
  if (kind === "email" && !/^\S+@\S+\.\S+$/.test(text)) return "Check the address, such as name@example.com";
  if (kind === "phone" && text.replace(/\D/g, "").length < 7) return "That looks too short for a phone number";
  return "";
}

/** One question at a time, then a last look at every answer before it goes. */
export function Enquiry({ headline, questions, onSend, action, submitLabel = "Send", thanks = "We will reply within one working day." }: EnquiryProps) {
  const id = React.useId();
  const [at, setAt] = React.useState(0);
  const [back, setBack] = React.useState(false);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [error, setError] = React.useState("");
  const [state, setState] = React.useState<"idle" | "sending" | "sent" | "failed" | "unconnected">("idle");
  const heading = React.useRef<HTMLHeadingElement>(null);
  const moved = React.useRef(false);
  // Set when they came from the last page to change one thing, so they go straight back to it.
  const fixing = React.useRef(false);
  const timer = React.useRef(0);
  const ask = questions[at];
  const sent = state === "sent";

  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  React.useEffect(() => {
    // Nobody wants the page to jump to a form they have not touched.
    if (moved.current) heading.current?.focus({ preventScroll: true });
  }, [at, sent]);

  const go = (to: number, backwards = false) => {
    moved.current = true;
    window.clearTimeout(timer.current);
    setBack(backwards);
    setError("");
    setState("idle");
    setAt(to);
  };
  const next = () => {
    const to = fixing.current ? questions.length : at + 1;
    fixing.current = false;
    go(to);
  };
  const choose = (choice: string) => {
    setAnswers((now) => ({ ...now, [ask!.name]: choice }));
    // Long enough to see what was picked.
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(next, 260);
  };
  const type = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { value } = event.target;
    setAnswers((now) => ({ ...now, [ask!.name]: value }));
    if (error && !problem(ask!, value)) setError("");
  };
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = problem(ask!, answers[ask!.name] ?? "");
    if (!found) return next();
    setError(found);
    event.currentTarget.querySelector<HTMLElement>("input, textarea")?.focus();
  };
  const send = async () => {
    moved.current = true;
    // Never say it was sent when there is nowhere for it to go.
    if (!onSend && !action) return setState("unconnected");
    setState("sending");
    try {
      if (onSend) await onSend(answers);
      else {
        const reply = await fetch(action!, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(answers) });
        if (!reply.ok) throw new Error(String(reply.status));
      }
      setState("sent");
    } catch {
      setState("failed");
    }
  };

  const common = ask ? { id: `${id}-${at}`, name: ask.name, label: ask.question, value: answers[ask.name] ?? "", error: error || undefined, onChange: type } : null;
  return (
    <section className="nv-enq" aria-label={headline ?? "Enquiry"}>
      <style href="nv-enquiry" precedence="novara">{css}</style>
      <div className="nv-enq-head">{headline ? <h2>{headline}</h2> : <span />}<span>{sent ? "Sent" : ask ? `${at + 1} of ${questions.length}` : "Last look"}</span></div>
      <div className="nv-enq-bar" aria-hidden="true" style={{ "--p": sent ? 1 : at / (questions.length + 1) } as React.CSSProperties}><i /></div>
      {sent ? (
        <div className="nv-enq-done">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M8 25l11 11 21-24" /></svg>
          <h3 ref={heading} tabIndex={-1} className="nv-enq-ask">Sent. Thank you.</h3>
          <p className="nv-enq-help">{thanks}</p>
        </div>
      ) : ask && common ? (
        <form key={at} className="nv-enq-step" data-back={back || undefined} noValidate onSubmit={submit}>
          <h3 ref={heading} tabIndex={-1} className="nv-enq-ask">{ask.question}</h3>
          {ask.help ? <p className="nv-enq-help">{ask.help}</p> : null}
          {ask.choices ? (
            <ul className="nv-enq-choices">
              {ask.choices.map((choice) => (
                <li key={choice}>
                  <button type="button" aria-pressed={answers[ask.name] === choice} onClick={() => choose(choice)}>
                    {choice}<svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true"><path d="M1 7l5 5L17 1" /></svg>
                  </button>
                </li>
              ))}
            </ul>
          ) : <div className="nv-enq-box">{ask.kind === "long" ? <Textarea {...common} rows={4} /> : <Input {...common} {...INPUT[ask.kind ?? "text"]} />}</div>}
          <div className="nv-enq-keys">
            {at ? <Button variant="ghost" onClick={() => go(at - 1, true)}>Back</Button> : null}
            {ask.choices ? (ask.optional || answers[ask.name] ? <Button variant="secondary" onClick={next}>{answers[ask.name] ? "Next" : "Skip"}</Button> : null) : <Button type="submit">{ask.optional && !answers[ask.name]?.trim() ? "Skip" : "Next"}</Button>}
          </div>
        </form>
      ) : (
        <div key="check" className="nv-enq-step">
          <h3 ref={heading} tabIndex={-1} className="nv-enq-ask">Does this look right?</h3>
          <dl className="nv-enq-check">
            {questions.map((entry, index) => (
              <div key={entry.name}><dt>{entry.question}</dt><dd>{answers[entry.name]?.trim() || "Skipped"}</dd><button type="button" aria-label={`Change: ${entry.question}`} onClick={() => { fixing.current = true; go(index, true); }}>Change</button></div>
            ))}
          </dl>
          {state === "unconnected" ? <p className="nv-enq-wrong" role="alert">This form is not connected yet, so nothing was sent.</p> : null}
          {state === "failed" ? <p className="nv-enq-wrong" role="alert">It did not send, and your answers are still here. Try again in a minute.</p> : null}
          <div className="nv-enq-keys"><Button variant="ghost" onClick={() => go(questions.length - 1, true)}>Back</Button><Button loading={state === "sending"} onClick={() => void send()}>{submitLabel}</Button></div>
        </div>
      )}
    </section>
  );
}
