"use client";

import * as React from "react";

export interface InlineEditProps {
  /** What is being changed, such as Name of the boat. */
  label: string;
  value?: string;
  defaultValue?: string;
  /** Saves it. Return a promise and it waits. Throw an error and its message is shown, with the words kept. */
  onSave?: (text: string) => void | Promise<void>;
  /** Several lines. Enter starts a new one, and Ctrl or Command with Enter saves. */
  multiline?: boolean;
  /** Shown when there is nothing there yet. */
  placeholder?: string;
  /** Allow it to be left empty. */
  optional?: boolean;
  className?: string;
}

const css = `
.nv-edit { position: relative; width: 100%; min-width: 0; color: inherit; font: inherit; }
.nv-edit-show { display: inline; box-sizing: border-box; max-width: 100%; margin: 0; padding: 0; border: 0; border-radius: 4px; background: none; color: inherit; font: inherit; letter-spacing: inherit; text-align: inherit; white-space: pre-wrap; overflow-wrap: anywhere; cursor: text; }
.nv-edit-show svg { width: 0.72em; height: 0.72em; min-width: 1rem; min-height: 1rem; margin-left: 0.4em; vertical-align: -0.06em; opacity: 0.55; transition: opacity 160ms; }
.nv-edit-show:hover { text-decoration: underline; text-decoration-color: var(--novara-color-borderStrong); text-decoration-thickness: 1px; text-underline-offset: 0.2em; }
.nv-edit-show:is(:hover, :focus-visible) svg { opacity: 1; }
.nv-edit-show:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 4px; }
.nv-edit-show[data-empty] { color: var(--novara-color-textMuted); }
.nv-edit-type { display: grid; }
/* A hidden copy of the words sits behind the box and gives it its size, so the page does not jump. */
.nv-edit-type::after { content: attr(data-copy) " "; visibility: hidden; white-space: pre-wrap; overflow-wrap: anywhere; }
.nv-edit-type::after, .nv-edit-type > * { grid-area: 1 / 1; min-width: 0; box-sizing: border-box; width: 100%; margin: 0; padding: 0; font: inherit; letter-spacing: inherit; text-align: inherit; }
.nv-edit-type > * { border: 0; border-radius: 2px; outline: none; background: none; color: inherit; resize: none; overflow: hidden; box-shadow: 0 2px 0 0 var(--novara-color-accent); }
.nv-edit-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem 0.5rem; margin-top: 0.625rem; font: 600 var(--novara-text-sm)/1.4 var(--novara-font-body); letter-spacing: normal; }
.nv-edit-row button { min-height: 2.25rem; padding: 0 0.875rem; border: 1px solid transparent; border-radius: var(--novara-radius-sm); background: none; color: inherit; font: inherit; cursor: pointer; }
.nv-edit-row button[data-main] { background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-edit-row button:not([data-main]) { border-color: var(--novara-color-borderStrong); }
.nv-edit-row button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-edit-error { flex-basis: 100%; margin: 0; color: var(--novara-color-danger); }
.nv-edit-done { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.nv-edit[data-busy] .nv-edit-type { opacity: 0.6; }
@media (pointer: coarse) { .nv-edit-row button { min-height: 2.75rem; } .nv-edit-type > * { font-size: max(1rem, 1em); } }
@media (prefers-reduced-motion: reduce) { .nv-edit-show svg { transition: none; } }`;

/** Words that turn into a box when pressed, in the same place and the same type. Nothing is lost if saving fails. */
export function InlineEdit({ label, value, defaultValue = "", onSave, multiline = false, placeholder = "Add something", optional = false, className = "" }: InlineEditProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const [draft, setDraft] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [said, setSaid] = React.useState("");
  const show = React.useRef<HTMLButtonElement>(null);
  const box = React.useRef<HTMLTextAreaElement>(null);
  const back = React.useRef(false);
  const id = React.useId();
  const text = value ?? inner;
  const editing = draft !== null;

  React.useEffect(() => {
    if (editing) {
      box.current?.focus();
      box.current?.setSelectionRange(box.current.value.length, box.current.value.length);
    } else if (back.current) show.current?.focus();
    back.current = false;
  }, [editing]);

  const shut = (focus: boolean) => {
    back.current = focus;
    setDraft(null);
    setError("");
  };
  const save = async () => {
    if (draft === null || busy) return;
    const next = draft.trim();
    if (next === text) return shut(true);
    if (!next && !optional) {
      setError(`${label} cannot be empty.`);
      return box.current?.focus();
    }
    setBusy(true);
    setError("");
    try {
      await onSave?.(next);
      setInner(next);
      setSaid(`${label} saved.`);
      shut(true);
    } catch (reason) {
      setError(reason instanceof Error && reason.message ? reason.message : "That did not save. Try again.");
      box.current?.focus();
    } finally {
      setBusy(false);
    }
  };
  return (
    <div
      className={`nv-edit ${className}`}
      data-busy={busy || undefined}
      onKeyDown={(event) => {
        if (!editing || event.nativeEvent.isComposing) return;
        if (event.key === "Escape") {
          event.stopPropagation();
          event.preventDefault();
          if (!busy) shut(true);
        } else if (event.key === "Enter" && event.target === box.current && (!multiline || event.ctrlKey || event.metaKey)) {
          event.preventDefault();
          void save();
        }
      }}
    >
      <style href="nv-inline-edit" precedence="novara">{css}</style>
      {editing ? (
        <>
          <div className="nv-edit-type" data-copy={draft}>
            {/* A textarea even for one line, so a long one wraps and can all be seen. */}
            <textarea
              ref={box}
              rows={1}
              value={draft}
              readOnly={busy}
              enterKeyHint={multiline ? "enter" : "done"}
              aria-label={label}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              onChange={(event) => {
                setDraft(multiline ? event.target.value : event.target.value.replace(/\s*\n\s*/g, " "));
                setError("");
              }}
            />
          </div>
          <div className="nv-edit-row">
            <button type="button" data-main aria-disabled={busy || undefined} onClick={save}>{busy ? "Saving" : "Save"}</button>
            <button type="button" aria-disabled={busy || undefined} onClick={() => busy || shut(true)}>Cancel</button>
            {error ? <p className="nv-edit-error" id={`${id}-error`} role="alert">{error}</p> : null}
          </div>
        </>
      ) : (
        <button ref={show} type="button" className="nv-edit-show" data-empty={!text || undefined} aria-label={`${label}: ${text || "empty"}. Edit`} onClick={() => { setDraft(text); setSaid(""); }}>
          {text || placeholder}
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10.5 2.8l2.7 2.7L5.5 13.2l-3.3.6.6-3.3z" /></svg>
        </button>
      )}
      <span className="nv-edit-done" role="status">{said}</span>
    </div>
  );
}
