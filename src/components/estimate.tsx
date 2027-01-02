"use client";

import * as React from "react";
import { Odometer } from "./odometer";

export interface EstimateChoice {
  label: string;
  /** What it adds. 0 reads as Included. */
  price: number;
  /** A few words under the label. */
  note?: string;
}

export interface EstimateProps {
  headline?: string;
  intro?: string;
  /** Where the sum starts, such as a call-out fee. */
  base?: { label: string; price: number };
  /** Give a question choices to pick from, or an amount to slide. With many, any number of choices can be ticked. */
  questions: readonly { label: string; choices?: readonly EstimateChoice[]; many?: boolean; amount?: { unit: string; price: number; min: number; max: number; step?: number; start?: number } }[];
  /** Turns the answer into a range. 0.15 shows 15% either side. */
  spread?: number;
  /** Any currency code, such as GBP or EUR. */
  currency?: string;
  locale?: string;
  /** Where they go with the answer. A mailto address gets the whole sum written into the message. */
  cta?: { label: string; href: string };
  /** What the figure leaves out. */
  note?: string;
  /** Runs when the total changes, with every line of the sum. */
  onChange?: (total: number, lines: readonly { label: string; price: number }[]) => void;
}

const css = `
.nv-est { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-est-title { max-width: 20ch; margin: 0; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.5rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-est-intro { max-width: 52ch; margin: 0.75rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); line-height: 1.6; }
.nv-est-grid { display: grid; gap: 2.5rem; margin-top: 2.25rem; }
.nv-est-grid:first-child { margin-top: 0; }
.nv-est-asks { display: grid; align-content: start; gap: 2.25rem; }
.nv-est-ask { min-width: 0; margin: 0; padding: 0; border: 0; }
.nv-est-ask legend { margin-bottom: 0.875rem; padding: 0; font-size: 1.125rem; font-weight: 700; }
.nv-est-ask legend small { margin-left: 0.5rem; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 500; }
.nv-est-choices { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr)); gap: 0.625rem; }
.nv-est-choice { position: relative; display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; box-sizing: border-box; min-height: 3.5rem; padding: 0.625rem 1rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); cursor: pointer; transition: background-color 180ms, border-color 180ms; }
.nv-est-choice:hover { border-color: var(--novara-color-text); }
.nv-est-choice:has(:checked) { border-color: var(--novara-color-accent); background: color-mix(in oklab, var(--novara-color-accent) 16%, transparent); box-shadow: inset 0 0 0 1px var(--novara-color-accent); }
.nv-est-choice:has(:focus-visible) { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-est-choice input { position: absolute; top: 0; left: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
.nv-est-choice span { font-weight: 600; line-height: 1.3; }
.nv-est-choice small { display: block; margin-top: 0.125rem; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 500; }
.nv-est-choice b { flex: none; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 600; font-variant-numeric: tabular-nums; }
.nv-est-slide { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 1.25rem; }
.nv-est-slide span { min-width: 5.5rem; font-size: 1.25rem; font-weight: 700; font-variant-numeric: tabular-nums; text-align: right; }
.nv-est-slide input { appearance: none; -webkit-appearance: none; width: 100%; height: 2.75rem; margin: 0; background: linear-gradient(var(--novara-color-accent), var(--novara-color-accent)) left center / var(--fill) 4px no-repeat, linear-gradient(var(--novara-color-borderStrong), var(--novara-color-borderStrong)) center / 100% 4px no-repeat; cursor: pointer; }
.nv-est-slide input::-webkit-slider-thumb { appearance: none; -webkit-appearance: none; width: 1.625rem; height: 1.625rem; border: 3px solid var(--novara-color-bg); border-radius: 50%; background: var(--novara-color-accent); box-shadow: 0 0 0 1px var(--novara-color-accent); }
.nv-est-slide input::-moz-range-thumb { box-sizing: border-box; width: 1.625rem; height: 1.625rem; border: 3px solid var(--novara-color-bg); border-radius: 50%; background: var(--novara-color-accent); box-shadow: 0 0 0 1px var(--novara-color-accent); }
.nv-est-slide input:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; border-radius: var(--novara-radius-sm); }
.nv-est-bill { --bite: 0.5rem; align-self: start; padding: 1.5rem 1.375rem 1.75rem; background: var(--novara-color-text); color: var(--novara-color-bg); -webkit-mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / calc(var(--bite) * 2) 51% repeat-x, linear-gradient(#000 0 0) top / 100% calc(100% - var(--bite)) no-repeat; mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / calc(var(--bite) * 2) 51% repeat-x, linear-gradient(#000 0 0) top / 100% calc(100% - var(--bite)) no-repeat; }
.nv-est-bill h3 { margin: 0; font-size: var(--novara-text-sm); font-weight: 600; }
.nv-est-total { margin: 0.25rem 0 1.25rem; font: var(--novara-weight-title, 400) clamp(2rem, 9cqw, 2.75rem)/1.1 var(--novara-font-display); font-variant-numeric: lining-nums; white-space: nowrap; }
.nv-est-lines { margin: 0; padding: 0.375rem 0; border-block: 1px dashed color-mix(in oklab, currentColor 45%, transparent); list-style: none; }
.nv-est-lines li { display: flex; justify-content: space-between; gap: 1rem; padding: 0.375rem 0; font-size: 0.9375rem; font-weight: 500; line-height: 1.4; animation: nv-est-in 320ms var(--novara-ease); }
.nv-est-lines b { flex: none; font-variant-numeric: tabular-nums; }
.nv-est-note { margin: 1rem 0 0; font-size: var(--novara-text-sm); line-height: 1.5; opacity: 0.8; }
.nv-est-cta { display: flex; justify-content: center; align-items: center; min-height: 3.25rem; margin-top: 1.25rem; padding: 0 1rem; border-radius: var(--novara-radius-md); background: var(--novara-color-bg); color: var(--novara-color-text); font-weight: 700; text-align: center; text-decoration: none; }
.nv-est-cta:hover { background: var(--novara-color-surface); }
.nv-est-cta:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; box-shadow: 0 0 0 2px var(--novara-color-bg); }
.nv-est-peek { position: sticky; z-index: 2; bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px)); display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 0.75rem 1.125rem; border-radius: var(--novara-radius-md); background: var(--novara-color-text); color: var(--novara-color-bg); font-size: var(--novara-text-sm); font-weight: 600; box-shadow: 0 16px 30px -12px rgb(0 0 0 / 0.6); }
.nv-est-peek strong { font-size: 1.125rem; font-variant-numeric: tabular-nums; }
.nv-est-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@keyframes nv-est-in { from { opacity: 0; transform: translateY(-6px); } }
@container (min-width: 56rem) {
  .nv-est-grid { grid-template-columns: 1fr minmax(20rem, 24rem); gap: clamp(2.5rem, 6cqw, 5rem); }
  .nv-est-bill { position: sticky; top: 6rem; }
  .nv-est-peek { display: none; }
}
@media (prefers-reduced-motion: reduce) { .nv-est-lines li { animation: none; } .nv-est-choice { transition: none; } }`;

/** A rough price that adds itself up as they answer, with a receipt that shows how it got there. */
export function Estimate({ headline, intro, base, questions, spread = 0, currency = "GBP", locale = "en-GB", cta, note, onChange }: EstimateProps) {
  const id = React.useId();
  // What is chosen, by question: positions in the list of choices, or one amount.
  const [picked, setPicked] = React.useState<number[][]>(() => questions.map((ask) => (ask.amount ? [ask.amount.start ?? ask.amount.min] : ask.many ? [] : [0])));
  const format: Intl.NumberFormatOptions = { style: "currency", currency, maximumFractionDigits: 0 };
  const money = (value: number) => new Intl.NumberFormat(locale, format).format(value);

  const lines = [
    ...(base ? [base] : []),
    ...questions.flatMap(({ choices = [], amount }, index) => {
      const chosen = picked[index] ?? [];
      if (amount) return [{ label: `${chosen[0]} ${amount.unit}`, price: chosen[0]! * amount.price }];
      return choices.filter((_, at) => chosen.includes(at)).map(({ label, price }) => ({ label, price }));
    }),
  ];
  const total = lines.reduce((sum, line) => sum + line.price, 0);
  // Round a range to something a person would say out loud.
  const tidy = (value: number) => { const unit = value >= 1000 ? 50 : value >= 200 ? 10 : 5; return Math.round(value / unit) * unit; };
  const low = spread ? tidy(total * (1 - spread)) : total;
  const high = spread ? tidy(total * (1 + spread)) : total;
  const spoken = spread ? `${money(low)} to ${money(high)}` : money(total);

  const told = React.useRef(onChange);
  React.useEffect(() => void (told.current = onChange));
  const sum = JSON.stringify(lines);
  React.useEffect(() => told.current?.(total, JSON.parse(sum)), [sum, total]);

  const pick = (index: number, next: number[]) => setPicked((now) => now.map((entry, at) => (at === index ? next : entry)));
  const href = cta?.href.startsWith("mailto:")
    ? `${cta.href}${cta.href.includes("?") ? "&" : "?"}body=${encodeURIComponent([...lines.map((line) => `${line.label}: ${money(line.price)}`), "", `Rough price: ${spoken}`].join("\n"))}`
    : cta?.href;

  return (
    <section className="nv-est" aria-label={headline ?? "Work out a price"}>
      <style href="nv-estimate" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-est-title">{headline}</h2> : null}
      {intro ? <p className="nv-est-intro">{intro}</p> : null}
      <div className="nv-est-grid">
        <div className="nv-est-asks">
          {questions.map(({ label, choices, many, amount }, index) => (
            <fieldset key={label} className="nv-est-ask">
              <legend>{label}{many ? <small>Pick any</small> : null}</legend>
              {amount ? (
                <div className="nv-est-slide">
                  <input
                    type="range" aria-label={label} min={amount.min} max={amount.max} step={amount.step ?? 1} value={picked[index]![0]} aria-valuetext={`${picked[index]![0]} ${amount.unit}`}
                    style={{ "--fill": `${((picked[index]![0]! - amount.min) / (amount.max - amount.min || 1)) * 100}%` } as React.CSSProperties}
                    onChange={(event) => pick(index, [Number(event.target.value)])}
                  />
                  <span aria-hidden="true">{picked[index]![0]} {amount.unit}</span>
                </div>
              ) : (
                <div className="nv-est-choices">
                  {choices?.map((choice, at) => (
                    <label key={choice.label} className="nv-est-choice">
                      <input
                        type={many ? "checkbox" : "radio"} name={`${id}-${index}`} checked={picked[index]!.includes(at)}
                        onChange={() => pick(index, many ? (picked[index]!.includes(at) ? picked[index]!.filter((other) => other !== at) : [...picked[index]!, at]) : [at])}
                      />
                      <span>{choice.label}{choice.note ? <small>{choice.note}</small> : null}</span>
                      <b>{choice.price > 0 && many ? "+" : ""}{choice.price ? money(choice.price) : "Included"}</b>
                    </label>
                  ))}
                </div>
              )}
            </fieldset>
          ))}
          {/* On a phone the receipt is further down, so the figure rides along until they reach it. */}
          <p className="nv-est-peek" aria-hidden="true" style={{ margin: 0 }}>So far<strong>{spoken}</strong></p>
        </div>
        <div className="nv-est-bill">
          <h3>Rough price</h3>
          <div className="nv-est-total" aria-hidden="true"><Odometer value={low} format={format} locale={locale} duration={520} />{spread ? <> to <Odometer value={high} format={format} locale={locale} duration={520} /></> : null}</div>
          <p className="nv-est-sr" role="status">Rough price {spoken}</p>
          <ul className="nv-est-lines">{lines.map((line, at) => <li key={`${at}-${line.label.replace(/^[\d.]+/, "")}`}><span>{line.label}</span><b>{line.price ? money(line.price) : "Included"}</b></li>)}</ul>
          {note ? <p className="nv-est-note">{note}</p> : null}
          {cta ? <a className="nv-est-cta" href={href}>{cta.label}</a> : null}
        </div>
      </div>
    </section>
  );
}
