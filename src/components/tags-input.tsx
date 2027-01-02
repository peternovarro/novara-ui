"use client";

import * as React from "react";
import { Field } from "./field";

export interface TagsInputProps {
  id: string;
  label: string;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (tags: string[]) => void;
  /** Ones to offer underneath. They narrow down as someone types. */
  suggestions?: readonly string[];
  /** Most that can be added. */
  most?: number;
  /** Return a few words when something cannot be added, such as Not an email address. */
  check?: (tag: string) => string | undefined;
  description?: string;
  error?: string;
  required?: boolean;
  /** Name used when the form is sent. Each one is sent separately under it. */
  name?: string;
  placeholder?: string;
}

const css = `
.nv-tags { display: flex; flex-wrap: wrap; gap: 0.375rem; box-sizing: border-box; width: 100%; min-height: 2.75rem; margin: 0; padding: 0.3125rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-sm); background: var(--novara-color-surface); list-style: none; cursor: text; transition: border-color 180ms, box-shadow 180ms; }
.nv-tags:hover { border-color: var(--novara-color-text); }
.nv-tags:has(input:focus) { border-color: var(--novara-color-accent); box-shadow: 0 0 0 3px color-mix(in oklab, var(--novara-color-accent) 35%, transparent); }
.nv-tags[data-wrong] { border-color: var(--novara-color-danger); }
.nv-tags-tag { display: flex; align-items: center; min-width: 0; max-width: 100%; height: 2.125rem; box-sizing: border-box; border-radius: calc(var(--novara-radius-sm) - 2px); background: color-mix(in oklab, currentColor 13%, transparent); font-size: var(--novara-text-sm); font-weight: 600; animation: nv-tags-in 320ms var(--novara-ease); }
.nv-tags-tag span { min-width: 0; padding-left: 0.6875rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.nv-tags-tag button { position: relative; flex: none; display: grid; place-items: center; width: 2rem; height: 100%; padding: 0; border: 0; border-radius: inherit; background: none; color: inherit; opacity: 0.75; cursor: pointer; }
.nv-tags-tag button:is(:hover, :focus-visible) { opacity: 1; }
.nv-tags-tag button:focus-visible { outline: none; }
.nv-tags-tag:has(button:focus-visible) { outline: 2px solid var(--novara-color-accent); outline-offset: 1px; }
.nv-tags-tag[data-again] { animation: nv-tags-again 420ms; }
.nv-tags-type { flex: 1 1 7rem; min-width: 0; }
.nv-tags-type input { box-sizing: border-box; width: 100%; height: 2.125rem; padding: 0 0.5625rem; border: 0; outline: none; background: none; color: var(--novara-color-text); font: 500 var(--novara-text-base)/1 var(--novara-font-body); }
.nv-tags-type input::placeholder { color: var(--novara-color-textMuted); opacity: 1; }
.nv-tags-offer { display: flex; flex-wrap: wrap; gap: 0.375rem; }
.nv-tags-offer button { display: inline-flex; align-items: center; gap: 0.375rem; min-height: 2.125rem; padding: 0 0.75rem 0 0.625rem; border: 1px dashed var(--novara-color-borderStrong); border-radius: calc(var(--novara-radius-sm) - 2px); background: none; color: var(--novara-color-text); font: 600 var(--novara-text-sm)/1 var(--novara-font-body); cursor: pointer; }
.nv-tags-offer button:hover { border-style: solid; }
.nv-tags-offer button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-tags-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (pointer: coarse) { .nv-tags-offer button { min-height: 2.75rem; } .nv-tags-tag button::after { content: ""; position: absolute; inset: -0.3rem -0.1rem; } }
@keyframes nv-tags-in { from { opacity: 0; transform: scale(0.8); } }
@keyframes nv-tags-again { 20%, 60% { transform: translateX(-4px); } 40%, 80% { transform: translateX(4px); } }
@media (prefers-reduced-motion: reduce) { .nv-tags-tag, .nv-tags-tag[data-again] { animation: none; } .nv-tags { transition: none; } }`;

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Several short answers in one box. Enter or a comma adds one, and a pasted list is split up by itself. */
export function TagsInput({ id, label, value, defaultValue = [], onValueChange, suggestions = [], most = Infinity, check, description, error, required, name, placeholder }: TagsInputProps) {
  const [inner, setInner] = React.useState<readonly string[]>(defaultValue);
  const tags = value ?? inner;
  const [text, setText] = React.useState("");
  const [problem, setProblem] = React.useState("");
  const [said, setSaid] = React.useState("");
  const [again, setAgain] = React.useState<string | null>(null);
  const box = React.useRef<HTMLUListElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const full = tags.length >= most;

  const set = (next: string[]) => {
    setInner(next);
    onValueChange?.(next);
  };
  /** Adds what it can and leaves the rest in the box to be put right. */
  const add = (words: string[]) => {
    const next = [...tags];
    const left: string[] = [];
    let wrong = "";
    for (const tag of words.map((word) => word.trim()).filter(Boolean)) {
      const twin = next.find((other) => same(other, tag));
      if (twin) {
        setAgain(twin);
        setSaid(`${twin} is already there.`);
        continue;
      }
      const why = next.length >= most ? `That is the most you can add, which is ${most}.` : check?.(tag);
      if (why) {
        wrong ||= why;
        left.push(tag);
      } else next.push(tag);
    }
    setText(left.join(", "));
    setProblem(wrong);
    if (next.length === tags.length) return;
    setSaid(`Added ${next.slice(tags.length).join(", ")}.`);
    set(next);
  };
  const remove = (at: number, keep: "tag" | "input") => {
    const buttons = box.current?.querySelectorAll("button");
    setSaid(`Removed ${tags[at]}.`);
    setProblem("");
    (keep === "tag" ? (buttons?.[at + 1] ?? buttons?.[at - 1] ?? input.current) : input.current)?.focus();
    set(tags.filter((_, index) => index !== at));
  };
  const offers = suggestions.filter((word) => !tags.some((tag) => same(tag, word)) && word.toLowerCase().includes(text.trim().toLowerCase())).slice(0, 8);

  return (
    <Field id={id} label={label} description={description} error={problem || error} required={required}>
      {(aria) => (
        <>
          <style href="nv-tags-input" precedence="novara">{css}</style>
          <ul ref={box} className="nv-tags" data-wrong={aria["aria-invalid"]} onMouseDown={(event) => { if (event.target === event.currentTarget) { event.preventDefault(); input.current?.focus(); } }}>
            {tags.map((tag, at) => (
              <li key={tag} className="nv-tags-tag" data-again={tag === again || undefined} onAnimationEnd={() => setAgain(null)}>
                <span>{tag}</span>
                <button
                  type="button"
                  aria-label={`Remove ${tag}`}
                  onClick={() => remove(at, "input")}
                  onKeyDown={(event) => {
                    const buttons = box.current!.querySelectorAll("button");
                    if (event.key === "Backspace" || event.key === "Delete") {
                      event.preventDefault();
                      remove(at, "tag");
                    } else if (event.key === "ArrowLeft") buttons[at - 1]?.focus();
                    else if (event.key === "ArrowRight") (buttons[at + 1] ?? input.current)?.focus();
                  }}
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M1 1l8 8M9 1L1 9" /></svg>
                </button>
                {name ? <input type="hidden" name={name} value={tag} /> : null}
              </li>
            ))}
            <li className="nv-tags-type">
              <input
                {...aria}
                ref={input}
                value={text}
                required={required && !tags.length}
                placeholder={tags.length ? undefined : placeholder}
                autoComplete="off"
                enterKeyHint="done"
                onChange={(event) => {
                  const typed = event.target.value;
                  // Phone keyboards do not say which key was pressed, so look for the comma itself.
                  if (/[,;\n]/.test(typed)) add(typed.split(/[,;\n]/));
                  else {
                    setText(typed);
                    setProblem("");
                  }
                }}
                onPaste={(event) => {
                  const pasted = event.clipboardData.getData("text");
                  if (!/[,;\n\t]/.test(pasted)) return;
                  event.preventDefault();
                  add([...pasted.split(/[,;\n\t]/)]);
                }}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing) return;
                  if (event.key === "Enter" && text.trim()) {
                    event.preventDefault();
                    add([text]);
                  } else if ((event.key === "Backspace" || event.key === "ArrowLeft") && !text && tags.length) {
                    event.preventDefault();
                    // The first press picks it out and the next one removes it, so nothing goes by accident.
                    [...box.current!.querySelectorAll("button")].at(-1)?.focus();
                  }
                }}
                onBlur={() => text.trim() && add([text])}
              />
            </li>
          </ul>
          {offers.length && !full ? (
            <div className="nv-tags-offer" role="group" aria-label={`Suggestions for ${label}`}>
              {offers.map((word) => (
                <button key={word} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { setText(""); setProblem(""); setSaid(`Added ${word}.`); set([...tags, word]); }}>
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M5 1v8M1 5h8" /></svg>
                  {word}
                </button>
              ))}
            </div>
          ) : null}
          <span className="nv-tags-say" role="status">{said}</span>
        </>
      )}
    </Field>
  );
}
