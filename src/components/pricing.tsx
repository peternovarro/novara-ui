"use client";

import * as React from "react";
import { Odometer } from "./odometer";
import { Switch } from "./switch";

export interface PricingPlan {
  name: string;
  description: string;
  /** Price per month when paying monthly. */
  monthly: number;
  /** Price per month when paying yearly. */
  yearly: number;
  features: readonly string[];
  cta: { label: string; href: string };
  featured?: boolean;
}

export interface PricingProps {
  plans: readonly PricingPlan[];
  currency?: string;
  locale?: string;
  yearlyLabel?: string;
}

const css = `
.nv-pricing { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-pricing-grid { display: grid; gap: 1rem; margin-top: 1.25rem; }
.nv-pricing-plan { display: flex; flex-direction: column; box-sizing: border-box; padding: 1.5rem; border: 1px solid var(--novara-color-border); border-radius: var(--novara-radius-lg); background: var(--novara-color-surface); }
.nv-pricing-plan[data-featured] { border-color: transparent; background: var(--novara-color-text); color: var(--novara-color-bg); }
.nv-pricing-name { margin: 0; font: var(--novara-weight-title, 400) 1.5rem/1.2 var(--novara-font-display); }
.nv-pricing-text { margin: 0.375rem 0 0; font-size: var(--novara-text-sm); line-height: 1.55; opacity: 0.78; }
.nv-pricing-price { display: flex; align-items: baseline; gap: 0.5rem; margin: 1.25rem 0; font-size: var(--novara-text-sm); }
.nv-pricing-amount { font: var(--novara-weight-display, 300) 2.75rem/1 var(--novara-font-display); }
.nv-pricing-features { display: grid; gap: 0.625rem; margin: 0 0 1.5rem; padding: 0; list-style: none; font-size: var(--novara-text-sm); line-height: 1.45; }
.nv-pricing-features li { display: flex; gap: 0.625rem; }
.nv-pricing-features svg { flex: none; margin-top: 0.2em; }
.nv-pricing-cta { display: grid; place-items: center; min-height: 2.75rem; margin-top: auto; border: 1px solid currentColor; border-radius: var(--novara-radius-md); color: inherit; font-weight: 700; text-decoration: none; transition: background-color 180ms, color 180ms; }
.nv-pricing-cta:hover { background: var(--novara-color-text); color: var(--novara-color-bg); }
[data-featured] .nv-pricing-cta { background: var(--novara-color-bg); color: var(--novara-color-text); }
[data-featured] .nv-pricing-cta:hover { background: var(--novara-color-surface); }
.nv-pricing-cta:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; }
@container (min-width: 44rem) { .nv-pricing-grid { grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); } }`;

export function Pricing({ plans, currency = "GBP", locale = "en-GB", yearlyLabel = "Pay yearly" }: PricingProps) {
  const [yearly, setYearly] = React.useState(false);
  return (
    <section className="nv-pricing" aria-label="Pricing">
      <style href="nv-pricing" precedence="novara">{css}</style>
      <Switch label={yearlyLabel} checked={yearly} onCheckedChange={setYearly} />
      <div className="nv-pricing-grid">
        {plans.map((plan) => (
          <article key={plan.name} className="nv-pricing-plan" data-featured={plan.featured || undefined}>
            <h3 className="nv-pricing-name">{plan.name}</h3>
            <p className="nv-pricing-text">{plan.description}</p>
            <p className="nv-pricing-price">
              <Odometer className="nv-pricing-amount" value={yearly ? plan.yearly : plan.monthly} locale={locale} format={{ style: "currency", currency, maximumFractionDigits: 0 }} />
              per month
            </p>
            <ul className="nv-pricing-features">
              {plan.features.map((feature) => (
                <li key={feature}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M1.5 7.5l3.5 3.5 7.5-8" /></svg>
                  {feature}
                </li>
              ))}
            </ul>
            <a className="nv-pricing-cta" href={plan.cta.href}>{plan.cta.label}</a>
          </article>
        ))}
      </div>
    </section>
  );
}
