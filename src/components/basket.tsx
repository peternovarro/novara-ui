"use client";

import * as React from "react";
import { Button } from "./button";
import { Odometer } from "./odometer";
import { Sheet } from "./sheet";
import { Stepper } from "./stepper";

export interface BasketLine {
  /** Two lines with the same id are counted together. */
  id: string;
  /** What it is called. */
  name: string;
  /** Size, colour and so on. */
  detail?: string;
  /** For one of them. */
  price: number;
  /** How many. */
  count: number;
  /** Address of a small picture. */
  image?: string;
}

export interface BasketProviderProps {
  children: React.ReactNode;
  /** Takes the basket to your checkout. Work the prices out again on your server: these come from the browser. */
  onCheckout: (lines: readonly BasketLine[]) => void | Promise<void>;
  /** Order value that ships free. Shows how far there is to go. */
  freeFrom?: number;
  /** Delivery costs and times. */
  note?: string;
  /** Any currency code, such as GBP or EUR. */
  currency?: string;
  locale?: string;
  /** Where the browser keeps it between visits. */
  storageKey?: string;
}

const css = `
.nv-basket-lines { margin: 0; padding: 0; list-style: none; }
.nv-basket-line { display: grid; grid-template-columns: 4.5rem 1fr auto; gap: 0.25rem 0.875rem; align-items: start; padding: 1rem 0; border-bottom: 1px solid var(--novara-color-border); animation: nv-basket-in 420ms var(--novara-ease); }
.nv-basket-line > img, .nv-basket-blank { grid-row: 1 / span 2; width: 4.5rem; height: 5.625rem; border-radius: var(--novara-radius-sm); background: var(--novara-color-border); object-fit: cover; }
.nv-basket-line strong { display: block; line-height: 1.3; }
.nv-basket-line small { display: block; margin-top: 0.125rem; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); line-height: 1.4; }
.nv-basket-line > b { font-variant-numeric: tabular-nums; line-height: 1.3; }
.nv-basket-keys { display: flex; justify-content: space-between; align-items: center; grid-column: 2 / -1; gap: 0.5rem; }
.nv-basket-keys .nv-stepper > span:first-child { display: none; }
.nv-basket-keys .nv-stepper button { width: 2.5rem; height: 2.5rem; }
.nv-basket-drop { min-height: 2.75rem; padding: 0; border: 0; background: none; color: var(--novara-color-textMuted); font: 600 var(--novara-text-sm)/1 var(--novara-font-body); text-decoration: underline; text-underline-offset: 0.3em; cursor: pointer; }
.nv-basket-drop:hover { color: var(--novara-color-text); }
.nv-basket-drop:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-basket-free { margin: 0 0 0.5rem; padding: 0.25rem 0 0.75rem; font-size: 0.9375rem; font-weight: 600; }
.nv-basket-free i { display: block; height: 4px; margin-top: 0.625rem; overflow: hidden; border-radius: 2px; background: var(--novara-color-border); }
.nv-basket-free i::after { content: ""; display: block; height: 100%; background: var(--novara-color-success); transform: scaleX(var(--p)); transform-origin: left; transition: transform 620ms var(--novara-ease); }
.nv-basket-foot { display: grid; flex: 1; gap: 0.75rem; }
.nv-basket-sum { display: flex; justify-content: space-between; align-items: baseline; font-weight: 700; }
.nv-basket-sum .nv-odometer { font-size: 1.375rem; }
.nv-basket-foot p { margin: 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); line-height: 1.5; }
.nv-basket-foot .nv-basket-wrong { color: var(--novara-color-danger); font-weight: 600; }
.nv-basket-foot button { width: 100%; }
.nv-basket-none { display: grid; place-items: center; align-content: center; min-height: 16rem; color: var(--novara-color-textMuted); text-align: center; }
.nv-basket-none p { margin: 0 0 1rem; }
.nv-basket-open { position: relative; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; }
.nv-basket-open:hover { background: color-mix(in oklab, currentColor 12%, transparent); }
.nv-basket-open:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.nv-basket-open b { position: absolute; top: 0.125rem; right: 0; display: grid; place-items: center; box-sizing: border-box; min-width: 1.25rem; height: 1.25rem; padding: 0 0.3125rem; border-radius: 1rem; background: var(--novara-color-accent); color: var(--novara-color-bg); font: 700 0.75rem/1 var(--novara-font-body); font-variant-numeric: tabular-nums; animation: nv-basket-pop 420ms var(--novara-ease); }
@keyframes nv-basket-in { from { opacity: 0; transform: translateY(-10px); } }
@keyframes nv-basket-pop { from { transform: scale(0); } 60% { transform: scale(1.25); } }
@media (prefers-reduced-motion: reduce) { .nv-basket-line, .nv-basket-open b { animation: none; } .nv-basket-free i::after { transition: none; } }`;

interface Basket {
  lines: readonly BasketLine[];
  /** How many things, not how many lines. */
  count: number;
  total: number;
  /** Adds it and opens the basket. */
  add: (line: Omit<BasketLine, "count" | "id"> & { id?: string; count?: number }) => void;
  change: (id: string, count: number) => void;
  show: (open: boolean) => void;
}
const BasketContext = React.createContext<Basket | null>(null);

/** Saved baskets can be old or tampered with, so anything that does not fit is dropped. */
function read(load: () => string | null): BasketLine[] {
  try {
    const saved: unknown = JSON.parse(load() ?? "[]");
    return Array.isArray(saved) ? saved.filter((line) => line && typeof line.id === "string" && typeof line.name === "string" && Number.isFinite(line.price) && line.price >= 0 && Number.isInteger(line.count) && line.count > 0) : [];
  } catch {
    return [];
  }
}

/** A basket that slides in from the side, or up from the bottom of a phone. It is still there when they come back. */
export function BasketProvider({ children, onCheckout, freeFrom, note, currency = "GBP", locale = "en-GB", storageKey = "novara-basket" }: BasketProviderProps) {
  const [lines, setLines] = React.useState<BasketLine[]>([]);
  const [open, setOpen] = React.useState(false);
  const [state, setState] = React.useState<"idle" | "going" | "failed">("idle");
  const loaded = React.useRef(false);

  React.useEffect(() => {
    // Anything added before this ran is kept as well.
    setLines((now) => [...read(() => localStorage.getItem(storageKey)).filter((line) => !now.some((other) => other.id === line.id)), ...now]);
    loaded.current = true;
    const other = (event: StorageEvent) => event.key === storageKey && setLines(read(() => event.newValue));
    window.addEventListener("storage", other);
    return () => window.removeEventListener("storage", other);
  }, [storageKey]);
  React.useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(lines));
    } catch {
      // Private browsing can refuse. The basket still works until the page is closed.
    }
  }, [lines, storageKey]);

  const basket = React.useMemo<Basket>(() => ({
    lines,
    count: lines.reduce((sum, line) => sum + line.count, 0),
    total: lines.reduce((sum, line) => sum + line.count * line.price, 0),
    add: ({ id = "", count = 1, ...line }) => {
      const key = id || [line.name, line.detail].filter(Boolean).join(", ");
      setLines((now) => (now.some((other) => other.id === key) ? now.map((other) => (other.id === key ? { ...other, ...line, count: other.count + count } : other)) : [...now, { ...line, id: key, count }]));
      setState("idle");
      setOpen(true);
    },
    change: (id, count) => setLines((now) => (count > 0 ? now.map((line) => (line.id === id ? { ...line, count } : line)) : now.filter((line) => line.id !== id))),
    show: setOpen,
  }), [lines]);

  const style = (value: number): Intl.NumberFormatOptions => ({ style: "currency", currency, minimumFractionDigits: Number.isInteger(value) ? 0 : 2 });
  const money = (value: number) => new Intl.NumberFormat(locale, style(value)).format(value);
  const checkout = async () => {
    setState("going");
    try {
      await onCheckout(lines);
      setState("idle");
    } catch {
      setState("failed");
    }
  };
  const left = freeFrom ? Math.max(0, freeFrom - basket.total) : 0;

  return (
    <BasketContext.Provider value={basket}>
      <style href="nv-basket" precedence="novara">{css}</style>
      {children}
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Your basket"
        footer={lines.length ? (
          <div className="nv-basket-foot">
            <div className="nv-basket-sum"><span>Total</span><Odometer value={basket.total} format={style(basket.total)} locale={locale} duration={520} /></div>
            {state === "failed" ? <p className="nv-basket-wrong" role="alert">We could not reach the checkout. Your basket is safe. Try again in a minute.</p> : note ? <p>{note}</p> : null}
            <Button size="lg" loading={state === "going"} onClick={() => void checkout()}>Go to checkout</Button>
          </div>
        ) : undefined}
      >
        {lines.length ? (
          <>
            {freeFrom ? <p className="nv-basket-free" role="status">{left ? `${money(left)} more for free delivery` : "Delivery is free on this order"}<i aria-hidden="true" style={{ "--p": Math.min(1, basket.total / freeFrom) } as React.CSSProperties} /></p> : null}
            <ul className="nv-basket-lines">
              {lines.map((line) => (
                <li key={line.id} className="nv-basket-line">
                  {line.image ? <img src={line.image} alt="" /> : <span className="nv-basket-blank" />}
                  <div><strong>{line.name}</strong>{line.detail ? <small>{line.detail}</small> : null}</div>
                  <b>{money(line.price * line.count)}</b>
                  <div className="nv-basket-keys">
                    <Stepper label={`How many: ${line.name}`} value={line.count} min={1} onValueChange={(count) => basket.change(line.id, count)} />
                    <button type="button" className="nv-basket-drop" aria-label={`Remove ${line.name}`} onClick={() => basket.change(line.id, 0)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : <div className="nv-basket-none"><div><p>Nothing in here yet.</p><Button variant="secondary" onClick={() => setOpen(false)}>Keep looking</Button></div></div>}
      </Sheet>
    </BasketContext.Provider>
  );
}

/** Use it anywhere inside the provider to add things or read the total. */
export function useBasket() {
  const basket = React.useContext(BasketContext);
  if (!basket) throw new Error("useBasket needs a <BasketProvider> above it.");
  return basket;
}

/** A bag for the header, with the number of things in it. */
export function BasketButton({ className = "" }: { className?: string }) {
  const { count, show } = useBasket();
  return (
    <button type="button" className={`nv-basket-open ${className}`} aria-label={`Basket, ${count} ${count === 1 ? "item" : "items"}`} aria-haspopup="dialog" onClick={() => show(true)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l1 13H4L5 8zM8.5 10V7a3.5 3.5 0 017 0v3" /></svg>
      {count ? <b key={count} aria-hidden="true">{count}</b> : null}
    </button>
  );
}
