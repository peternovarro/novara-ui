"use client";

import * as React from "react";

export interface WaitStepsProps {
  /** What is being done, in order. Write each one as it happens: "Checking the tides". */
  steps: readonly { label: string; note?: string }[];
  /** How many are finished. The next one is the one being done. */
  at: number;
  /** What went wrong with the one being done. Stops everything there. */
  failed?: string;
  /** Adds a button beside what went wrong. */
  onRetry?: () => void;
  /** Said when they are all finished. */
  done?: string;
  className?: string;
}

const css = `
.nv-wait { width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-wait ol { margin: 0; padding: 0; list-style: none; }
.nv-wait li { position: relative; display: grid; grid-template-columns: 1.75rem 1fr; gap: 0 0.875rem; padding-bottom: 1.25rem; color: var(--novara-color-textMuted); transition: color 320ms; }
.nv-wait li:last-child { padding-bottom: 0; }
.nv-wait li[data-state="now"], .nv-wait li[data-state="done"], .nv-wait li[data-state="failed"] { color: var(--novara-color-text); }
/* The line between two marks, which fills as the one above it is finished. */
.nv-wait li:not(:last-child)::before, .nv-wait li:not(:last-child)::after { content: ""; position: absolute; top: 1.875rem; bottom: 0.125rem; left: calc(0.875rem - 1px); width: 2px; border-radius: 1px; background: var(--novara-color-border); }
.nv-wait li:not(:last-child)::after { background: var(--novara-color-accent); transform: scaleY(0); transform-origin: 50% 0; transition: transform 520ms var(--novara-ease); }
.nv-wait li[data-state="done"]:not(:last-child)::after { transform: none; }
.nv-wait svg { display: block; width: 1.75rem; height: 1.75rem; overflow: visible; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.nv-wait-ring { stroke: var(--novara-color-borderStrong); }
.nv-wait-disc { fill: var(--novara-color-accent); transform: scale(0); transform-origin: 14px 14px; transition: transform 420ms var(--novara-ease); }
.nv-wait-tick { stroke: var(--novara-color-bg); stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 320ms 160ms ease-out; }
.nv-wait [data-state="done"] .nv-wait-disc, .nv-wait [data-state="failed"] .nv-wait-disc { transform: none; }
.nv-wait [data-state="done"] .nv-wait-tick { stroke-dashoffset: 0; }
.nv-wait [data-state="failed"] .nv-wait-disc { fill: var(--novara-color-danger); }
.nv-wait-cross { stroke: var(--novara-color-bg); opacity: 0; }
.nv-wait [data-state="failed"] .nv-wait-cross { opacity: 1; }
.nv-wait-turn { stroke: var(--novara-color-accent); stroke-dasharray: 22 60; opacity: 0; transform-origin: 14px 14px; }
.nv-wait [data-state="now"] .nv-wait-turn { opacity: 1; animation: nv-wait-turn 1.1s linear infinite; }
.nv-wait b { display: block; padding-top: 0.125rem; font-size: 1.0625rem; font-weight: 600; line-height: 1.45; }
.nv-wait li[data-state="next"] b { font-weight: 500; }
.nv-wait-note { display: block; color: var(--novara-color-textMuted); font-size: 0.9375rem; line-height: 1.5; }
.nv-wait-wrong { display: flex; flex-wrap: wrap; align-items: center; gap: 0 1rem; color: var(--novara-color-danger); font-weight: 600; line-height: 1.5; }
.nv-wait-wrong button { min-height: 2.75rem; padding: 0; border: 0; background: none; color: var(--novara-color-text); font: 700 1rem/1 var(--novara-font-body); text-decoration: underline; text-underline-offset: 0.3em; cursor: pointer; }
.nv-wait-wrong button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-wait-done { min-height: 1.5em; margin: 1.25rem 0 0; font-size: 1.0625rem; font-weight: 700; line-height: 1.5; }
.nv-wait-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@keyframes nv-wait-turn { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .nv-wait *, .nv-wait li::after { transition: none !important; } .nv-wait [data-state="now"] .nv-wait-turn { animation-duration: 4s; } }`;

/** For waits with parts to them. Says what is being done now, what is finished and what is still to come. */
export function WaitSteps({ steps, at, failed, onRetry, done, className = "" }: WaitStepsProps) {
  const now = steps[at];
  return (
    <div className={`nv-wait ${className}`}>
      <style href="nv-wait-steps" precedence="novara">{css}</style>
      <ol>
        {steps.map((step, index) => {
          const state = index < at ? "done" : index > at ? "next" : failed ? "failed" : "now";
          return (
            <li key={step.label} data-state={state} aria-current={index === at ? "step" : undefined}>
              <svg viewBox="0 0 28 28" aria-hidden="true">
                <circle className="nv-wait-ring" cx="14" cy="14" r="13" />
                <circle className="nv-wait-turn" cx="14" cy="14" r="13" />
                <circle className="nv-wait-disc" cx="14" cy="14" r="14" />
                <path className="nv-wait-tick" pathLength={1} d="M8.5 14.5l3.8 3.8 7.4-8" />
                <path className="nv-wait-cross" d="M10 10l8 8M18 10l-8 8" />
              </svg>
              <div>
                <b>{step.label}</b>
                {step.note && state !== "failed" ? <span className="nv-wait-note">{step.note}</span> : null}
                {state === "failed" ? <span className="nv-wait-wrong">{failed}{onRetry ? <button type="button" onClick={onRetry}>Try again</button> : null}</span> : null}
              </div>
            </li>
          );
        })}
      </ol>
      {done ? <p className="nv-wait-done" aria-hidden="true">{now ? "" : done}</p> : null}
      <span className="nv-wait-say" role="status">{failed ? `${now?.label ?? ""}: ${failed}` : now ? `${now.label}, step ${at + 1} of ${steps.length}` : done ?? "Finished"}</span>
    </div>
  );
}
