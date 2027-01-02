"use client";

import * as React from "react";

export interface PhotoTableProps {
  headline?: string;
  text?: string;
  /** Four to eight is best. */
  photos: readonly { src: string; alt: string; caption?: string }[];
  /** The button that scatters them again. */
  shuffleLabel?: string;
}

interface Place { u: number; v: number; turn: number; top: number }

const css = `
.nv-table-top { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-table-head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 1rem 2rem; margin-bottom: 1rem; }
.nv-table-head h2 { margin: 0; font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-table-head p { max-width: 44ch; margin: 0.875rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-table-head button { min-height: 2.75rem; padding: 0 1.25rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: none; color: inherit; font: 700 1rem/1 var(--novara-font-body); cursor: pointer; }
.nv-table-head button:hover { border-color: currentColor; }
/* u runs along the longer way and v across it, so the same spread stands on end on a phone. half keeps every print inside. */
.nv-table-space { --wide: clamp(8.5rem, 43cqw, 14rem); --half: calc(var(--wide) * 0.56); --tall: calc(var(--half) + 1.5rem); position: relative; height: calc(var(--columns) * (var(--wide) + 3.5rem) + 2rem); margin: 0; padding: 0; list-style: none; }
.nv-table-space li { --left: var(--v); --down: var(--u); position: absolute; top: calc(var(--tall) + var(--down) * (100% - 2 * var(--tall))); left: calc(var(--half) + var(--left) * (100% - 2 * var(--half))); z-index: var(--top); width: var(--wide); translate: -50% -50%; rotate: calc(var(--turn) * 1deg); transition: top 720ms var(--novara-ease), left 720ms var(--novara-ease), rotate 720ms var(--novara-ease); }
@container (min-width: 44rem) { .nv-table-space { --wide: clamp(12rem, calc(86cqw / var(--columns)), 20rem); height: calc(var(--rows) * (var(--wide) + 3.75rem) + 2rem); } .nv-table-space li { --left: var(--u); --down: var(--v); } }
.nv-table-space li[data-held] { transition: none; }
.nv-table-space button { display: block; width: 100%; padding: 0.625rem 0.625rem 0; border: 0; border-radius: 2px; background: #fdfcf8; color: #1b2129; font: 600 1rem/1.35 var(--novara-font-body); text-align: left; box-shadow: 0 1px 3px rgb(0 0 0 / 0.3), 0 14px 26px -14px rgb(0 0 0 / 0.55); cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; transition: scale 420ms var(--novara-ease), box-shadow 420ms; }
.nv-table-space [data-held] button { scale: 1.05; box-shadow: 0 2px 5px rgb(0 0 0 / 0.25), 0 36px 48px -20px rgb(0 0 0 / 0.55); cursor: grabbing; }
.nv-table-space [data-up] { top: 50%; left: 50%; rotate: 0deg; }
.nv-table-space [data-up] button { scale: var(--big, 1.9); box-shadow: 0 4px 10px rgb(0 0 0 / 0.3), 0 50px 80px -24px rgb(0 0 0 / 0.75); }
.nv-table-space button:focus-visible { outline: 3px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-table-space img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; pointer-events: none; }
.nv-table-space span { display: flex; align-items: center; min-height: 3rem; padding: 0.25rem 0.125rem; text-wrap: balance; }
@container (min-width: 44rem) { .nv-table-space { --big: 1.6; } }
@media (prefers-reduced-motion: reduce) { .nv-table-space :is(li, button) { transition: none; } }`;

const keep = (value: number) => Math.max(0, Math.min(1, value));
const grid = (count: number) => {
  const columns = Math.ceil(Math.sqrt(count * 1.35));
  return { columns, rows: Math.ceil(count / columns) };
};

/** The same spread every time, so the page comes out of the server the way it is drawn in the browser. */
function spread(count: number, round: number): Place[] {
  const chance = (n: number) => {
    const value = Math.sin(n * 91.7 + round * 47.3 + 3) * 43758.5453;
    return value - Math.floor(value);
  };
  const { columns, rows } = grid(count);
  const order = Array.from({ length: count }, (_, index) => index).sort((a, b) => (round ? chance(a + 50) - chance(b + 50) : a - b));
  return Array.from({ length: count }, (_, photo) => {
    const at = order.indexOf(photo);
    const row = Math.floor(at / columns);
    const inRow = Math.min(columns, count - row * columns);
    return {
      u: keep((inRow === 1 ? 0.5 : (at % columns) / (inRow - 1)) + (chance(photo) - 0.5) * 0.16),
      v: keep((rows === 1 ? 0.5 : row / (rows - 1)) + (chance(photo + 20) - 0.5) * 0.24),
      turn: (chance(photo + 40) - 0.5) * 20,
      top: at + 1,
    };
  });
}

/** Prints scattered on a table. Push them about, press one to pick it up, or shuffle the lot. */
export function PhotoTable({ headline, text, photos, shuffleLabel = "Shuffle them" }: PhotoTableProps) {
  const [round, setRound] = React.useState(0);
  const [places, setPlaces] = React.useState(() => spread(photos.length, 0));
  const [held, setHeld] = React.useState<number | null>(null);
  const [up, setUp] = React.useState<number | null>(null);
  const space = React.useRef<HTMLUListElement>(null);
  const grip = React.useRef<{ x: number; y: number; from: Place; moved: boolean } | null>(null);
  const top = Math.max(0, ...places.map((place) => place.top));
  const put = (index: number, next: Partial<Place>) => setPlaces((was) => was.map((place, at) => (at === index ? { ...place, ...next } : place)));

  /** Moves one by this many pixels from where it was, whichever way up the table is. */
  const push = (index: number, from: Place, dx: number, dy: number, turn: number) => {
    const { clientWidth, clientHeight } = space.current!;
    const print = space.current!.children[index] as HTMLElement;
    const across = dx / Math.max(1, clientWidth - print.offsetWidth * 1.12);
    const down = dy / Math.max(1, clientHeight - print.offsetWidth * 1.12 - 48);
    const upright = clientWidth < 704;
    put(index, { u: keep(from.u + (upright ? down : across)), v: keep(from.v + (upright ? across : down)), turn, top: top + 1 });
  };
  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const step = { ArrowLeft: [-28, 0], ArrowRight: [28, 0], ArrowUp: [0, -28], ArrowDown: [0, 28] }[event.key];
    if (event.key === "Escape") setUp(null);
    if (!step || up !== null) return;
    event.preventDefault();
    push(index, places[index]!, step[0]!, step[1]!, places[index]!.turn);
  };
  return (
    <section className="nv-table-top" aria-label={headline ?? "Photographs"}>
      <style href="nv-photo-table" precedence="novara">{css}</style>
      <div className="nv-table-head">
        <div>{headline ? <h2>{headline}</h2> : null}{text ? <p>{text}</p> : null}</div>
        <button type="button" onClick={() => { setUp(null); setRound(round + 1); setPlaces(spread(photos.length, round + 1)); }}>{shuffleLabel}</button>
      </div>
      <ul ref={space} className="nv-table-space" style={{ "--columns": grid(photos.length).columns, "--rows": grid(photos.length).rows } as React.CSSProperties}>
        {photos.map((photo, index) => {
          const place = places[index]!;
          const lifted = index === up;
          return (
            <li key={photo.src + index} data-held={index === held || undefined} data-up={lifted || undefined} style={{ "--u": place.u, "--v": place.v, "--turn": place.turn, "--top": lifted ? 999 : place.top } as React.CSSProperties}>
              <button
                type="button"
                aria-pressed={lifted}
                aria-label={`${photo.alt}. ${lifted ? "Put it down" : "Pick it up"}`}
                onPointerDown={(event) => {
                  if (event.button) return;
                  event.currentTarget.setPointerCapture?.(event.pointerId);
                  grip.current = { x: event.clientX, y: event.clientY, from: place, moved: false };
                }}
                onPointerMove={(event) => {
                  const from = grip.current;
                  if (!from || lifted) return;
                  const [dx, dy] = [event.clientX - from.x, event.clientY - from.y];
                  if (!from.moved && Math.hypot(dx, dy) < 6) return;
                  if (!from.moved) {
                    from.moved = true;
                    setHeld(index);
                    setUp(null);
                  }
                  // Turns a little the way it is being dragged, as paper does.
                  push(index, from.from, dx, dy, from.from.turn + Math.max(-9, Math.min(9, dx / 30)));
                }}
                onPointerUp={() => setHeld(null)}
                onPointerCancel={() => { grip.current = null; setHeld(null); }}
                onClick={() => {
                  const moved = grip.current?.moved;
                  grip.current = null;
                  if (moved) return;
                  setUp(lifted ? null : index);
                  put(index, { top: top + 1 });
                }}
                onKeyDown={(event) => onKeyDown(event, index)}
                onBlur={() => lifted && setUp(null)}
              >
                <img src={photo.src} alt="" draggable={false} />
                <span>{photo.caption}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
