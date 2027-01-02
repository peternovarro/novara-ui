"use client";

import * as React from "react";
import { Button } from "./button";
import { Odometer } from "./odometer";

export interface ProductChoice {
  label: string;
  /** Any CSS colour. Shows a swatch in place of the word. */
  colour?: string;
  /** Added to the price. */
  extra?: number;
  /** Crossed out, and cannot be picked. */
  soldOut?: boolean;
  /** Which picture to bring forward, counting from 0. */
  image?: number;
}

export interface ProductProps {
  /** What it is called. */
  name: string;
  /** In whole pounds, euros or whatever currency says. 24.5 is £24.50. */
  price: number;
  /** The price before a reduction. */
  was?: number;
  text?: string;
  images: readonly { src: string; alt: string }[];
  /** Sizes, colours and so on. */
  options?: readonly { label: string; choices: readonly ProductChoice[] }[];
  /** Folded away until asked for, such as care, sizes and returns. */
  details?: readonly { title: string; text: string }[];
  /** Delivery, or anything else that settles a doubt. */
  note?: string;
  /** Puts it in the basket. Throw to show that it failed. */
  onAdd?: (item: { name: string; choices: Record<string, string>; price: number; image: string }) => void | Promise<void>;
  /** A link to pay on, such as a Stripe payment link, when there is no basket. */
  buy?: { label: string; href: string };
  /** Any currency code, such as GBP or EUR. */
  currency?: string;
  locale?: string;
  as?: "h1" | "h2";
}

const css = `
.nv-product { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-product-grid { display: grid; gap: 1.75rem; }
.nv-product-strip { display: flex; overflow-x: auto; aspect-ratio: 1; max-height: 80svh; width: 100%; margin: 0; padding: 0; border-radius: var(--novara-radius-lg); background: var(--novara-color-surface); list-style: none; scroll-snap-type: x mandatory; scrollbar-width: none; overscroll-behavior-x: contain; }
.nv-product-strip::-webkit-scrollbar { display: none; }
.nv-product-strip:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-product-strip li { flex: none; width: 100%; height: 100%; scroll-snap-align: start; scroll-snap-stop: always; }
.nv-product-strip img { display: block; width: 100%; height: 100%; object-fit: cover; }
.nv-product-thumbs { display: flex; gap: 0.5rem; margin-top: 0.625rem; overflow-x: auto; scrollbar-width: none; padding: 3px; }
.nv-product-thumbs button { flex: none; width: 4rem; height: 4rem; padding: 0; overflow: hidden; border: 0; border-radius: var(--novara-radius-sm); background: none; opacity: 0.55; cursor: pointer; transition: opacity 220ms, box-shadow 220ms; }
.nv-product-thumbs button:hover, .nv-product-thumbs button[aria-current] { opacity: 1; }
.nv-product-thumbs button[aria-current] { box-shadow: 0 0 0 2px var(--novara-color-text); }
.nv-product-thumbs img { display: block; width: 100%; height: 100%; object-fit: cover; }
.nv-product-name { margin: 0; font: var(--novara-weight-display, 300) clamp(2rem, 6cqw, 3.25rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-product-price { display: flex; align-items: baseline; gap: 0.625rem; margin: 0.75rem 0 0; font-size: 1.375rem; font-weight: 700; }
.nv-product-price s { color: var(--novara-color-textMuted); font-size: 1.0625rem; font-weight: 500; }
.nv-product-text { max-width: 52ch; margin: 1rem 0 0; color: var(--novara-color-textMuted); font-size: 1.0625rem; line-height: 1.65; }
.nv-product fieldset { min-width: 0; margin: 1.5rem 0 0; padding: 0; border: 0; }
.nv-product legend { margin-bottom: 0.625rem; padding: 0; font-weight: 700; }
.nv-product legend span { margin-left: 0.375rem; color: var(--novara-color-textMuted); font-weight: 500; }
.nv-product-choices { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.nv-product-choices label { position: relative; display: grid; place-items: center; box-sizing: border-box; min-width: 3rem; min-height: 3rem; padding: 0 0.875rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); font-weight: 600; cursor: pointer; transition: background-color 180ms, color 180ms, border-color 180ms; }
.nv-product-choices label:hover { border-color: var(--novara-color-text); }
.nv-product-choices label:has(:checked) { border-color: transparent; background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-product-choices label:has(:focus-visible) { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-product-choices label:has(:disabled) { color: var(--novara-color-textMuted); background: linear-gradient(to top right, transparent calc(50% - 1px), var(--novara-color-borderStrong) 50%, transparent calc(50% + 1px)); cursor: not-allowed; }
.nv-product-choices label[data-colour], .nv-product-choices label[data-colour]:has(:checked) { min-width: 2.75rem; min-height: 2.75rem; padding: 0; border: 3px solid var(--novara-color-bg); border-radius: 50%; background: var(--swatch); box-shadow: 0 0 0 1px var(--novara-color-borderStrong); }
.nv-product-choices label[data-colour]:has(:checked) { box-shadow: 0 0 0 2px var(--novara-color-text); }
.nv-product-choices input { position: absolute; top: 0; left: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
.nv-product-buy { display: grid; gap: 0.75rem; margin-top: 1.75rem; }
.nv-product-buy > :is(button, a) { width: 100%; }
.nv-product-link { display: flex; justify-content: center; align-items: center; box-sizing: border-box; min-height: 3.25rem; padding: 0 1.5rem; border-radius: var(--novara-radius-md); background: var(--novara-color-accent); color: var(--novara-color-bg); font-size: var(--novara-text-lg); font-weight: 600; text-decoration: none; }
.nv-product-link:hover { background: color-mix(in oklab, var(--novara-color-accent) 82%, var(--novara-color-text)); }
.nv-product :is(a, button, summary):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
.nv-product-note, .nv-product-said { margin: 0; color: var(--novara-color-textMuted); font-size: 0.9375rem; line-height: 1.5; }
.nv-product-said { min-height: 1.5em; color: var(--novara-color-text); font-weight: 600; }
.nv-product-said:empty { display: none; }
.nv-product details { border-top: 1px solid var(--novara-color-border); }
.nv-product-more { margin-top: 1.75rem; border-bottom: 1px solid var(--novara-color-border); }
.nv-product summary { display: flex; justify-content: space-between; align-items: center; min-height: 3.5rem; font-weight: 700; list-style: none; cursor: pointer; }
.nv-product summary::-webkit-details-marker { display: none; }
.nv-product summary::after { content: ""; width: 0.875rem; height: 0.875rem; background: linear-gradient(currentColor, currentColor) center / 100% 1.75px no-repeat, linear-gradient(currentColor, currentColor) center / 1.75px 100% no-repeat; transition: transform 320ms var(--novara-ease); }
.nv-product details[open] summary::after { transform: rotate(135deg); }
.nv-product details p { max-width: 56ch; margin: 0; padding: 0 0 1.25rem; color: var(--novara-color-textMuted); line-height: 1.6; }
.nv-product-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@container (min-width: 52rem) {
  .nv-product-grid { grid-template-columns: minmax(0, 1.15fr) minmax(20rem, 1fr); gap: clamp(2.5rem, 6cqw, 5rem); }
  .nv-product-words { align-self: start; position: sticky; top: 6rem; }
  .nv-product-strip { aspect-ratio: 4 / 5; }
}
@media (prefers-reduced-motion: reduce) { .nv-product * { transition: none !important; } }`;

/** One thing to buy: pictures to swipe, options that change the price, and the small print folded away. */
export function Product({ name, price, was, text, images, options = [], details = [], note, onAdd, buy, currency = "GBP", locale = "en-GB", as: Heading = "h1" }: ProductProps) {
  const id = React.useId();
  const strip = React.useRef<HTMLUListElement>(null);
  const [at, setAt] = React.useState(0);
  const [picked, setPicked] = React.useState<number[]>(() => options.map(({ choices }) => Math.max(0, choices.findIndex((choice) => !choice.soldOut))));
  const [state, setState] = React.useState<"idle" | "adding" | "added" | "failed">("idle");
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const extra = options.reduce((sum, { choices }, index) => sum + (choices[picked[index]!]?.extra ?? 0), 0);
  const gone = options.some(({ choices }, index) => choices[picked[index]!]?.soldOut);
  const total = price + extra;
  const format = (value: number): Intl.NumberFormatOptions => ({ style: "currency", currency, minimumFractionDigits: Number.isInteger(value) ? 0 : 2 });
  const show = (index: number) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.current?.scrollTo({ left: index * strip.current.clientWidth, behavior: still ? "instant" : "smooth" });
  };
  const add = async () => {
    window.clearTimeout(timer.current);
    setState("adding");
    try {
      await onAdd!({ name, price: total, image: images[0]?.src ?? "", choices: Object.fromEntries(options.map(({ label, choices }, index) => [label, choices[picked[index]!]!.label])) });
      setState("added");
      timer.current = window.setTimeout(() => setState("idle"), 2600);
    } catch {
      setState("failed");
    }
  };

  return (
    <section className="nv-product" aria-label={name}>
      <style href="nv-product" precedence="novara">{css}</style>
      <div className="nv-product-grid">
        <div>
          <ul ref={strip} className="nv-product-strip" tabIndex={images.length > 1 ? 0 : undefined} aria-label={`Pictures of ${name}`} onScroll={(event) => setAt(Math.round(event.currentTarget.scrollLeft / (event.currentTarget.clientWidth || 1)))}>
            {images.map((image, index) => <li key={image.src}><img src={image.src} alt={image.alt} loading={index ? "lazy" : undefined} draggable={false} /></li>)}
          </ul>
          {images.length > 1 ? <div className="nv-product-thumbs">{images.map((image, index) => <button key={image.src} type="button" aria-label={`Picture ${index + 1} of ${images.length}`} aria-current={index === at || undefined} onClick={() => show(index)}><img src={image.src} alt="" /></button>)}</div> : null}
        </div>
        <div className="nv-product-words">
          <Heading className="nv-product-name">{name}</Heading>
          <p className="nv-product-price"><Odometer value={total} format={format(total)} locale={locale} duration={520} />{was ? <><span className="nv-product-sr">was</span><s>{new Intl.NumberFormat(locale, format(was + extra)).format(was + extra)}</s></> : null}</p>
          {text ? <p className="nv-product-text">{text}</p> : null}
          {options.map(({ label, choices }, index) => (
            <fieldset key={label}>
              <legend>{label}<span>{choices[picked[index]!]?.label}</span></legend>
              <div className="nv-product-choices">
                {choices.map((choice, position) => (
                  <label key={choice.label} data-colour={choice.colour ? true : undefined} style={choice.colour ? ({ "--swatch": choice.colour } as React.CSSProperties) : undefined} title={choice.colour ? choice.label : undefined}>
                    <input
                      type="radio" name={`${id}-${index}`} aria-label={choice.soldOut ? `${choice.label}, sold out` : choice.label} checked={picked[index] === position} disabled={choice.soldOut}
                      onChange={() => { setPicked((now) => now.map((entry, other) => (other === index ? position : entry))); setState("idle"); if (choice.image !== undefined) show(choice.image); }}
                    />
                    {choice.colour ? null : choice.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <div className="nv-product-buy">
            {onAdd ? <Button size="lg" loading={state === "adding"} disabled={gone} onClick={() => void add()}>{gone ? "Sold out" : "Add to basket"}</Button> : buy && !gone ? <a className="nv-product-link" href={buy.href}>{buy.label}</a> : null}
            <p className="nv-product-said" role="status">{state === "added" ? "It is in your basket." : state === "failed" ? "That did not work. Try again in a minute." : ""}</p>
            {note ? <p className="nv-product-note">{note}</p> : null}
          </div>
          {details.length ? <div className="nv-product-more">{details.map((entry) => <details key={entry.title}><summary>{entry.title}</summary><p>{entry.text}</p></details>)}</div> : null}
        </div>
      </div>
    </section>
  );
}
