"use client";

import * as React from "react";

export interface SeatKind {
  label: string;
  /** For one seat. */
  price: number;
  /** A space for a wheelchair, drawn with its sign. */
  access?: boolean;
}

export interface SeatPickerProps {
  headline?: string;
  text?: string;
  /** From the front to the back. Each letter in seats is one seat of that kind, and a space is a gap to walk through: "aaa bbbb aaa". */
  rows: readonly { name: string; seats: string }[];
  /** What each letter in the plan stands for. Up to four. */
  kinds: Readonly<Record<string, SeatKind>>;
  /** Seats that have gone, as row and number counted from the left: B4. */
  taken?: readonly string[];
  /** The most one person may choose. */
  max?: number;
  /** What they are all facing. */
  front?: string;
  /** What the button says. */
  actionLabel?: string;
  /** Given the seats and what they come to. Return the promise, and the button waits for it. */
  onBook?: (seats: string[], total: number) => unknown;
  /** Called with the whole choice each time it changes, in the order they sit. */
  onSeatsChange?: (seats: string[]) => void;
  /** Any currency code, such as GBP or EUR. */
  currency?: string;
  locale?: string;
}

const css = `
.nv-seats { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-seats-head { margin-bottom: clamp(1.5rem, 4cqw, 2.5rem); }
.nv-seats-head h2 { margin: 0; font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-seats-head p { max-width: 46ch; margin: 1rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-seats-grid { display: grid; gap: 2rem clamp(2rem, 6cqw, 5rem); }
.nv-seats-plan { min-width: 0; }
.nv-seats-scroll { overflow-x: auto; margin: 0 -0.25rem; padding: 0.25rem; scrollbar-width: thin; }
.nv-seats-front { display: block; width: 100%; height: 2.25rem; }
.nv-seats-front path { fill: none; stroke: var(--novara-color-accent); stroke-width: 3; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.nv-seats-face { margin: -1.25rem 0 1rem; color: var(--novara-color-textMuted); font-size: 0.9375rem; font-weight: 600; line-height: 1.4; text-align: center; }
.nv-seats-rows { min-width: calc(var(--across) * 1.5rem + 2.25rem + (var(--places) + 1) * 2px); }
/* Every seat is as wide as the fullest row allows, so a short row does not have bigger ones. */
.nv-seats-row { --gap: clamp(2px, 0.8cqw, 6px); --seat: min(2.75rem, (100% - 2.25rem - (var(--places) + 1) * var(--gap)) / var(--across)); display: flex; align-items: center; justify-content: center; gap: var(--gap); margin-bottom: clamp(3px, 0.9cqw, 7px); }
.nv-seats-row > b { flex: none; width: 1.125rem; color: var(--novara-color-textMuted); font-size: 0.875rem; font-weight: 600; text-align: center; }
.nv-seats-row > i { flex: none; width: calc(var(--seat) * 0.6); }
.nv-seat { position: relative; flex: none; box-sizing: border-box; width: var(--seat); aspect-ratio: 1; padding: 0; border: 1.5px solid color-mix(in oklab, var(--novara-color-text) 62%, transparent); border-radius: 38% 38% 18% 18%; background: color-mix(in oklab, var(--novara-color-accent) calc(var(--kind) * 30%), var(--novara-color-bg)); color: inherit; font: 700 0.8125rem/1 var(--novara-font-body); font-variant-numeric: tabular-nums; cursor: pointer; transition: background-color 160ms, translate 220ms var(--novara-ease); -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
.nv-seat span { opacity: 0; }
.nv-seat svg { position: absolute; inset: 18%; width: 64%; height: 64%; fill: currentColor; }
@media (hover: hover) { .nv-seat:hover:not([aria-disabled]) { translate: 0 -2px; } .nv-seat:hover:not([aria-disabled]) span { opacity: 1; } .nv-seat:hover:not([aria-disabled]) svg { opacity: 0; } }
.nv-seat:focus-visible { z-index: 1; outline: 3px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-seat[aria-pressed="true"] { border-color: var(--novara-color-text); background: var(--novara-color-text); color: var(--novara-color-bg); translate: 0 -2px; }
.nv-seat[aria-pressed="true"] span { opacity: 1; }
.nv-seat[aria-pressed="true"] svg { opacity: 0; }
.nv-seat[aria-disabled] { border-color: color-mix(in oklab, var(--novara-color-text) 20%, transparent); background: linear-gradient(45deg, transparent 47%, color-mix(in oklab, var(--novara-color-text) 26%, transparent) 47% 53%, transparent 53%); cursor: not-allowed; }
.nv-seat[aria-disabled] svg { opacity: 0.25; }
.nv-seats-key { display: flex; flex-wrap: wrap; gap: 0.5rem 1.5rem; margin: 1.25rem 0 0; padding: 0; list-style: none; font-weight: 600; line-height: 1.4; }
.nv-seats-key li { display: flex; align-items: center; gap: 0.5rem; }
.nv-seats-key .nv-seat { flex: none; width: 1.5rem; cursor: default; translate: none; }
.nv-seats-key small { color: var(--novara-color-textMuted); font-size: inherit; font-weight: 500; }
.nv-seats-side { display: grid; align-content: start; gap: 1.5rem; }
.nv-seats-find { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; }
.nv-seats-count { display: inline-flex; align-items: center; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); font-weight: 700; font-variant-numeric: tabular-nums; }
.nv-seats-count b { min-width: 1.5rem; text-align: center; }
.nv-seats-count button { width: 2.75rem; height: 2.75rem; padding: 0; border: 0; background: none; color: inherit; font: 500 1.375rem/1 var(--novara-font-body); cursor: pointer; }
.nv-seats-count button[aria-disabled] { opacity: 0.3; cursor: default; }
.nv-seats-find > button { min-height: 2.875rem; padding: 0 1.25rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: none; color: inherit; font: 700 1rem/1 var(--novara-font-body); cursor: pointer; }
.nv-seats-find > button:hover { border-color: currentColor; }
.nv-seats-sum { display: grid; gap: 0.25rem; padding-top: 1.25rem; border-top: 1px solid var(--novara-color-border); }
.nv-seats-sum p { margin: 0; min-height: 1.5em; font-weight: 600; line-height: 1.5; }
.nv-seats-sum > b { font: var(--novara-weight-display, 300) 3rem/1.1 var(--novara-font-display); font-variant-numeric: lining-nums; }
.nv-seats-go { min-height: 3.25rem; margin-top: 1rem; padding: 0 1.5rem; border: 0; border-radius: var(--novara-radius-md); background: var(--novara-color-accent); color: var(--novara-color-bg); font: 700 1.0625rem/1 var(--novara-font-body); cursor: pointer; }
.nv-seats-go[aria-disabled] { background: color-mix(in oklab, var(--novara-color-text) 14%, transparent); color: var(--novara-color-textMuted); cursor: default; }
.nv-seats-side button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-seats-sum .nv-seats-wrong { color: var(--novara-color-danger); }
@container (min-width: 46rem) { .nv-seats-grid { grid-template-columns: minmax(0, 7fr) minmax(16rem, 4fr); } .nv-seats-side { position: sticky; top: 6rem; align-self: start; } }
@media (prefers-reduced-motion: reduce) { .nv-seat { transition: none; } }`;

interface Seat { id: string; kind: string; row: number; number: number; /** Where it is across the plan, counting gaps, so seats one behind another line up. */ across: number }

/** Every seat in a plan, with the middle of every row at 0. */
function seatsOf(rows: SeatPickerProps["rows"]): Seat[] {
  return rows.flatMap(({ name, seats }, row) => {
    let number = 0;
    return [...seats].flatMap((kind, place) => (kind === " " ? [] : [{ id: `${name}${++number}`, kind, row, number, across: place - (seats.length - 1) / 2 }]));
  });
}

/** The best free seats side by side: nearest the middle, then nearest the front. Empty when there are not that many together. */
export function seatsTogether(rows: SeatPickerProps["rows"], count: number, isFree: (id: string, kind: string) => boolean): string[] {
  const all = seatsOf(rows);
  let best: { score: number; ids: string[] } = { score: Infinity, ids: [] };
  for (let at = 0; at + count <= all.length; at++) {
    const group = all.slice(at, at + count);
    const beside = group.every((seat, index) => isFree(seat.id, seat.kind) && (index === 0 || (seat.row === group[0]!.row && seat.across === group[index - 1]!.across + 1)));
    if (!beside) continue;
    const middle = Math.abs(group.reduce((sum, seat) => sum + seat.across, 0) / count);
    const score = middle + group[0]!.row * 0.8;
    if (score < best.score) best = { score, ids: group.map((seat) => seat.id) };
  }
  return best.ids;
}

const SIGN = "M9.2 4.6a2 2 0 100-4 2 2 0 000 4zM8.2 5.6v6.2h5.3l2.3 5.3 1.9-.8-2.8-6.4h-4.6V8.6h4V6.8h-4V5.6zM6.6 9.3a5 5 0 106.3 6.4l-.9-2a3.3 3.3 0 11-5.4-2.5z";

/** A plan of the room to choose seats from, with a button that finds the best ones together. */
export function SeatPicker({ headline, text, rows, kinds, taken = [], max = 8, front = "Front", actionLabel = "Book these", onBook, onSeatsChange, currency = "GBP", locale = "en-GB" }: SeatPickerProps) {
  const [picked, setPicked] = React.useState<readonly string[]>([]);
  const [count, setCount] = React.useState(Math.min(2, max));
  const [at, setAt] = React.useState<string | null>(null);
  const [says, setSays] = React.useState<{ text: string; wrong?: boolean } | null>(null);
  const [stage, setStage] = React.useState<"open" | "busy" | "booked">("open");
  const plan = React.useRef<HTMLDivElement>(null);
  const all = React.useMemo(() => seatsOf(rows), [rows]);
  const gone = new Set(taken);
  // A seat somebody else has just taken is let go, and so is one that is not in this plan any more.
  const chosen = picked.filter((id) => (stage === "booked" || !gone.has(id)) && all.some((seat) => seat.id === id));
  const letters = Object.keys(kinds);
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: Number.isInteger(value) ? 0 : 2 }).format(value);
  const price = (id: string) => kinds[all.find((seat) => seat.id === id)!.kind]!.price;
  const total = chosen.reduce((sum, id) => sum + price(id), 0);
  const join = (ids: readonly string[]) => new Intl.ListFormat(locale).format(ids);

  const choose = (ids: readonly string[]) => {
    setStage("open");
    setPicked(ids);
    onSeatsChange?.([...ids]);
  };
  const press = (seat: Seat) => {
    setAt(seat.id);
    if (gone.has(seat.id)) return;
    if (chosen.includes(seat.id)) {
      setSays(null);
      return choose(chosen.filter((id) => id !== seat.id));
    }
    if (chosen.length >= max) return setSays({ text: `${max} is the most you can choose at once.`, wrong: true });
    setSays(null);
    // In the order they sit, not the order they were pressed.
    choose(all.filter(({ id }) => id === seat.id || chosen.includes(id)).map(({ id }) => id));
  };
  const find = () => {
    const ids = seatsTogether(rows, count, (id, kind) => !gone.has(id) && !kinds[kind]!.access);
    if (!ids.length) return setSays({ text: count === 1 ? "Every seat has gone." : `There are not ${count} together. Try fewer, or choose them one by one.`, wrong: true });
    choose(ids);
    setAt(ids[0]!);
    setSays(null);
  };
  const onKeyDown = (event: React.KeyboardEvent, seat: Seat) => {
    const row = all.filter((other) => other.row === seat.row);
    const beside = (by: number) => row[row.indexOf(seat) + by];
    const behind = (by: number) => all.filter((other) => other.row === seat.row + by).sort((one, two) => Math.abs(one.across - seat.across) - Math.abs(two.across - seat.across))[0];
    const ways: Record<string, () => Seat | undefined> = { ArrowLeft: () => beside(-1), ArrowRight: () => beside(1), ArrowUp: () => behind(-1), ArrowDown: () => behind(1), Home: () => row[0], End: () => row.at(-1) };
    const way = ways[event.key];
    if (!way) return;
    const to = way();
    event.preventDefault();
    if (!to) return;
    setAt(to.id);
    plan.current?.querySelector<HTMLElement>(`[data-seat="${to.id}"]`)?.focus();
  };
  const book = async () => {
    if (stage !== "open") return;
    if (!chosen.length) return setSays({ text: "Choose a seat first.", wrong: true });
    setStage("busy");
    try {
      await onBook?.([...chosen], total);
      setSays({ text: `${join(chosen)} ${chosen.length === 1 ? "is" : "are"} yours.` });
      setStage("booked");
    } catch {
      setSays({ text: "That did not go through. Nothing has been booked, so please try again.", wrong: true });
      setStage("open");
    }
  };
  const tabStop = at ?? all.find((seat) => !gone.has(seat.id))?.id;
  const tint = (kind: string) => ({ "--kind": letters.indexOf(kind) }) as React.CSSProperties;
  return (
    <section className="nv-seats" aria-label={headline ?? "Choose your seats"}>
      <style href="nv-seat-picker" precedence="novara">{css}</style>
      {headline || text ? <div className="nv-seats-head">{headline ? <h2>{headline}</h2> : null}{text ? <p>{text}</p> : null}</div> : null}
      <div className="nv-seats-grid">
        <div className="nv-seats-plan">
          <div className="nv-seats-scroll">
            <svg className="nv-seats-front" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M12 17Q50 -9 88 17" /></svg>
            <p className="nv-seats-face">{front}</p>
            <div ref={plan} className="nv-seats-rows" role="group" aria-label={`Seats, ${front.toLowerCase()} first. Use the arrow keys to move about`} style={{ "--places": Math.max(...rows.map((row) => row.seats.length)), "--across": Math.max(...rows.map((row) => [...row.seats].reduce((sum, letter) => sum + (letter === " " ? 0.6 : 1), 0))) } as React.CSSProperties}>
              {rows.map((row, index) => (
                <div key={row.name} className="nv-seats-row" role="group" aria-label={`Row ${row.name}`}>
                  <b aria-hidden="true">{row.name}</b>
                  {[...row.seats].map((letter, place) => {
                    if (letter === " ") return <i key={place} />;
                    const seat = all.find((other) => other.row === index && other.across === place - (row.seats.length - 1) / 2)!;
                    const kind = kinds[letter]!;
                    const off = gone.has(seat.id);
                    return (
                      <button key={place} type="button" className="nv-seat" data-seat={seat.id} tabIndex={seat.id === tabStop ? 0 : -1} aria-pressed={off ? undefined : chosen.includes(seat.id)} aria-disabled={off || undefined} aria-label={`${seat.id}, ${kind.label}, ${off ? "taken" : money(kind.price)}`} style={tint(letter)} onClick={() => press(seat)} onKeyDown={(event) => onKeyDown(event, seat)}>
                        {kind.access ? <svg viewBox="0 0 20 21" aria-hidden="true"><path d={SIGN} /></svg> : null}
                        <span aria-hidden="true">{off ? "" : seat.number}</span>
                      </button>
                    );
                  })}
                  <b aria-hidden="true">{row.name}</b>
                </div>
              ))}
            </div>
          </div>
          <ul className="nv-seats-key">
            {letters.map((letter) => <li key={letter}><span className="nv-seat" style={tint(letter)} aria-hidden="true">{kinds[letter]!.access ? <svg viewBox="0 0 20 21"><path d={SIGN} /></svg> : null}</span>{kinds[letter]!.label} <small>{money(kinds[letter]!.price)}</small></li>)}
            <li><span className="nv-seat" aria-disabled="true" aria-hidden="true" />Taken</li>
          </ul>
        </div>
        <div className="nv-seats-side">
          {max > 1 ? (
            <div className="nv-seats-find">
              <span className="nv-seats-count" role="group" aria-label="How many of you">
                <button type="button" aria-label="One fewer" aria-disabled={count <= 1 || undefined} onClick={() => setCount(Math.max(1, count - 1))}>−</button>
                <b aria-live="polite">{count}</b>
                <button type="button" aria-label="One more" aria-disabled={count >= max || undefined} onClick={() => setCount(Math.min(max, count + 1))}>+</button>
              </span>
              <button type="button" onClick={find}>{count === 1 ? "Find the best seat" : `Find ${count} together`}</button>
            </div>
          ) : null}
          <div className="nv-seats-sum">
            <p>{chosen.length ? join(chosen) : "No seats chosen yet"}</p>
            <b>{money(total)}</b>
            <p role="status" className={says?.wrong ? "nv-seats-wrong" : undefined}>{says?.text}</p>
            <button type="button" className="nv-seats-go" aria-disabled={!chosen.length || stage !== "open" || undefined} onClick={book}>{stage === "busy" ? "One moment" : stage === "booked" ? "Booked" : actionLabel}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
