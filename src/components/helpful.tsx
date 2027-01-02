"use client";

import * as React from "react";

export interface HelpfulAnswer {
  /** Yes or No. */
  helpful: boolean;
  /** Which of the reasons they chose, if they chose one. */
  reason?: string;
  /** What they wrote, if they wrote anything. */
  note?: string;
}

export interface HelpfulProps {
  /** What is asked. */
  question?: string;
  /** What might have been wrong, offered after No. */
  reasons?: readonly string[];
  /** Called once for Yes, and again if they say why after No. Send it wherever you keep such things. */
  onAnswer?: (answer: HelpfulAnswer) => void;
  /** Said at the end. */
  thanks?: string;
  /** Remembers that they answered, in this browser, under this key. Use the address of the page. */
  storageKey?: string;
  className?: string;
}

const css = `
.nv-helpful { width: 100%; max-width: 34rem; padding-top: 1rem; border-top: 1px solid var(--novara-color-border); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-helpful-ask { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1rem; margin: 0; padding: 0; border: 0; }
.nv-helpful-ask > span, .nv-helpful legend { padding: 0; font-size: 1.0625rem; font-weight: 700; line-height: 1.5; }
.nv-helpful button { min-width: 4.25rem; min-height: 2.75rem; padding: 0 1rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: none; color: inherit; font: 700 1rem/1 var(--novara-font-body); cursor: pointer; transition: border-color 180ms, background-color 180ms; }
.nv-helpful button:hover { border-color: currentColor; }
.nv-helpful button[aria-pressed="true"] { border-color: var(--novara-color-text); background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-helpful-more { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 420ms var(--novara-ease), visibility 420ms; }
.nv-helpful-more[data-open] { grid-template-rows: 1fr; visibility: visible; }
.nv-helpful-more > form { min-height: 0; overflow: hidden; }
.nv-helpful fieldset { margin: 1.25rem 0 0; padding: 0 2px; border: 0; min-width: 0; }
.nv-helpful label { display: flex; align-items: center; gap: 0.75rem; min-height: 2.75rem; font-weight: 500; line-height: 1.4; cursor: pointer; }
.nv-helpful input { flex: none; width: 1.25rem; height: 1.25rem; margin: 0; accent-color: var(--novara-color-accent); }
.nv-helpful textarea { display: block; box-sizing: border-box; width: 100%; min-height: 5.5rem; margin: 0.5rem 0 0.875rem; padding: 0.75rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: var(--novara-color-surface); color: inherit; font: 500 1rem/1.5 var(--novara-font-body); resize: vertical; }
.nv-helpful .nv-helpful-send { margin-bottom: 2px; border-color: transparent; background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-helpful :is(button, input, textarea):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-helpful textarea:focus-visible { outline-offset: -1px; }
.nv-helpful-thanks { display: flex; align-items: center; gap: 0.75rem; min-height: 2.75rem; margin: 0; font-size: 1.0625rem; font-weight: 700; line-height: 1.5; }
.nv-helpful-thanks:focus { outline: none; }
.nv-helpful-thanks svg { flex: none; }
.nv-helpful-thanks path { stroke-dasharray: 1; animation: nv-helpful-tick 520ms 80ms ease-out backwards; }
@keyframes nv-helpful-tick { from { stroke-dashoffset: 1; } }
@media (prefers-reduced-motion: reduce) { .nv-helpful * { animation: none !important; transition: none !important; } }`;

/** Did this help? Yes is one press. No asks why, and lets them say. */
export function Helpful({ question = "Did this help?", reasons = ["It did not answer my question", "It was hard to follow", "It is out of date"], onAnswer, thanks = "Thank you. That helps us too.", storageKey, className = "" }: HelpfulProps) {
  const [stage, setStage] = React.useState<"ask" | "why" | "done">("ask");
  const [reason, setReason] = React.useState("");
  const [note, setNote] = React.useState("");
  const end = React.useRef<HTMLParagraphElement>(null);
  const id = React.useId();
  React.useEffect(() => {
    try {
      if (storageKey && localStorage.getItem(storageKey)) setStage("done");
    } catch {
      // Storage can be blocked. They are simply asked again next time.
    }
  }, [storageKey]);

  const finish = () => {
    setStage("done");
    try {
      if (storageKey) localStorage.setItem(storageKey, "1");
    } catch {
      // As above.
    }
    requestAnimationFrame(() => end.current?.focus({ preventScroll: true }));
  };
  return (
    <div className={`nv-helpful ${className}`}>
      <style href="nv-helpful" precedence="novara">{css}</style>
      {stage === "done" ? (
        <p ref={end} className="nv-helpful-thanks" role="status" tabIndex={-1}><svg width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="var(--novara-color-success)" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength={1} d="M2 8.5l5.5 5.5L18 2" /></svg>{thanks}</p>
      ) : (
        <>
          <div className="nv-helpful-ask" role="group" aria-labelledby={id}>
            <span id={id}>{question}</span>
            <button type="button" onClick={() => { onAnswer?.({ helpful: true }); finish(); }}>Yes</button>
            <button type="button" aria-pressed={stage === "why"} aria-expanded={stage === "why"} onClick={() => setStage(stage === "why" ? "ask" : "why")}>No</button>
          </div>
          <div className="nv-helpful-more" data-open={stage === "why" || undefined}>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                onAnswer?.({ helpful: false, ...(reason ? { reason } : {}), ...(note.trim() ? { note: note.trim() } : {}) });
                finish();
              }}
            >
              <fieldset>
                <legend>What was wrong?</legend>
                {reasons.map((text) => <label key={text}><input type="radio" name={`${id}-why`} value={text} checked={reason === text} onChange={() => setReason(text)} />{text}</label>)}
                <textarea value={note} aria-label="Anything else?" placeholder="Anything else?" maxLength={600} onChange={(event) => setNote(event.target.value)} />
                <button type="submit" className="nv-helpful-send">Send it</button>
              </fieldset>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
