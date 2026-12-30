"use client";

import * as React from "react";

export interface TabItem {
  value: string;
  label: string;
  /** Leave out when the tabs only filter something elsewhere on the page. */
  content?: React.ReactNode;
}

export interface TabsProps {
  items: readonly TabItem[];
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

const css = `
.nv-tabs { color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-tabs-list { position: relative; display: flex; width: fit-content; max-width: 100%; box-sizing: border-box; overflow-x: auto; scrollbar-width: none; padding: 0.25rem; border: 1px solid var(--novara-color-border); border-radius: var(--novara-radius-md); background: var(--novara-color-bgAlt); }
.nv-tabs-pill { position: absolute; top: 0.25rem; bottom: 0.25rem; left: 0; border-radius: calc(var(--novara-radius-md) - 3px); background: var(--novara-color-surface); box-shadow: 0 0 0 1px var(--novara-color-borderStrong); transition: transform 420ms var(--novara-ease), width 420ms var(--novara-ease); }
.nv-tabs-tab { position: relative; flex: none; min-height: 2.25rem; padding: 0 0.95rem; border: 0; border-radius: calc(var(--novara-radius-md) - 3px); background: none; color: var(--novara-color-textMuted); font: 600 var(--novara-text-sm)/1 var(--novara-font-body); cursor: pointer; transition: color 180ms; }
.nv-tabs-tab:is(:hover, [aria-selected="true"]) { color: var(--novara-color-text); }
.nv-tabs-tab:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -2px; }
.nv-tabs-panel { padding-top: 1rem; outline-offset: 4px; }
@media (prefers-reduced-motion: reduce) { .nv-tabs-pill { transition: none; } }`;

export function Tabs({ items, label, value, defaultValue, onValueChange, className = "" }: TabsProps) {
  const [inner, setInner] = React.useState(defaultValue ?? items[0]?.value);
  const active = value ?? inner;
  const id = React.useId();
  const list = React.useRef<HTMLDivElement>(null);
  const [pill, setPill] = React.useState<{ left: number; width: number } | null>(null);
  const current = items.find((item) => item.value === active);

  React.useEffect(() => {
    const element = list.current!;
    const measure = () => {
      const tab = element.querySelector<HTMLElement>('[aria-selected="true"]');
      if (tab) setPill({ left: tab.offsetLeft, width: tab.offsetWidth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [active, items]);

  const select = (next: string) => {
    setInner(next);
    onValueChange?.(next);
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const at = items.findIndex((item) => item.value === active);
    const to = { ArrowRight: (at + 1) % items.length, ArrowLeft: (at - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    select(items[to]!.value);
    list.current?.querySelectorAll<HTMLElement>('[role="tab"]')[to]?.focus();
  };

  return (
    <div className={`nv-tabs ${className}`}>
      <style href="nv-tabs" precedence="novara">{css}</style>
      <div ref={list} className="nv-tabs-list" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {pill ? <span className="nv-tabs-pill" style={{ width: pill.width, transform: `translateX(${pill.left}px)` }} /> : null}
        {items.map((item) => (
          <button key={item.value} type="button" role="tab" id={`${id}-${item.value}`} className="nv-tabs-tab" aria-selected={item.value === active} aria-controls={item.content ? `${id}-panel` : undefined} tabIndex={item.value === active ? 0 : -1} onClick={() => select(item.value)}>
            {item.label}
          </button>
        ))}
      </div>
      {current?.content ? <div className="nv-tabs-panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${active}`} tabIndex={0}>{current.content}</div> : null}
    </div>
  );
}
