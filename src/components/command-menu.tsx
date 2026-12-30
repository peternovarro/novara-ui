"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export interface Command {
  id: string;
  label: string;
  group?: string;
  /** Small text on the right, such as a shortcut. */
  hint?: string;
  /** Extra words that should find this command. */
  keywords?: string;
  onSelect: () => void;
}

export interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: readonly Command[];
  placeholder?: string;
  /** Letter that opens the menu with Ctrl or Cmd. Pass null to turn it off. */
  hotkey?: string | null;
}

const css = `
.nv-command-overlay { position: fixed; inset: 0; z-index: 120; display: flex; justify-content: center; align-items: flex-start; padding: min(16vh, 9rem) 1rem 1rem; background: rgb(4 7 12 / 0.6); backdrop-filter: blur(6px); animation: nv-command-fade 160ms; }
.nv-command { display: flex; flex-direction: column; width: 100%; max-width: 36rem; max-height: min(28rem, 70vh); overflow: hidden; border: 1px solid var(--novara-color-borderStrong); border-radius: calc(var(--novara-radius-lg) + 4px); background: var(--novara-color-surface); color: var(--novara-color-text); font-family: var(--novara-font-body); box-shadow: 0 40px 90px -30px rgb(0 0 0 / 0.8); animation: nv-command-in 340ms var(--novara-ease); }
.nv-command input { flex: none; box-sizing: border-box; width: 100%; padding: 1.125rem 1.25rem; border: 0; border-bottom: 1px solid var(--novara-color-border); outline: none; background: none; color: inherit; font: 500 var(--novara-text-lg)/1.3 var(--novara-font-body); }
.nv-command input::placeholder { color: var(--novara-color-textMuted); opacity: 1; }
.nv-command-list { overflow-y: auto; overscroll-behavior: contain; padding: 0.5rem; }
.nv-command-group { padding: 0.75rem 0.75rem 0.375rem; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 600; }
.nv-command-item { display: flex; justify-content: space-between; gap: 1rem; padding: 0.7rem 0.75rem; border-radius: var(--novara-radius-sm); font-weight: 600; cursor: pointer; }
.nv-command-item[aria-selected="true"] { background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-command-hint { font-size: var(--novara-text-sm); opacity: 0.75; }
.nv-command-empty { margin: 0; padding: 2rem 1rem; color: var(--novara-color-textMuted); text-align: center; }
@keyframes nv-command-fade { from { opacity: 0; } }
@keyframes nv-command-in { from { opacity: 0; transform: translateY(-14px) scale(0.98); } }
@media (prefers-reduced-motion: reduce) { .nv-command-overlay, .nv-command { animation: none; } }`;

export function CommandMenu({ open, onOpenChange, commands, placeholder = "Type a command", hotkey = "k" }: CommandMenuProps) {
  React.useEffect(() => {
    if (!hotkey) return;
    const listen = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== hotkey) return;
      event.preventDefault();
      onOpenChange(!open);
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [hotkey, open, onOpenChange]);

  if (!open || typeof document === "undefined") return null;
  return createPortal(<Menu commands={commands} placeholder={placeholder} close={() => onOpenChange(false)} />, document.body);
}

function Menu({ commands, placeholder, close }: { commands: readonly Command[]; placeholder: string; close: () => void }) {
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const input = React.useRef<HTMLInputElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const id = React.useId();

  React.useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    input.current?.focus();
    return () => before?.focus();
  }, []);
  React.useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: "nearest" });
  }, [active, query]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = commands.filter((command) => {
    const text = `${command.label} ${command.group ?? ""} ${command.keywords ?? ""}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const groups = [...new Set(matches.map((command) => command.group))];
  const ordered = groups.flatMap((group) => matches.filter((command) => command.group === group));
  const run = (command?: Command) => {
    if (!command) return;
    close();
    command.onSelect();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") close();
    else if (event.key === "ArrowDown") setActive((at) => (at + 1) % Math.max(1, ordered.length));
    else if (event.key === "ArrowUp") setActive((at) => (at - 1 + ordered.length) % Math.max(1, ordered.length));
    else if (event.key === "Enter" && !event.nativeEvent.isComposing) run(ordered[active]);
    else if (event.key !== "Tab") return;
    event.preventDefault();
  };

  return (
    <div className="nv-command-overlay" onPointerDown={(event) => event.target === event.currentTarget && close()}>
      <style href="nv-command-menu" precedence="novara">{css}</style>
      <div className="nv-command" role="dialog" aria-modal="true" aria-label="Command menu">
        <input ref={input} value={query} placeholder={placeholder} aria-label={placeholder} role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-activedescendant={ordered[active] ? `${id}-${active}` : undefined} autoComplete="off" onKeyDown={onKeyDown} onChange={(event) => { setQuery(event.target.value); setActive(0); }} />
        <div ref={list} className="nv-command-list" role="listbox" id={`${id}-list`} aria-label="Commands">
          {groups.map((group) => (
            <div key={group ?? ""} role="group" aria-label={group}>
              {group ? <div className="nv-command-group" aria-hidden="true">{group}</div> : null}
              {ordered.map((command, index) => command.group === group ? (
                <div key={command.id} id={`${id}-${index}`} className="nv-command-item" role="option" aria-selected={index === active} onPointerMove={() => setActive(index)} onClick={() => run(command)}>
                  {command.label}
                  {command.hint ? <span className="nv-command-hint">{command.hint}</span> : null}
                </div>
              ) : null)}
            </div>
          ))}
          {ordered.length === 0 ? <p className="nv-command-empty" role="status">Nothing matches “{query}”.</p> : null}
        </div>
      </div>
    </div>
  );
}
