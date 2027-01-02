"use client";

import * as React from "react";

export interface BoardCard {
  id: string;
  /** Which column it is in, by id. */
  column: string;
  title: string;
  text?: string;
  /** A word or two above the title, such as the kind of job. */
  tag?: string;
  /** Whose it is. Shown as a photograph, or as initials. */
  who?: { name: string; image?: string };
  /** Makes the title a link. */
  href?: string;
}

export interface BoardProps {
  columns: readonly { id: string; title: string; /** Says so when there are more than this. It does not stop them. */ limit?: number }[];
  /** In order. The order here is the order in each column. */
  cards: readonly BoardCard[];
  /** Runs with every card in its new place, each time one is put down. Save it here. */
  onChange?: (cards: BoardCard[]) => void;
  label?: string;
  /** Shown in a column with nothing in it. */
  empty?: string;
}

const css = `
.nv-board { position: relative; container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-board-columns { display: flex; align-items: stretch; gap: 0.75rem; overflow-x: auto; padding: 0.25rem; scroll-snap-type: x mandatory; scrollbar-width: thin; }
.nv-board[data-busy] .nv-board-columns { scroll-snap-type: none; }
.nv-board-column { display: flex; flex: 1 0 min(82cqw, 17rem); flex-direction: column; box-sizing: border-box; min-width: 0; padding: 0.875rem 0.625rem 0.625rem; border-radius: var(--novara-radius-lg); background: var(--novara-color-bgAlt); scroll-snap-align: center; }
.nv-board-column h3 { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin: 0 0.375rem 0.75rem; font: 700 1rem/1.3 var(--novara-font-body); }
.nv-board-column h3 span { color: var(--novara-color-textMuted); font-weight: 600; font-variant-numeric: lining-nums tabular-nums; }
.nv-board-column h3 span[data-over] { color: var(--novara-color-danger); }
.nv-board ul { display: flex; flex: 1; flex-direction: column; gap: 0.5rem; min-height: 5rem; margin: 0; padding: 0; list-style: none; }
.nv-board-empty { display: grid; flex: 1; place-items: center; margin: 0; padding: 1rem; border: 1px dashed var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); color: var(--novara-color-textMuted); font-weight: 500; text-align: center; }
.nv-board-card { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.25rem 0.5rem; box-sizing: border-box; padding: 0.75rem 0.5rem 0.875rem 0.875rem; border: 1px solid var(--novara-color-border); border-radius: var(--novara-radius-md); background: var(--novara-color-surface); font-weight: 500; line-height: 1.45; cursor: grab; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; transition: border-color 180ms; }
.nv-board-card:hover { border-color: var(--novara-color-borderStrong); }
.nv-board-tag { color: var(--novara-color-textMuted); font-size: 0.875rem; font-weight: 600; }
.nv-board-title { grid-column: 1; font-weight: 700; overflow-wrap: anywhere; }
.nv-board-title a { color: inherit; text-decoration: none; }
.nv-board-title a:hover { text-decoration: underline; text-underline-offset: 0.2em; }
.nv-board-text { grid-column: 1 / -1; padding-right: 0.5rem; color: var(--novara-color-textMuted); font-size: 0.9375rem; overflow-wrap: anywhere; }
.nv-board-who { grid-column: 1 / -1; display: flex; align-items: center; gap: 0.5rem; margin-top: 0.375rem; color: var(--novara-color-textMuted); font-size: 0.875rem; }
.nv-board-who :is(img, i) { display: grid; place-items: center; width: 1.625rem; height: 1.625rem; border-radius: 50%; background: color-mix(in oklab, var(--novara-color-accent) 26%, var(--novara-color-surface)); color: var(--novara-color-text); font-size: 0.6875rem; font-style: normal; font-weight: 700; object-fit: cover; }
.nv-board-grip { grid-column: 2; grid-row: 1 / span 2; align-self: start; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; margin: -0.5rem -0.25rem -0.5rem 0; padding: 0; border: 0; border-radius: var(--novara-radius-md); background: none; color: var(--novara-color-textMuted); cursor: grab; touch-action: none; }
.nv-board-grip:hover { color: var(--novara-color-text); }
.nv-board-grip svg { width: 1.125rem; height: 1.125rem; fill: currentColor; }
.nv-board :is(button, a):focus-visible { border-radius: var(--novara-radius-md); outline: 2px solid var(--novara-color-accent); outline-offset: -1px; }
.nv-board li[data-lifted] .nv-board-card { border-color: var(--novara-color-accent); box-shadow: 0 0 0 1px var(--novara-color-accent), 0 14px 30px -14px rgb(0 0 0 / 0.5); }
.nv-board-moves { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(4, 1fr) auto; gap: 0.25rem; margin-top: 0.625rem; padding-right: 0.375rem; }
.nv-board-moves button { display: grid; place-items: center; min-width: 0; height: 2.75rem; padding: 0; border: 1px solid var(--novara-color-border); border-radius: var(--novara-radius-md); background: none; color: inherit; font: 700 0.9375rem/1 var(--novara-font-body); cursor: pointer; }
.nv-board-moves button:disabled { opacity: 0.35; cursor: default; }
.nv-board-moves button:last-child { padding: 0 0.875rem; border-color: transparent; background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-board-moves svg { width: 1.25rem; height: 1.25rem; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.nv-board li[data-gone] .nv-board-card { border-style: dashed; border-color: var(--novara-color-borderStrong); background: none; }
.nv-board li[data-gone] .nv-board-card > * { visibility: hidden; }
.nv-board-ghost { position: absolute; z-index: 5; top: 0; left: 0; pointer-events: none; }
.nv-board-ghost .nv-board-card { border-color: var(--novara-color-borderStrong); box-shadow: 0 22px 44px -16px rgb(0 0 0 / 0.55); rotate: 2deg; }
.nv-board[data-busy] { cursor: grabbing; user-select: none; -webkit-user-select: none; }
.nv-board-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@container (min-width: 40rem) { .nv-board-column { flex-basis: 13rem; } }
@media (prefers-reduced-motion: reduce) { .nv-board-ghost .nv-board-card { rotate: none; } }`;

/** Takes a card out and puts it back in a column, before another card or at the end. */
function put(cards: readonly BoardCard[], id: string, column: string, before: string | null) {
  const card = cards.find((other) => other.id === id)!;
  const rest = cards.filter((other) => other.id !== id);
  const at = before === null ? rest.length : rest.findIndex((other) => other.id === before);
  return [...rest.slice(0, at), { ...card, column }, ...rest.slice(at)];
}
const initials = (name: string) => name.split(/\s+/).map((word) => word.slice(0, 1)).slice(0, 2).join("").toUpperCase();
const ARROWS = { left: "M14.5 5.5L8 12l6.5 6.5", right: "M9.5 5.5L16 12l-6.5 6.5", up: "M5.5 14.5L12 8l6.5 6.5", down: "M5.5 9.5L12 16l6.5-6.5" } as const;
type Way = keyof typeof ARROWS;

function Face({ card, children }: { card: BoardCard; children?: React.ReactNode }) {
  return (
    <>
      {card.tag ? <span className="nv-board-tag">{card.tag}</span> : null}
      <span className="nv-board-title">{card.href ? <a href={card.href} draggable={false}>{card.title}</a> : card.title}</span>
      {children}
      {card.text ? <span className="nv-board-text">{card.text}</span> : null}
      {card.who ? <span className="nv-board-who">{card.who.image ? <img src={card.who.image} alt="" draggable={false} /> : <i aria-hidden="true">{initials(card.who.name)}</i>}{card.who.name}</span> : null}
    </>
  );
}

/** Jobs in columns, to drag from one to the next. It works with a finger and with the keyboard, and a tap on the handle gives buttons instead. */
export function Board({ columns, cards, onChange, label = "Board", empty = "Nothing here" }: BoardProps) {
  const [list, setList] = React.useState<BoardCard[]>([...cards]);
  const [lifted, setLifted] = React.useState<string | null>(null);
  const [drag, setDrag] = React.useState<{ id: string; width: number } | null>(null);
  const [said, setSaid] = React.useState("");
  const root = React.useRef<HTMLDivElement>(null);
  const scroller = React.useRef<HTMLDivElement>(null);
  const ghost = React.useRef<HTMLDivElement>(null);
  const latest = React.useRef(list);
  const before = React.useRef<BoardCard[]>(list);
  const spots = React.useRef(new Map<string, DOMRect>());
  const held = React.useRef<{ id: string; x: number; y: number; dx: number; dy: number; live: boolean } | null>(null);
  const refocus = React.useRef<string | null>(null);
  const settled = React.useRef(0);
  const wants = React.useRef({ columns, onChange });
  latest.current = list;
  wants.current = { columns, onChange };

  // Compared by what is in them, so a list written out afresh on every render does not undo a move.
  const given = JSON.stringify(cards);
  React.useEffect(() => setList(JSON.parse(given) as BoardCard[]), [given]);

  const items = () => [...root.current!.querySelectorAll<HTMLElement>("li[data-card]")];
  const name = (id: string, all = latest.current) => {
    const card = all.find((other) => other.id === id)!;
    const mates = all.filter((other) => other.column === card.column);
    return `${card.title}. ${columns.find((column) => column.id === card.column)?.title}, ${mates.indexOf(card) + 1} of ${mates.length}`;
  };
  /** Notes where everything is, so it can slide to where it goes next. */
  const change = (next: BoardCard[]) => {
    spots.current = new Map(items().map((item) => [item.dataset.card!, item.getBoundingClientRect()]));
    latest.current = next;
    setList(next);
  };
  React.useLayoutEffect(() => {
    const was = spots.current;
    spots.current = new Map();
    if (was.size && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const item of items()) {
        const from = was.get(item.dataset.card!);
        const to = item.getBoundingClientRect();
        if (from && (from.x !== to.x || from.y !== to.y)) item.animate?.([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
      }
    }
    if (!refocus.current) return;
    const item = items().find((other) => other.dataset.card === refocus.current);
    refocus.current = null;
    item?.querySelector<HTMLElement>(".nv-board-grip")?.focus({ preventScroll: true });
    item?.scrollIntoView?.({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [list]);

  const lift = (id: string) => {
    before.current = latest.current;
    setLifted(id);
    setSaid(`Picked up ${name(id)}. Use the arrow keys to move it, Enter to put it down, or Escape to put it back.`);
  };
  const drop = () => {
    if (!lifted) return;
    setSaid(`Put down ${name(lifted)}.`);
    setLifted(null);
    if (latest.current !== before.current) onChange?.(latest.current);
  };
  const cancel = () => {
    if (!lifted) return;
    refocus.current = lifted;
    change(before.current);
    setLifted(null);
    setSaid(`${latest.current.find((card) => card.id === lifted)!.title} is back where it was.`);
  };
  const target = (id: string, way: Way) => {
    const card = latest.current.find((other) => other.id === id)!;
    const mates = latest.current.filter((other) => other.column === card.column);
    const at = mates.indexOf(card);
    if (way === "up") return at > 0 ? { column: card.column, before: mates[at - 1]!.id } : null;
    if (way === "down") return at < mates.length - 1 ? { column: card.column, before: mates[at + 2]?.id ?? null } : null;
    const column = columns[columns.findIndex((other) => other.id === card.column) + (way === "left" ? -1 : 1)];
    return column ? { column: column.id, before: latest.current.filter((other) => other.column === column.id)[at]?.id ?? null } : null;
  };
  const move = (id: string, way: Way) => {
    const to = target(id, way);
    if (!to) return;
    refocus.current = id;
    change(put(latest.current, id, to.column, to.before));
    setSaid(name(id));
  };

  // Dragging. It listens to the window, because a card that changes column is a new element and would lose the pointer.
  React.useEffect(() => {
    const element = root.current!;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pointer = { x: 0, y: 0 };
    let dropped = -1000;
    const follow = () => {
      const box = element.getBoundingClientRect();
      const hold = held.current;
      if (hold && ghost.current) ghost.current.style.transform = `translate(${pointer.x - box.left - hold.dx}px, ${pointer.y - box.top - hold.dy}px)`;
    };
    const settle = () => {
      const hold = held.current!;
      const over = [...element.querySelectorAll<HTMLElement>("[data-column]")].find((column) => {
        const box = column.getBoundingClientRect();
        return pointer.x >= box.left && pointer.x <= box.right;
      });
      if (!over) return;
      const next = [...over.querySelectorAll<HTMLElement>("li[data-card]")].filter((item) => item.dataset.card !== hold.id).find((item) => {
        const box = item.getBoundingClientRect();
        return pointer.y - hold.dy + 20 < box.top + box.height / 2;
      });
      const now = latest.current;
      const made = put(now, hold.id, over.dataset.column!, next?.dataset.card ?? null);
      const shape = (all: BoardCard[]) => wants.current.columns.map((column) => all.filter((card) => card.column === column.id).map((card) => card.id).join()).join("|");
      // Cards still sliding would be measured halfway, so wait until they are still.
      if (shape(made) === shape(now) || performance.now() - settled.current < 120) return;
      settled.current = performance.now();
      change(made);
    };
    const roll = () => {
      // Near either end the columns scroll along by themselves.
      const view = scroller.current!;
      const box = view.getBoundingClientRect();
      const pull = pointer.x < box.left + 56 ? pointer.x - box.left - 56 : pointer.x > box.right - 56 ? pointer.x - box.right + 56 : 0;
      if (pull) view.scrollLeft += Math.max(-14, Math.min(14, pull / 4));
      settle();
      frame = requestAnimationFrame(roll);
    };
    const begin = () => {
      const hold = held.current!;
      const item = items().find((other) => other.dataset.card === hold.id)!;
      hold.live = true;
      before.current = latest.current;
      setLifted(null);
      setDrag({ id: hold.id, width: item.offsetWidth });
      navigator.vibrate?.(8);
      frame = requestAnimationFrame(roll);
    };
    const end = (keep: boolean) => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      const hold = held.current;
      held.current = null;
      if (!hold?.live) return;
      dropped = performance.now();
      if (!keep) change(before.current);
      const moved = keep && latest.current !== before.current;
      const float = ghost.current;
      const finish = () => {
        setDrag(null);
        if (moved) {
          setSaid(`Put down ${name(hold.id)}.`);
          wants.current.onChange?.(latest.current);
        }
      };
      const home = items().find((other) => other.dataset.card === hold.id)?.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      if (!float?.animate || !home || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
      const glide = float.animate([{ transform: float.style.transform }, { transform: `translate(${home.left - box.left}px, ${home.top - box.top}px)` }], { duration: 200, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" });
      glide.onfinish = glide.oncancel = finish;
    };
    const down = (event: PointerEvent) => {
      const item = (event.target as Element).closest<HTMLElement>("li[data-card]");
      if (!item || event.button || held.current || (event.target as Element).closest(".nv-board-moves")) return;
      const box = item.getBoundingClientRect();
      pointer = { x: event.clientX, y: event.clientY };
      held.current = { id: item.dataset.card!, x: event.clientX, y: event.clientY, dx: event.clientX - box.left, dy: event.clientY - box.top, live: false };
      // A finger on the card may be about to scroll, so it has to rest there first. On the handle it can only mean one thing.
      if (event.pointerType !== "mouse" && !(event.target as Element).closest(".nv-board-grip")) timer = setTimeout(begin, 280);
      else timer = undefined;
    };
    const go = (event: PointerEvent) => {
      const hold = held.current;
      if (!hold) return;
      pointer = { x: event.clientX, y: event.clientY };
      if (hold.live) return follow();
      if (Math.hypot(event.clientX - hold.x, event.clientY - hold.y) < 6) return;
      if (timer === undefined) return begin();
      clearTimeout(timer);
      held.current = null;
    };
    const up = () => end(true);
    const stop = () => end(false);
    const key = (event: KeyboardEvent) => event.key === "Escape" && held.current?.live && end(false);
    // Once a card is up, the page has to stay still under the finger.
    const still = (event: TouchEvent) => held.current?.live && event.preventDefault();
    // Letting go counts as a click on whatever is underneath. It is not meant as one.
    const click = (event: MouseEvent) => {
      if (performance.now() - dropped > 80) return;
      event.preventDefault();
      event.stopPropagation();
    };
    // Dragging a card over words would otherwise select them.
    const pick = (event: Event) => held.current && event.preventDefault();
    element.addEventListener("pointerdown", down);
    document.addEventListener("selectstart", pick);
    element.addEventListener("touchmove", still, { passive: false });
    element.addEventListener("click", click, true);
    window.addEventListener("pointermove", go);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      element.removeEventListener("pointerdown", down);
      document.removeEventListener("selectstart", pick);
      element.removeEventListener("touchmove", still);
      element.removeEventListener("click", click, true);
      window.removeEventListener("pointermove", go);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("keydown", key);
    };
    // The handlers read everything that changes through refs, so they are set up once.
  }, []);

  // The floating copy is drawn a moment after the card is picked up, so it is put under the pointer before anyone sees it.
  React.useLayoutEffect(() => {
    const hold = held.current;
    if (!drag || !hold || !ghost.current) return;
    const box = root.current!.getBoundingClientRect();
    ghost.current.style.transform = `translate(${hold.x - box.left - hold.dx}px, ${hold.y - box.top - hold.dy}px)`;
  }, [drag]);

  const onKey = (event: React.KeyboardEvent, id: string) => {
    if (lifted !== id) return;
    const way = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" }[event.key] as Way | undefined;
    if (way) {
      event.preventDefault();
      move(id, way);
    } else if (event.key === "Escape") cancel();
  };
  const flying = drag ? list.find((card) => card.id === drag.id) : undefined;
  return (
    <div ref={root} className="nv-board" role="group" aria-label={label} data-busy={drag ? "" : undefined}>
      <style href="nv-board" precedence="novara">{css}</style>
      <div ref={scroller} className="nv-board-columns">
        {columns.map((column) => {
          const mine = list.filter((card) => card.column === column.id);
          return (
            <section key={column.id} className="nv-board-column" data-column={column.id} aria-label={column.title}>
              <h3>{column.title}<span data-over={column.limit !== undefined && mine.length > column.limit ? "" : undefined}>{mine.length}{column.limit === undefined ? null : ` of ${column.limit}`}</span></h3>
              <ul>
                {mine.map((card) => (
                  <li key={card.id} data-card={card.id} data-lifted={lifted === card.id ? "" : undefined} data-gone={drag?.id === card.id ? "" : undefined} onKeyDown={(event) => onKey(event, card.id)}>
                    <div className="nv-board-card">
                      <Face card={card}><button type="button" className="nv-board-grip" aria-label={`Move ${card.title}`} aria-pressed={lifted === card.id} onClick={() => (lifted === card.id ? drop() : lift(card.id))}><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M6 3.5a1.4 1.4 0 110 .01zM12 3.5a1.4 1.4 0 110 .01zM6 9a1.4 1.4 0 110 .01zM12 9a1.4 1.4 0 110 .01zM6 14.5a1.4 1.4 0 110 .01zM12 14.5a1.4 1.4 0 110 .01z" /></svg></button></Face>
                      {lifted === card.id ? <div className="nv-board-moves">{(Object.keys(ARROWS) as Way[]).map((way) => <button key={way} type="button" aria-label={`Move ${way}`} disabled={!target(card.id, way)} onClick={() => move(card.id, way)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ARROWS[way]} /></svg></button>)}<button type="button" onClick={drop}>Done</button></div> : null}
                    </div>
                  </li>
                ))}
                {mine.length ? null : <li className="nv-board-empty">{empty}</li>}
              </ul>
            </section>
          );
        })}
      </div>
      {drag && flying ? <div ref={ghost} className="nv-board-ghost" aria-hidden="true" style={{ width: drag.width }}><div className="nv-board-card"><Face card={flying} /></div></div> : null}
      <p className="nv-board-say" role="status">{said}</p>
    </div>
  );
}
