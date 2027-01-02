"use client";

import * as React from "react";

export interface ShopLookProps {
  headline?: string;
  text?: string;
  /** Shown whole, so pick one that is roughly square or upright for phones. */
  image: { src: string; alt: string };
  /** What is for sale in the picture. at is how far across and down, each from 0 to 1. */
  products: readonly { name: string; price: number; href: string; at: readonly [x: number, y: number]; text?: string; soldOut?: boolean }[];
  /** Any currency code, such as GBP or EUR. */
  currency?: string;
  /** Adds up everything in the picture at the bottom. */
  total?: boolean;
  /** Your router's link component. */
  linkAs?: React.ElementType;
  locale?: string;
}

const css = `
.nv-look { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-look-grid { display: grid; gap: 1.75rem; }
.nv-look-photo { position: relative; align-self: start; }
/* Never cropped, so a pin is on the same thing at every width. */
.nv-look-photo > img { display: block; width: 100%; height: auto; border-radius: calc(var(--novara-radius-lg) + 6px); }
.nv-look-pin { position: absolute; top: calc(var(--y) * 100%); left: calc(var(--x) * 100%); width: 2.75rem; height: 2.75rem; margin: -1.375rem; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; }
.nv-look-pin::before { content: ""; position: absolute; inset: 0.75rem; border: 3px solid #fff; border-radius: 50%; background: #10151c; box-shadow: 0 1px 8px rgb(0 0 0 / 0.5); transition: inset 320ms var(--novara-ease), background-color 200ms; }
.nv-look-pin::after { content: ""; position: absolute; inset: 0.625rem; border-radius: 50%; box-shadow: 0 0 0 2px #fff; animation: nv-look-ping 2.8s calc(var(--n) * 420ms) infinite; }
.nv-look-pin[aria-pressed="true"]::before { inset: 0.5625rem; background: var(--novara-color-accent); }
.nv-look-pin[aria-pressed="true"]::after { animation: none; opacity: 0; }
.nv-look-pin:focus-visible { outline: 3px solid #fff; outline-offset: -4px; }
/* As far along itself as the pin is along the picture, so it never leaves the picture. Above or below, so it does not cover the pins on either side. */
.nv-look-tag { position: absolute; z-index: 1; bottom: calc((1 - var(--y)) * 100%); left: calc(var(--x) * 100%); display: grid; gap: 0.125rem; width: max-content; max-width: min(15rem, 70cqw); margin: 0 0 1.375rem; translate: calc(var(--x) * -100%); padding: 0.6875rem 1rem; border-radius: calc(var(--novara-radius-md) + 2px); background: #fff; color: #10151c; font-size: 0.9375rem; font-weight: 700; line-height: 1.3; text-decoration: none; box-shadow: 0 12px 30px -10px rgb(0 0 0 / 0.55); animation: nv-look-tag 300ms var(--novara-ease); transform-origin: calc(var(--x) * 100%) 100%; }
.nv-look-tag[data-under] { top: calc(var(--y) * 100%); bottom: auto; margin: 1.375rem 0 0; transform-origin: calc(var(--x) * 100%) 0; }
.nv-look-tag small { font-size: var(--novara-text-sm); font-weight: 600; }
.nv-look-tag:focus-visible { outline: 3px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-look-side h2 { margin: 0; font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-look-side > p { max-width: 40ch; margin: 1rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-look-list { margin: 1.5rem 0 0; padding: 0; list-style: none; }
.nv-look-list li { border-top: 1px solid var(--novara-color-border); }
.nv-look-list a { display: grid; grid-template-columns: 1fr auto; gap: 0.125rem 1rem; align-items: baseline; padding: 1rem 0; color: inherit; text-decoration: none; transition: padding 420ms var(--novara-ease); }
.nv-look-list a[data-on] { padding-left: 0.875rem; }
.nv-look-list a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-look-list strong { font: var(--novara-weight-title, 400) 1.375rem/1.25 var(--novara-font-display); text-decoration: underline transparent 1px; text-underline-offset: 0.2em; transition: text-decoration-color 200ms; }
.nv-look-list a[data-on] strong { text-decoration-color: currentColor; }
.nv-look-list b { font-variant-numeric: tabular-nums; }
.nv-look-list small { grid-column: 1; color: var(--novara-color-textMuted); font-size: 0.9375rem; font-weight: 500; line-height: 1.5; }
.nv-look-total { display: flex; justify-content: space-between; gap: 1rem; margin: 0 !important; padding: 1rem 0 0; border-top: 2px solid var(--novara-color-text); color: inherit !important; font-weight: 700 !important; }
@container (min-width: 54rem) { .nv-look-grid { grid-template-columns: 7fr 5fr; gap: clamp(2.5rem, 6cqw, 6rem); align-items: center; } }
@keyframes nv-look-ping { 0% { opacity: 0.9; transform: scale(0.8); } 60%, 100% { opacity: 0; transform: scale(1.9); } }
@keyframes nv-look-tag { from { opacity: 0; transform: scale(0.8); } }
@media (prefers-reduced-motion: reduce) { .nv-look * { transition: none !important; } .nv-look-pin::after, .nv-look-tag { animation: none; } }`;

/** One picture with everything in it for sale. Press a pin to see what it is, or point at the list to see where. */
export function ShopLook({ headline, text, image, products, currency = "GBP", total = false, linkAs: Link = "a", locale = "en-GB" }: ShopLookProps) {
  const [on, setOn] = React.useState<number | null>(null);
  const money = (amount: number) => new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: Number.isInteger(amount) ? 0 : 2 }).format(amount);
  const spot = (index: number) => ({ "--x": products[index]!.at[0], "--y": products[index]!.at[1], "--n": index }) as React.CSSProperties;
  const open = on === null ? null : products[on]!;
  return (
    <section className="nv-look" aria-label={headline ?? "In this picture"}>
      <style href="nv-shop-look" precedence="novara">{css}</style>
      <div className="nv-look-grid">
        <div className="nv-look-photo" onKeyDown={(event) => event.key === "Escape" && setOn(null)}>
          <img {...image} onClick={() => setOn(null)} />
          {products.map((product, index) => (
            <React.Fragment key={product.name}>
              <button type="button" className="nv-look-pin" aria-label={product.name} aria-pressed={index === on} style={spot(index)} onClick={() => setOn(index === on ? null : index)} />
              {open && index === on ? <Link className="nv-look-tag" href={open.href} data-under={open.at[1] < 0.42 || undefined} style={spot(index)}>{open.name}<small>{open.soldOut ? "Sold out" : money(open.price)}</small></Link> : null}
            </React.Fragment>
          ))}
        </div>
        <div className="nv-look-side">
          {headline ? <h2>{headline}</h2> : null}
          {text ? <p>{text}</p> : null}
          <ul className="nv-look-list">
            {products.map((product, index) => (
              <li key={product.name}>
                <Link href={product.href} data-on={index === on || undefined} onPointerEnter={(event: React.PointerEvent) => event.pointerType === "mouse" && setOn(index)} onFocus={() => setOn(index)}>
                  <strong>{product.name}</strong><b>{product.soldOut ? "Sold out" : money(product.price)}</b>{product.text ? <small>{product.text}</small> : null}
                </Link>
              </li>
            ))}
          </ul>
          {total ? <p className="nv-look-total"><span>All of it</span><span>{money(products.reduce((sum, product) => sum + (product.soldOut ? 0 : product.price), 0))}</span></p> : null}
        </div>
      </div>
    </section>
  );
}
