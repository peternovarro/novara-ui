"use client";

import * as React from "react";

export interface GridProduct {
  /** What it is called. */
  name: string;
  /** In whole pounds, euros or whatever currency says. 24.5 is £24.50. */
  price: number;
  /** The price before a reduction. */
  was?: number;
  href: string;
  /** The first is shown, and the others are a swipe or a hover away. */
  images: readonly { src: string; alt: string }[];
  /** A few words under the name. */
  text?: string;
  /** Something worth knowing at a glance, such as New or Last two. */
  tag?: string;
  /** Any CSS colours, shown as dots. */
  colours?: readonly { label: string; value: string }[];
  /** Fades it and says so. */
  soldOut?: boolean;
}

export interface ProductGridProps {
  headline?: string;
  /** What is for sale. */
  products: readonly GridProduct[];
  /** Any currency code, such as GBP or EUR. */
  currency?: string;
  locale?: string;
  /** Your router's link component. */
  linkAs?: React.ElementType;
}

const css = `
.nv-shop { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-shop-title { max-width: 18ch; margin: 0 0 2rem; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.5rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-shop-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2rem 0.875rem; margin: 0; padding: 0; list-style: none; }
.nv-shop-item { position: relative; min-width: 0; }
.nv-shop-photo { position: relative; }
.nv-shop-strip { display: flex; overflow-x: auto; aspect-ratio: 4 / 5; border-radius: var(--novara-radius-lg); background: var(--novara-color-surface); scroll-snap-type: x mandatory; scrollbar-width: none; overscroll-behavior-x: contain; }
.nv-shop-strip::-webkit-scrollbar { display: none; }
.nv-shop-strip img { flex: none; width: 100%; height: 100%; object-fit: cover; scroll-snap-align: start; scroll-snap-stop: always; }
.nv-shop-item[data-gone] .nv-shop-strip { opacity: 0.5; }
.nv-shop-dots { position: absolute; right: 0; bottom: 0.625rem; left: 0; display: flex; justify-content: center; gap: 0.3125rem; pointer-events: none; }
.nv-shop-dots i { width: 0.375rem; height: 0.375rem; border-radius: 50%; background: #fff; box-shadow: 0 0 4px rgb(0 0 0 / 0.6); opacity: 0.5; transition: opacity 220ms; }
.nv-shop-dots i[data-on] { opacity: 1; }
.nv-shop-tag { position: absolute; top: 0.625rem; left: 0.625rem; padding: 0.3125rem 0.5625rem; border-radius: 0.375rem; background: var(--novara-color-bg); color: var(--novara-color-text); font-size: var(--novara-text-sm); font-weight: 700; line-height: 1.2; pointer-events: none; }
.nv-shop-line { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 0.75rem; margin-top: 0.75rem; line-height: 1.35; }
.nv-shop-line h3 { margin: 0; font: 700 1rem/1.35 var(--novara-font-body); }
.nv-shop-line a { color: inherit; text-decoration: none; }
/* The whole card is the link, except the photo, which has to be free to swipe. */
.nv-shop-line a::after { content: ""; position: absolute; inset: 0; }
.nv-shop-strip, .nv-shop-dots { z-index: 1; }
.nv-shop-photo { z-index: 1; }
.nv-shop-item:hover h3 { text-decoration: underline; text-underline-offset: 0.25em; }
.nv-shop-item:has(a:focus-visible) { outline: 2px solid var(--novara-color-accent); outline-offset: 5px; border-radius: var(--novara-radius-sm); }
.nv-shop-line a:focus-visible { outline: none; }
.nv-shop-price { font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
.nv-shop-price s { margin-right: 0.375rem; color: var(--novara-color-textMuted); font-weight: 500; }
.nv-shop-text { margin: 0.125rem 0 0; color: var(--novara-color-textMuted); font-size: 0.9375rem; line-height: 1.45; }
.nv-shop-colours { display: flex; gap: 0.375rem; margin: 0.625rem 0 0; padding: 0; list-style: none; }
.nv-shop-colours li { width: 0.875rem; height: 0.875rem; border-radius: 50%; box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--novara-color-text) 30%, transparent); }
.nv-shop-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@container (min-width: 46rem) { .nv-shop-grid { grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr)); gap: 2.75rem 1.25rem; } }`;

function Item({ product, money, link: Link }: { product: GridProduct; money: (value: number) => string; link: React.ElementType }) {
  const strip = React.useRef<HTMLDivElement>(null);
  const press = React.useRef<HTMLAnchorElement>(null);
  const [at, setAt] = React.useState(0);
  const { name, price, was, href, images, text, tag, colours, soldOut } = product;
  const show = (index: number) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.current?.scrollTo({ left: index * strip.current.clientWidth, behavior: still ? "instant" : "smooth" });
  };
  return (
    <li className="nv-shop-item" data-gone={soldOut || undefined} onPointerEnter={(event) => event.pointerType === "mouse" && images.length > 1 && show(1)} onPointerLeave={(event) => event.pointerType === "mouse" && show(0)}>
      <div className="nv-shop-photo">
        {/* The link is the name. Pressing the photo passes the press on, so it can still be swiped. */}
        <div ref={strip} className="nv-shop-strip" style={{ cursor: "pointer" }} onClick={() => press.current?.click()} onScroll={(event) => setAt(Math.round(event.currentTarget.scrollLeft / (event.currentTarget.clientWidth || 1)))}>
          {images.map((image) => <img key={image.src} src={image.src} alt={image.alt} loading="lazy" draggable={false} />)}
        </div>
        {images.length > 1 ? <div className="nv-shop-dots" aria-hidden="true">{images.map((image, index) => <i key={image.src} data-on={index === at || undefined} />)}</div> : null}
        {soldOut || tag ? <span className="nv-shop-tag">{soldOut ? "Sold out" : tag}</span> : null}
      </div>
      <div className="nv-shop-line">
        <h3><Link ref={press} href={href}>{name}</Link></h3>
        <span className="nv-shop-price">{was ? <><span className="nv-shop-sr">Was </span><s>{money(was)}</s><span className="nv-shop-sr">, now </span></> : null}{money(price)}</span>
      </div>
      {text ? <p className="nv-shop-text">{text}</p> : null}
      {colours?.length ? <ul className="nv-shop-colours" aria-label="Colours">{colours.map((colour) => <li key={colour.label} style={{ background: colour.value }}><span className="nv-shop-sr">{colour.label}</span></li>)}</ul> : null}
    </li>
  );
}

/** Things to buy. Swipe a photo on a phone, or point at it, to see the next one. */
export function ProductGrid({ headline, products, currency = "GBP", locale = "en-GB", linkAs = "a" }: ProductGridProps) {
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: Number.isInteger(value) ? 0 : 2 }).format(value);
  return (
    <section className="nv-shop" aria-label={headline ?? "Products"}>
      <style href="nv-product-grid" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-shop-title">{headline}</h2> : null}
      <ul className="nv-shop-grid">{products.map((product) => <Item key={product.href + product.name} product={product} money={money} link={linkAs} />)}</ul>
    </section>
  );
}
