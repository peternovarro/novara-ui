"use client";

import * as React from "react";

export interface Notice {
  id: string;
  title: string;
  text?: string;
  /** When it happened, as an ISO date. Shown as "5 minutes ago". */
  at?: string;
  href?: string;
  /** A small picture, such as a face. */
  image?: string;
  /** Already seen on an earlier visit. */
  read?: boolean;
}

export interface NotificationBellProps {
  items: readonly Notice[];
  /** Runs with everything that has just been seen, so you can store it. */
  onRead?: (ids: string[]) => void;
  /** Runs when one is chosen. */
  onOpen?: (item: Notice) => void;
  label?: string;
  /** Said when there is nothing. */
  empty?: string;
  /** Which edge of the bell the panel lines up with. */
  align?: "start" | "end";
  locale?: string;
  className?: string;
}

const css = `
.nv-bell { position: relative; display: inline-block; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-bell-button { position: relative; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 1px solid var(--novara-color-borderStrong); border-radius: 50%; background: var(--novara-color-surface); color: inherit; cursor: pointer; transition: background-color 180ms, color 180ms; }
.nv-bell-button:is(:hover, [aria-expanded="true"]) { background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-bell :focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-bell-button svg { width: 1.25rem; height: 1.25rem; overflow: visible; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.nv-bell-button g { transform-origin: 12px 3px; }
.nv-bell-button[data-ring] g { animation: nv-bell-ring 1.1s var(--novara-ease); }
.nv-bell-button[data-ring] g + path { animation: nv-bell-clap 1.1s var(--novara-ease); }
.nv-bell-count { position: absolute; top: -0.3rem; right: -0.3rem; display: grid; place-items: center; box-sizing: border-box; min-width: 1.375rem; height: 1.375rem; padding: 0 0.3rem; border: 2px solid var(--novara-color-bg); border-radius: 0.6875rem; background: var(--novara-color-danger); color: var(--novara-color-bg); font: 700 0.75rem/1 var(--novara-font-body); font-variant-numeric: tabular-nums lining-nums; animation: nv-bell-pop 420ms var(--novara-ease); }
.nv-bell-panel { position: absolute; z-index: 80; top: calc(100% + 0.625rem); right: 0; box-sizing: border-box; width: min(23rem, calc(100vw - 2rem)); overflow: hidden; border: 1px solid var(--novara-color-borderStrong); border-radius: calc(var(--novara-radius-lg) + 6px); background: var(--novara-color-surface); box-shadow: 0 30px 60px -28px rgb(0 0 0 / 0.75); text-align: left; transform: translateX(var(--nudge, 0px)); transform-origin: calc(100% - 1.375rem) 0; animation: nv-bell-open 300ms var(--novara-ease); }
.nv-bell[data-align="start"] .nv-bell-panel { right: auto; left: 0; transform-origin: 1.375rem 0; }
.nv-bell-head { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 3.5rem; padding: 0 0.625rem 0 1.125rem; }
.nv-bell-head h2 { margin: 0; font: var(--novara-weight-title, 400) 1.25rem/1.2 var(--novara-font-display); }
.nv-bell-head button { min-height: 2.25rem; padding: 0 0.625rem; border: 0; border-radius: var(--novara-radius-md); background: none; color: var(--novara-color-accent); font: 700 var(--novara-text-sm)/1 var(--novara-font-body); cursor: pointer; }
.nv-bell-head button:hover { background: color-mix(in oklab, currentColor 12%, transparent); }
.nv-bell-list { max-height: min(26rem, 62vh); overflow: auto; overscroll-behavior: contain; margin: 0; padding: 0; list-style: none; }
.nv-bell-list li { border-top: 1px solid var(--novara-color-border); }
.nv-bell-item { position: relative; display: flex; gap: 0.875rem; box-sizing: border-box; width: 100%; padding: 0.875rem 2.25rem 0.875rem 1.125rem; border: 0; background: none; color: inherit; font: 500 0.9375rem/1.45 var(--novara-font-body); text-align: left; text-decoration: none; cursor: pointer; }
.nv-bell-item:hover { background: color-mix(in oklab, currentColor 6%, transparent); }
.nv-bell-item:focus-visible { outline-offset: -3px; }
.nv-bell-item img { flex: none; width: 2.5rem; height: 2.5rem; border-radius: 50%; object-fit: cover; }
.nv-bell-item > span { min-width: 0; }
.nv-bell-item strong { display: block; font-weight: 700; }
.nv-bell-item small { display: block; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
.nv-bell-item time { display: block; margin-top: 0.125rem; color: var(--novara-color-textMuted); font-size: 0.8125rem; }
.nv-bell-item::after { content: ""; position: absolute; top: 1.3rem; right: 1.125rem; width: 0.5625rem; height: 0.5625rem; border-radius: 50%; background: var(--novara-color-accent); transition: transform 320ms var(--novara-ease); }
.nv-bell-item[data-read]::after { transform: scale(0); }
.nv-bell-item[data-read] strong { font-weight: 500; }
.nv-bell-empty { margin: 0; padding: 1.75rem 1.125rem 2.25rem; border-top: 1px solid var(--novara-color-border); color: var(--novara-color-textMuted); text-align: center; }
.nv-bell-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@keyframes nv-bell-ring { 0%, 100% { transform: none; } 12% { transform: rotate(18deg); } 30% { transform: rotate(-15deg); } 48% { transform: rotate(10deg); } 66% { transform: rotate(-6deg); } 84% { transform: rotate(3deg); } }
@keyframes nv-bell-clap { 0%, 100% { transform: none; } 20% { transform: translateX(-2.5px); } 38% { transform: translateX(2.5px); } 56% { transform: translateX(-1.5px); } 74% { transform: translateX(1px); } }
@keyframes nv-bell-pop { from { transform: scale(0); } 60% { transform: scale(1.2); } }
@keyframes nv-bell-open { from { opacity: 0; transform: translateX(var(--nudge, 0px)) translateY(-0.5rem) scale(0.96); } }
@media (prefers-reduced-motion: reduce) { .nv-bell * { animation: none !important; transition: none !important; } }`;

const STEPS = [["year", 31536e6], ["month", 2592e6], ["week", 6048e5], ["day", 864e5], ["hour", 36e5], ["minute", 6e4]] as const;
function ago(at: string, locale: string) {
  const gap = new Date(at).getTime() - Date.now();
  const words = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const step = STEPS.find(([, size]) => Math.abs(gap) >= size);
  return step ? words.format(Math.round(gap / step[1]), step[0]) : words.format(0, "second");
}

/** A bell that swings when something new arrives, with everything that happened underneath. */
export function NotificationBell({ items, onRead, onOpen, label = "Notifications", empty = "Nothing new. Enjoy the quiet.", align = "end", locale = "en-GB", className = "" }: NotificationBellProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(false);
  const [seen, setSeen] = React.useState<ReadonlySet<string>>(new Set());
  const [ring, setRing] = React.useState(0);
  const [nudge, setNudge] = React.useState(0);
  const id = React.useId();
  const unread = items.filter((item) => !item.read && !seen.has(item.id));
  const known = React.useRef(new Set(items.map((item) => item.id)));

  // Only something that was not there before rings the bell.
  React.useEffect(() => {
    const fresh = items.some((item) => !item.read && !known.current.has(item.id));
    known.current = new Set(items.map((item) => item.id));
    if (fresh) setRing((now) => now + 1);
  }, [items]);
  React.useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => !root.current!.contains(event.target as Node) && setOpen(false);
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current!.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  // Keeps the panel on the screen wherever the bell happens to be.
  React.useLayoutEffect(() => {
    if (!open) return setNudge(0);
    const box = button.current!.getBoundingClientRect();
    const width = panel.current!.offsetWidth;
    const left = align === "end" ? box.right - width : box.left;
    const room = document.documentElement.clientWidth - width - 16;
    setNudge(Math.round(Math.max(16, Math.min(room, left)) - left));
  }, [open, align]);

  const read = (list: readonly Notice[]) => {
    if (!list.length) return;
    setSeen((now) => new Set([...now, ...list.map((item) => item.id)]));
    onRead?.(list.map((item) => item.id));
  };
  const choose = (item: Notice) => {
    if (unread.includes(item)) read([item]);
    onOpen?.(item);
    if (item.href) setOpen(false);
  };
  return (
    <div ref={root} className={`nv-bell ${className}`} data-align={align} onBlur={(event) => event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}>
      <style href="nv-notification-bell" precedence="novara">{css}</style>
      <button ref={button} key="bell" type="button" className="nv-bell-button" aria-expanded={open} aria-controls={open ? id : undefined} aria-label={unread.length ? `${label}, ${unread.length} new` : label} data-ring={ring || undefined} onClick={() => setOpen(!open)}>
        <svg key={ring} viewBox="0 0 24 24" aria-hidden="true"><g><path d="M12 3a6 6 0 016 6c0 5 2 6.5 2 7.5H4C4 15.5 6 14 6 9a6 6 0 016-6z" /></g><path d="M10 20a2.2 2.2 0 004 0" /></svg>
        {unread.length ? <span key={unread.length} className="nv-bell-count" aria-hidden="true">{unread.length > 99 ? "99+" : unread.length}</span> : null}
      </button>
      <span className="nv-bell-say" role="status">{ring && unread.length ? `${unread.length} new` : ""}</span>
      {open ? (
        <div ref={panel} id={id} className="nv-bell-panel" role="region" aria-label={label} style={{ "--nudge": `${nudge}px` } as React.CSSProperties}>
          <div className="nv-bell-head"><h2>{label}</h2>{unread.length ? <button type="button" onClick={() => read(unread)}>Mark all as read</button> : null}</div>
          {items.length ? (
            <ul className="nv-bell-list">
              {items.map((item) => {
                const body = <>{item.image ? <img src={item.image} alt="" /> : null}<span><strong>{item.title}</strong>{item.text ? <small>{item.text}</small> : null}{item.at ? <time dateTime={item.at}>{ago(item.at, locale)}</time> : null}</span></>;
                const shared = { className: "nv-bell-item", "data-read": unread.includes(item) ? undefined : true, onClick: () => choose(item) };
                return <li key={item.id}>{item.href ? <a href={item.href} {...shared}>{body}</a> : <button type="button" {...shared}>{body}</button>}</li>;
              })}
            </ul>
          ) : <p className="nv-bell-empty">{empty}</p>}
        </div>
      ) : null}
    </div>
  );
}
