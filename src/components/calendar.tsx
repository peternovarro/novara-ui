"use client";

import * as React from "react";

export interface CalendarProps {
  label?: string;
  /** The chosen day, as YYYY-MM-DD. */
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (date: string) => void;
  /** First day that can be chosen, as YYYY-MM-DD, or "today". */
  min?: string;
  /** Last day that can be chosen, as YYYY-MM-DD, or "today". */
  max?: string;
  /** Return false for a day nobody can have. */
  isFree?: (date: string) => boolean;
  /** A few characters under a day, such as a price. */
  note?: (date: string) => string | undefined;
  /** Joins up the days from the first to the last. */
  span?: readonly [from: string, to: string];
  /** Runs when a mouse or the keyboard moves onto a day, and with null when it leaves. */
  onPoint?: (date: string | null) => void;
  /** Show two side by side where there is room. */
  months?: 1 | 2;
  /** First column of the week, where 0 is Sunday. */
  weekStart?: number;
  /** Move focus to the chosen day straight away. For a calendar that has just opened. */
  autoFocus?: boolean;
  locale?: string;
  className?: string;
}

const css = `
.nv-cal { container-type: inline-size; position: relative; width: 100%; min-width: 0; color: var(--novara-color-text); font-family: var(--novara-font-body); touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.nv-cal-wait { min-height: 17.25rem; }
.nv-cal-nav { position: absolute; z-index: 1; inset: 0 0 auto; display: flex; justify-content: space-between; pointer-events: none; }
.nv-cal-nav button { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 0; border-radius: var(--novara-radius-md); background: none; color: inherit; pointer-events: auto; cursor: pointer; }
.nv-cal-nav button:hover { background: color-mix(in oklab, currentColor 10%, transparent); }
.nv-cal-nav button[aria-disabled="true"] { opacity: 0.3; cursor: default; }
.nv-cal-months { display: grid; gap: 0 2rem; }
.nv-cal-month { min-width: 0; }
.nv-cal-month + .nv-cal-month { display: none; }
.nv-cal-title { display: flex; align-items: center; justify-content: center; gap: 0.125rem; height: 2.75rem; margin: 0 2.75rem; font-weight: 700; }
.nv-cal-title label { position: relative; display: grid; place-items: center; height: 2.25rem; padding: 0 0.375rem; border-radius: 6px; }
.nv-cal-title label:hover { background: color-mix(in oklab, currentColor 10%, transparent); }
.nv-cal-title select { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; font-size: 1rem; cursor: pointer; }
.nv-cal-title option { background: var(--novara-color-surface); color: var(--novara-color-text); }
.nv-cal table { width: 100%; border-collapse: collapse; table-layout: fixed; animation: nv-cal-in 320ms var(--novara-ease); }
.nv-cal th { height: 2rem; padding: 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-xs); font-weight: 600; text-align: center; }
.nv-cal td { position: relative; height: 2.5rem; padding: 1px 0; text-align: center; }
.nv-cal[data-notes] td { height: 3.25rem; }
.nv-cal td button { position: relative; display: grid; align-content: center; justify-items: center; box-sizing: border-box; width: 100%; height: 100%; padding: 0; border: 1px solid transparent; border-radius: var(--novara-radius-md); background: none; color: inherit; font: 600 var(--novara-text-base)/1.1 var(--novara-font-body); font-variant-numeric: tabular-nums; cursor: pointer; }
.nv-cal td button:hover { border-color: var(--novara-color-borderStrong); }
.nv-cal td small { min-height: 1.2em; color: var(--novara-color-textMuted); font-size: 0.6875rem; font-weight: 600; }
.nv-cal td button[aria-disabled="true"] { border-color: transparent; opacity: 0.36; text-decoration: line-through; cursor: default; }
.nv-cal td button[aria-current="date"]::after { content: ""; position: absolute; bottom: 0.25rem; width: 1rem; height: 2px; border-radius: 1px; background: currentColor; }
.nv-cal[data-notes] td button[aria-current="date"]::after { top: 0.3rem; bottom: auto; }
.nv-cal td[data-in]::before { content: ""; position: absolute; inset: 1px 0; background: color-mix(in oklab, var(--novara-color-accent) 24%, transparent); }
.nv-cal td[data-in="from"]::before { left: 50%; }
.nv-cal td[data-in="to"]::before { right: 50%; }
.nv-cal td[data-in="both"]::before { display: none; }
.nv-cal td[data-on] button { border-color: transparent; background: var(--novara-color-accent); color: var(--novara-color-bg); opacity: 1; }
.nv-cal td[data-on] small { color: inherit; }
.nv-cal button:focus-visible, .nv-cal label:has(select:focus-visible) { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-cal td button:focus-visible { z-index: 1; }
.nv-cal-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@keyframes nv-cal-in { from { opacity: 0; transform: translateX(var(--from, 0)); } }
@container (min-width: 34rem) {
  .nv-cal-months[data-two] { grid-template-columns: 1fr 1fr; }
  .nv-cal-month + .nv-cal-month { display: block; }
}
@media (prefers-reduced-motion: reduce) { .nv-cal table { animation: none; } }`;

// Days are kept as YYYY-MM-DD and moved about in UTC, where every day is 24 hours long.
const utc = (day: string) => new Date(`${day}T00:00:00Z`);
const key = (date: Date) => date.toISOString().slice(0, 10);

/** Moves a YYYY-MM-DD along by some days. */
export function shiftDay(day: string, by: number) {
  const date = utc(day);
  date.setUTCDate(date.getUTCDate() + by);
  return key(date);
}

/** Moves a YYYY-MM-DD along by some months. The 31st becomes the last day of a shorter month. */
export function shiftMonth(day: string, by: number) {
  const date = utc(day);
  const want = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + by);
  date.setUTCDate(Math.min(want, new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()));
  return key(date);
}

/** Writes a YYYY-MM-DD out in words. */
export const dayWords = (day: string, locale = "en-GB", options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "long", year: "numeric" }) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(utc(day));

const now = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const never = () => () => {};
/** Today where the visitor is. Null on the server, which may be in another time zone. */
export const useToday = (): string | null => React.useSyncExternalStore(never, now, () => null);

/** A month of days to choose from, with swiping, arrow keys and quick ways to a far-off month or year. */
export function Calendar({ label = "Choose a day", value, defaultValue, onValueChange, min, max, isFree, note, span, onPoint, months = 1, weekStart = 1, autoFocus = false, locale = "en-GB", className = "" }: CalendarProps) {
  const today = useToday();
  const [inner, setInner] = React.useState<string | null>(defaultValue ?? null);
  const chosen = value === undefined ? inner : value;
  const [moved, setMoved] = React.useState<string | null>(null);
  const [turned, setTurned] = React.useState<string | null>(null);
  const [way, setWay] = React.useState(0);
  const root = React.useRef<HTMLDivElement>(null);
  const wantsFocus = React.useRef(autoFocus);
  const swipe = React.useRef<{ x: number; y: number } | null>(null);
  const id = React.useId();

  const first = min === "today" ? today : (min ?? null);
  const last = max === "today" ? today : (max ?? null);
  const hold = (day: string) => (first && day < first ? first : last && day > last ? last : day);
  const view = turned ?? hold(chosen ?? span?.[0] ?? today ?? "2000-01-01").slice(0, 7);
  const shown = Array.from({ length: months }, (_, index) => shiftMonth(`${view}-01`, index).slice(0, 7));
  const open = (day: string) => !(first && day < first) && !(last && day > last) && (isFree?.(day) ?? true);
  // The one day that Tab lands on.
  const stop = moved && shown.includes(moved.slice(0, 7)) ? moved : ([chosen, span?.[0], today].find((day) => day?.startsWith(view)) ?? hold(`${view}-01`));

  React.useEffect(() => {
    if (!wantsFocus.current || !today) return;
    wantsFocus.current = false;
    const button = root.current?.querySelector<HTMLElement>(`[data-day="${stop}"]`);
    button?.focus({ preventScroll: true });
  }, [stop, view, today]);

  const turn = (to: string) => {
    const month = hold(`${to}-01`).slice(0, 7);
    setWay(Math.sign(month.localeCompare(view)));
    setTurned(month);
  };
  const go = (to: string) => {
    const day = hold(to);
    wantsFocus.current = true;
    setMoved(day);
    // A second month only counts when there was room to draw it.
    const drawn = root.current?.querySelector<HTMLElement>(`[data-day="${day}"]`);
    if (!drawn?.offsetParent) turn(day.slice(0, 7));
    onPoint?.(day);
  };
  const pick = (day: string) => {
    if (!open(day)) return;
    setInner(day);
    setMoved(day);
    setTurned(view);
    onValueChange?.(day);
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const from = (event.target as HTMLElement).dataset.day;
    if (!from) return;
    const column = (utc(from).getUTCDay() - weekStart + 7) % 7;
    const moves: Record<string, () => string> = {
      ArrowLeft: () => shiftDay(from, -1), ArrowRight: () => shiftDay(from, 1), ArrowUp: () => shiftDay(from, -7), ArrowDown: () => shiftDay(from, 7),
      Home: () => shiftDay(from, -column), End: () => shiftDay(from, 6 - column), PageUp: () => shiftMonth(from, event.shiftKey ? -12 : -1), PageDown: () => shiftMonth(from, event.shiftKey ? 12 : 1),
    };
    const to = moves[event.key]?.();
    if (!to) return;
    event.preventDefault();
    go(to);
  };

  if (!today) return <div className={`nv-cal nv-cal-wait ${className}`} aria-hidden="true"><style href="nv-calendar" precedence="novara">{css}</style></div>;

  const year = Number(view.slice(0, 4));
  const years = [Number((first ?? shiftMonth(today, -1320)).slice(0, 4)), Number((last ?? shiftMonth(today, 120)).slice(0, 4))].map((edge, index) => (index ? Math.max(edge, year) : Math.min(edge, year))) as [number, number];
  const back = shiftMonth(`${view}-01`, -1).slice(0, 7);
  const next = shiftMonth(`${view}-01`, 1).slice(0, 7);
  const noBack = !!first && back < first.slice(0, 7);
  const noNext = !!last && next > last.slice(0, 7);
  const name = (month: string) => dayWords(`${month}-01`, locale, { month: "long", year: "numeric" });

  return (
    <div
      ref={root}
      className={`nv-cal ${className}`}
      role="group"
      aria-label={label}
      data-notes={note ? true : undefined}
      style={{ "--from": `${way * 1.25}rem` } as React.CSSProperties}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => (swipe.current = event.pointerType === "mouse" ? null : { x: event.clientX, y: event.clientY })}
      onPointerUp={(event) => {
        const from = swipe.current;
        swipe.current = null;
        if (!from) return;
        const across = event.clientX - from.x;
        if (Math.abs(across) < 48 || Math.abs(across) < Math.abs(event.clientY - from.y) * 1.5) return;
        if (across > 0 ? !noBack : !noNext) turn(across > 0 ? back : next);
      }}
      onPointerLeave={() => onPoint?.(null)}
    >
      <style href="nv-calendar" precedence="novara">{css}</style>
      <div className="nv-cal-nav">
        {([[back, noBack, "Earlier", "M12 4l-6 6 6 6"], [next, noNext, "Later", "M8 4l6 6-6 6"]] as const).map(([to, stopped, words, path]) => (
          <button key={words} type="button" aria-label={`${words}, ${name(to)}`} aria-disabled={stopped || undefined} onClick={() => stopped || turn(to)}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
          </button>
        ))}
      </div>
      <span className="nv-cal-say" role="status">{turned ? name(view) : ""}</span>
      <div className="nv-cal-months" data-two={months > 1 || undefined}>
        {shown.map((month, index) => {
          const start = `${month}-01`;
          const lead = (utc(start).getUTCDay() - weekStart + 7) % 7;
          return (
            <div key={index} className="nv-cal-month">
              <div className="nv-cal-title">
                {index ? name(month) : (
                  <>
                    <label>
                      <span aria-hidden="true">{dayWords(start, locale, { month: "long" })}</span>
                      <select aria-label="Month" value={view.slice(5)} onChange={(event) => turn(`${view.slice(0, 5)}${event.target.value}`)}>
                        {Array.from({ length: 12 }, (_, at) => String(at + 1).padStart(2, "0")).map((at) => {
                          const option = `${view.slice(0, 5)}${at}`;
                          return <option key={at} value={at} disabled={(!!first && option < first.slice(0, 7)) || (!!last && option > last.slice(0, 7))}>{dayWords(`${option}-01`, locale, { month: "long" })}</option>;
                        })}
                      </select>
                    </label>
                    <label>
                      <span aria-hidden="true">{year}</span>
                      <select aria-label="Year" value={year} onChange={(event) => turn(`${event.target.value}${view.slice(4)}`)}>
                        {Array.from({ length: years[1] - years[0] + 1 }, (_, at) => years[0] + at).map((at) => <option key={at}>{at}</option>)}
                      </select>
                    </label>
                  </>
                )}
              </div>
              <table key={month} role="grid" aria-label={name(month)} id={`${id}-${index}`}>
                <thead><tr>{Array.from({ length: 7 }, (_, at) => {
                  // 2 January 2000 was a Sunday.
                  const day = shiftDay("2000-01-02", weekStart + at);
                  return <th key={at} scope="col" abbr={dayWords(day, locale, { weekday: "long" })}>{dayWords(day, locale, { weekday: "short" })}</th>;
                })}</tr></thead>
                <tbody>
                  {/* Five rows at least, so turning the page hardly ever moves what is underneath. */}
                  {Array.from({ length: Math.max(5, Math.ceil((lead + Number(shiftDay(shiftMonth(start, 1), -1).slice(8))) / 7)) }, (_, week) => (
                    <tr key={week}>
                      {Array.from({ length: 7 }, (_, at) => {
                        const day = shiftDay(start, week * 7 + at - lead);
                        if (!day.startsWith(month)) return <td key={at} role="gridcell" />;
                        const ends = span ? [day === span[0], day === span[1]] : [];
                        const on = span ? ends.some(Boolean) : day === chosen;
                        const inside = span && day >= span[0] && day <= span[1] ? (ends[0] && ends[1] ? "both" : ends[0] ? "from" : ends[1] ? "to" : "in") : undefined;
                        const words = note?.(day);
                        return (
                          <td key={at} role="gridcell" aria-selected={on || !!inside} data-on={on || undefined} data-in={inside}>
                            <button
                              type="button"
                              data-day={day}
                              tabIndex={day === stop ? 0 : -1}
                              aria-label={[dayWords(day, locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }), words].filter(Boolean).join(", ")}
                              aria-disabled={!open(day) || undefined}
                              aria-current={day === today ? "date" : undefined}
                              onClick={() => pick(day)}
                              onPointerEnter={(event) => event.pointerType === "mouse" && onPoint?.(day)}
                            >
                              {Number(day.slice(8))}
                              {note ? <small>{words}</small> : null}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </div>
  );
}
