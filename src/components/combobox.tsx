"use client";

import * as React from "react";
import { Field } from "./field";
import { PopPanel } from "./popover";

export interface ComboboxOption {
  value: string;
  label: string;
  /** A second line, such as an address. */
  text?: string;
  /** Options with the same group sit together under it. */
  group?: string;
  /** Other words people might type for it. */
  keywords?: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  id: string;
  label: string;
  options: readonly ComboboxOption[];
  value?: string;
  defaultValue?: string;
  /** Runs with the value that was chosen, or with nothing once it has been emptied. */
  onValueChange?: (value: string) => void;
  /** Offers to add whatever was typed when it is not in the list. */
  onCreate?: (text: string) => void;
  description?: string;
  error?: string;
  required?: boolean;
  name?: string;
  placeholder?: string;
  /** Shown when nothing matches. */
  empty?: string;
  disabled?: boolean;
}

const css = `
.nv-combo { position: relative; }
.nv-combo .nv-control { padding-right: 2.75rem; text-overflow: ellipsis; }
.nv-combo[data-clear] .nv-control { padding-right: 5rem; }
.nv-combo > svg { position: absolute; top: 50%; right: 0.9375rem; margin-top: -0.5rem; color: var(--novara-color-text); pointer-events: none; transition: transform 260ms var(--novara-ease); }
.nv-combo[data-open] > svg { transform: rotate(180deg); }
.nv-combo-clear { position: absolute; top: 1px; right: 2.375rem; bottom: 1px; display: grid; place-items: center; width: 2.5rem; padding: 0; border: 0; border-radius: var(--novara-radius-sm); background: none; color: var(--novara-color-textMuted); cursor: pointer; }
.nv-combo-clear:hover { color: var(--novara-color-text); }
.nv-combo-clear:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -4px; }
.nv-pop.nv-combo-list { max-width: calc(100vw - 1rem); padding: 0.375rem; max-height: min(var(--room), 21rem); scroll-padding-block: 2.25rem 0.375rem; }
.nv-combo-list[data-plain] { scroll-padding-top: 0.375rem; }
.nv-combo-group { position: sticky; z-index: 1; top: -0.375rem; padding: 0.625rem 0.75rem 0.3125rem; background: var(--novara-color-surface); color: var(--novara-color-textMuted); font-size: var(--novara-text-xs); font-weight: 700; }
.nv-combo-item { display: grid; grid-template-columns: 1fr 1rem; align-items: center; gap: 0 0.75rem; min-height: 2.5rem; box-sizing: border-box; padding: 0.4375rem 0.75rem; border-radius: var(--novara-radius-sm); font-weight: 500; line-height: 1.35; cursor: pointer; }
.nv-combo-item[data-at] { background: color-mix(in oklab, currentColor 12%, transparent); }
.nv-combo-item[aria-disabled] { opacity: 0.4; cursor: default; }
.nv-combo-item span { min-width: 0; overflow-wrap: anywhere; }
.nv-combo-item mark { background: none; color: inherit; font-weight: 800; text-decoration: underline; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.2em; }
.nv-combo-item small { display: block; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
.nv-combo-item svg { color: var(--novara-color-accent); }
.nv-combo-note { margin: 0; padding: 0.625rem 0.75rem; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 600; }
@media (pointer: coarse) { .nv-combo-item { min-height: 2.875rem; } }
@media (prefers-reduced-motion: reduce) { .nv-combo > svg { transition: none; } }`;

/** As many as anyone will scroll through. Typing finds the rest. */
const MOST = 100;
const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

/** Best first: starts with it, then a word that does, then anywhere at all. Nothing when it does not match. */
const rank = (option: ComboboxOption, query: string) => {
  const label = plain(option.label);
  if (label.startsWith(query)) return 0;
  if (` ${label}`.includes(` ${query}`)) return 1;
  const all = plain(`${option.label} ${option.text ?? ""} ${option.group ?? ""} ${option.keywords ?? ""}`);
  return query.split(/\s+/).every((word) => all.includes(word)) ? (label.includes(query) ? 2 : 3) : null;
};

function Marked({ text, query }: { text: string; query: string }) {
  // Only when taking the accents off kept every letter in its place.
  const flat = plain(text);
  const at = query && flat.length === text.length ? (flat.startsWith(query) ? 0 : ` ${flat}`.includes(` ${query}`) ? ` ${flat}`.indexOf(` ${query}`) : flat.indexOf(query)) : -1;
  return at < 0 ? text : <>{text.slice(0, at)}<mark>{text.slice(at, at + query.length)}</mark>{text.slice(at + query.length)}</>;
}

/** A list you can type into. Spelling without accents works, and it stays clear of a phone keyboard. */
export function Combobox({ id, label, options, value, defaultValue = "", onValueChange, onCreate, description, error, required, name, placeholder, empty = "Nothing like that here.", disabled }: ComboboxProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const chosen = options.find((option) => option.value === (value ?? inner));
  const [query, setQuery] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const box = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const auto = React.useId();

  const sought = plain(query ?? "").trim();
  const ranked = sought ? options.map((option) => ({ option, at: rank(option, sought) })).filter((entry) => entry.at !== null).sort((a, b) => a.at! - b.at!).map((entry) => entry.option) : options;
  const groups = [...new Set(ranked.map((option) => option.group))];
  const all = groups.flatMap((group) => ranked.filter((option) => option.group === group));
  const shown = all.slice(0, MOST);
  const fresh = onCreate && sought && !options.some((option) => plain(option.label) === sought) ? query!.trim() : null;
  const total = shown.length + (fresh ? 1 : 0);

  React.useEffect(() => {
    if (open) list.current?.querySelector("[data-at]")?.scrollIntoView?.({ block: "nearest" });
  }, [open, active, sought]);

  const show = () => {
    if (open) return;
    setOpen(true);
    setActive(chosen ? shown.indexOf(chosen) : -1);
  };
  const shut = () => {
    setOpen(false);
    setQuery(null);
    setActive(-1);
  };
  const set = (next: string) => {
    shut();
    if (next === (value ?? inner)) return;
    setInner(next);
    onValueChange?.(next);
  };
  const choose = (at: number) => {
    if (at === shown.length && fresh) {
      shut();
      onCreate!(fresh);
    } else if (shown[at] && !shown[at].disabled) set(shown[at].value);
  };
  // An emptied box means nothing is chosen, and a name typed in full counts. Anything half typed goes back to what it was.
  const leave = () => {
    const exact = sought ? options.find((option) => !option.disabled && plain(option.label) === sought) : undefined;
    if (exact) set(exact.value);
    else if (query !== null && !sought) set("");
    else shut();
  };
  const step = (by: number) => {
    let at = active;
    for (let tries = 0; tries < total; tries++) {
      at = at < 0 && by < 0 ? total - 1 : (at + by + total) % total;
      if (!shown[at]?.disabled) return setActive(at);
    }
  };

  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      {(aria) => (
        <div ref={box} className="nv-combo" data-open={open || undefined} data-clear={(chosen && !required && !disabled) || undefined}>
          <style href="nv-combobox" precedence="novara">{css}</style>
          <input
            {...aria}
            ref={input}
            className="nv-control"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? `${auto}-list` : undefined}
            aria-activedescendant={open && active >= 0 ? `${auto}-${active}` : undefined}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={query ?? chosen?.label ?? ""}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            onClick={show}
            onFocus={(event) => event.target.select()}
            onBlur={(event) => !box.current?.contains(event.relatedTarget) && leave()}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
              setActive(event.target.value.trim() ? 0 : -1);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                if (open) step(event.key === "ArrowDown" ? 1 : -1);
                else show();
              } else if (event.key === "Enter" && open) {
                event.preventDefault();
                if (active >= 0) choose(active);
                else shut();
              }
            }}
          />
          {name ? <input type="hidden" name={name} value={chosen?.value ?? ""} disabled={disabled} /> : null}
          {chosen && !required && !disabled ? (
            <button type="button" className="nv-combo-clear" aria-label={`Clear ${label}`} onClick={() => { set(""); input.current?.focus(); }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
            </button>
          ) : null}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6" /></svg>
          {open ? (
            <PopPanel anchor={box} match hug className="nv-combo-list" data-plain={groups.every((group) => !group) || undefined} onClose={(why) => (why === "escape" ? shut() : leave())} onMouseDown={(event) => event.preventDefault()}>
              <div ref={list} role="listbox" id={`${auto}-list`} aria-label={label}>
                {groups.map((group) => {
                  const rows = shown.map((option, at) => ({ option, at })).filter(({ option }) => option.group === group);
                  return rows.length ? (
                    <div key={group ?? ""} role="group" aria-label={group}>
                      {group ? <div className="nv-combo-group" aria-hidden="true">{group}</div> : null}
                      {rows.map(({ option, at }) => (
                        <div key={option.value} id={`${auto}-${at}`} className="nv-combo-item" role="option" aria-selected={option === chosen} aria-disabled={option.disabled || undefined} data-at={at === active || undefined} onPointerMove={(event) => event.pointerType === "mouse" && !option.disabled && setActive(at)} onClick={() => choose(at)}>
                          <span><Marked text={option.label} query={sought} />{option.text ? <small>{option.text}</small> : null}</span>
                          {option === chosen ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8.5l3.5 3.5L13 4.5" /></svg> : null}
                        </div>
                      ))}
                    </div>
                  ) : null;
                })}
                {fresh ? <div id={`${auto}-${shown.length}`} className="nv-combo-item" role="option" aria-selected="false" data-at={active === shown.length || undefined} onPointerMove={(event) => event.pointerType === "mouse" && setActive(shown.length)} onClick={() => choose(shown.length)}><span>Add “{fresh}”</span></div> : null}
              </div>
              {all.length > MOST ? <p className="nv-combo-note">{all.length - MOST} more. Keep typing to find them.</p> : null}
              {total ? null : <p className="nv-combo-note" role="status">{empty}</p>}
            </PopPanel>
          ) : null}
        </div>
      )}
    </Field>
  );
}
