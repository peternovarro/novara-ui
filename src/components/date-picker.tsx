"use client";

import * as React from "react";
import { Calendar, dayWords, shiftDay, useToday, type CalendarProps } from "./calendar";
import { Field } from "./field";
import { PopPanel } from "./popover";

export interface DatePickerProps extends Pick<CalendarProps, "min" | "max" | "isFree" | "note" | "weekStart" | "locale"> {
  id: string;
  label: string;
  /** The chosen day, as YYYY-MM-DD. Empty when there is none. */
  value?: string;
  defaultValue?: string;
  /** Runs with YYYY-MM-DD, or with nothing once it has been emptied. */
  onValueChange?: (date: string) => void;
  /** Buttons above the calendar. in is how many days from today. */
  quick?: readonly { label: string; in: number }[];
  description?: string;
  error?: string;
  required?: boolean;
  /** Name used when the form is sent. It goes as YYYY-MM-DD, however it was typed. */
  name?: string;
  placeholder?: string;
  disabled?: boolean;
}

const css = `
.nv-date { position: relative; }
.nv-date .nv-control { padding-right: 3.25rem; }
.nv-date-open { position: absolute; top: 1px; right: 1px; bottom: 1px; display: grid; place-items: center; width: 2.75rem; padding: 0; border: 0; border-radius: var(--novara-radius-sm); background: none; color: var(--novara-color-text); cursor: pointer; }
.nv-date-open:disabled { opacity: 0.5; cursor: default; }
.nv-date-open:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -3px; }
.nv-pop.nv-date-pop { width: min(21rem, calc(100vw - 1rem)); padding: 0.625rem; }
.nv-date-quick { display: flex; flex-wrap: wrap; gap: 0.375rem; margin: 0.25rem 0.25rem 0.625rem; }
.nv-date-quick button { min-height: 2.25rem; padding: 0 0.75rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-full); background: none; color: inherit; font: 600 var(--novara-text-sm)/1 var(--novara-font-body); cursor: pointer; }
.nv-date-quick button:hover { border-color: var(--novara-color-text); }
.nv-date-quick button:disabled { opacity: 0.4; cursor: default; }
.nv-date-quick button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@media (pointer: coarse) { .nv-date-quick button { min-height: 2.75rem; } }`;

const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

/** Reads a date the way people write them: 14/6/2027, 14 June, 2027-06-14 or tomorrow. Null when it is not one. */
export function readDay(text: string, today: string, { locale = "en-GB", max }: { locale?: string; max?: string } = {}): string | null {
  const words = plain(text).trim();
  const near = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  for (const away of [-1, 0, 1]) if (words === plain(near.format(away, "day"))) return shiftDay(today, away);

  const real = (year: number, month: number, day: number) => {
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCMonth() === month - 1 && date.getUTCDate() === day && year > 999 && year < 10000 ? date.toISOString().slice(0, 10) : null;
  };
  const now = Number(today.slice(0, 4));
  const finish = (day: number | undefined, month: number | undefined, year: number | undefined) => {
    if (!day || !month) return null;
    if (year !== undefined) return real(year > 99 ? year : 2000 + year > now + 20 ? 1900 + year : 2000 + year, month, day);
    // No year means the next one to come, unless only the past is allowed.
    const soon = real(now, month, day);
    const later = real(now + 1, month, day);
    if (soon && soon >= today) return max && soon > max ? real(now - 1, month, day) : soon;
    return later && !(max && later > max) ? later : soon;
  };

  const numbers = (words.match(/\d+/g) ?? []).map(Number);
  const months = Array.from({ length: 12 }, (_, at) => plain(new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(Date.UTC(2000, at, 1))));
  const named = (words.match(/\p{L}{3,}/gu) ?? []).sort((a, b) => b.length - a.length).map((word) => months.findIndex((month) => month.startsWith(word))).find((at) => at >= 0);
  if (named !== undefined) {
    const at = numbers.findIndex((number) => number > 0 && number < 32);
    return numbers.length > 2 ? null : finish(numbers[at], named + 1, numbers.find((_, index) => index !== at));
  }
  if (/\p{L}/u.test(words)) return null;
  if (/^\d{4}\D/.test(words)) return numbers.length === 3 ? finish(numbers[2], numbers[1], numbers[0]) : null;
  const order = new Intl.DateTimeFormat(locale).formatToParts(0).map((part) => part.type).filter((type) => type === "day" || type === "month" || type === "year");
  const bits = /^\d{8}$/.test(words) && order[2] === "year" ? [words.slice(0, 2), words.slice(2, 4), words.slice(4)].map(Number) : numbers;
  if (bits.length !== 2 && bits.length !== 3) return null;
  const used = bits.length === 2 ? order.filter((type) => type !== "year") : order;
  const part = (type: string) => bits[used.indexOf(type as "day")];
  return finish(part("day"), part("month"), bits.length === 3 ? part("year") : undefined);
}

/** A date to type or to pick. It understands 14/6, 14 June and tomorrow, and on a phone it goes straight to the calendar. */
export function DatePicker({ id, label, value, defaultValue = "", onValueChange, quick = [], description, error, required, name, placeholder, disabled, min, max, isFree, note, weekStart, locale = "en-GB" }: DatePickerProps) {
  const today = useToday();
  const [inner, setInner] = React.useState(defaultValue);
  const day = value ?? inner;
  const [draft, setDraft] = React.useState<string | null>(null);
  const [problem, setProblem] = React.useState("");
  const [open, setOpen] = React.useState<false | "beside" | "inside">(false);
  const [touch, setTouch] = React.useState(false);
  const box = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => setTouch(window.matchMedia?.("(pointer: coarse)").matches ?? false), []);

  const edge = (limit?: string) => (limit === "today" ? (today ?? undefined) : limit);
  const words = (date: string) => dayWords(date, locale);
  const why = (date: string) => {
    const [low, high] = [edge(min), edge(max)];
    if (low && date < low) return `Choose ${words(low)} or later.`;
    if (high && date > high) return `Choose ${words(high)} or earlier.`;
    return isFree?.(date) === false ? `${words(date)} is not available.` : "";
  };
  const set = (date: string) => {
    setDraft(null);
    setProblem("");
    if (date === day) return;
    setInner(date);
    onValueChange?.(date);
  };
  const read = () => {
    if (draft === null || !today) return;
    if (!draft.trim()) return set("");
    const date = readDay(draft, today, { locale, max: edge(max) });
    const wrong = date ? why(date) : `That does not look like a date. Try ${dayWords(today, locale, { day: "numeric", month: "long", year: "numeric" })}.`;
    if (date && !wrong) return set(date);
    setProblem(wrong);
  };
  const pick = (date: string) => {
    set(date);
    setOpen(false);
    input.current?.focus();
  };
  // What is being typed shows in the calendar as soon as it makes sense.
  const typed = draft && today ? readDay(draft, today, { locale, max: edge(max) }) : null;
  const shown = typed && !why(typed) ? typed : day;

  return (
    <Field id={id} label={label} description={description} error={problem || error} required={required}>
      {(aria) => (
        <div ref={box} className="nv-date">
          <style href="nv-date-picker" precedence="novara">{css}</style>
          <input
            {...aria}
            ref={input}
            className="nv-control"
            value={draft ?? (day && today ? words(day) : "")}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            autoComplete="off"
            // No keyboard on a phone. It would cover the calendar, which is quicker there anyway.
            inputMode={touch ? "none" : undefined}
            onChange={(event) => {
              setDraft(event.target.value);
              setProblem("");
            }}
            onClick={() => setOpen((now) => now || "beside")}
            onFocus={(event) => event.target.select()}
            onBlur={read}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setOpen("inside");
              } else if (event.key === "Enter" && draft !== null) {
                event.preventDefault();
                read();
                setOpen(false);
              }
            }}
          />
          {name ? <input type="hidden" name={name} value={day} disabled={disabled} /> : null}
          <button type="button" className="nv-date-open" disabled={disabled} aria-label={`Open the calendar for ${label}`} aria-expanded={!!open} onClick={() => setOpen(open ? false : "inside")}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 5.5h14a1.5 1.5 0 011.5 1.5v12a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 19V7A1.5 1.5 0 015 5.5zM3.5 10h17M8 3v4M16 3v4" /></svg>
          </button>
          {open ? (
            <PopPanel anchor={box} className="nv-date-pop" role="dialog" aria-label={label} onClose={(reason) => { setOpen(false); if (reason === "escape") input.current?.focus(); }}>
              {quick.length && today ? (
                <div className="nv-date-quick">
                  {quick.map((item) => {
                    const date = shiftDay(today, item.in);
                    return <button key={item.label} type="button" disabled={!!why(date)} onClick={() => pick(date)}>{item.label}</button>;
                  })}
                </div>
              ) : null}
              <Calendar key={`${open}${typed ?? ""}`} label={label} value={shown || null} onValueChange={pick} min={min} max={max} isFree={isFree} note={note} weekStart={weekStart} locale={locale} autoFocus={open === "inside"} />
            </PopPanel>
          ) : null}
        </div>
      )}
    </Field>
  );
}
