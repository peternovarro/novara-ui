"use client";

import * as React from "react";

export interface OtpInputProps {
  id: string;
  label: string;
  length?: number;
  value?: string;
  onValueChange?: (value: string) => void;
  /** Runs once every box is filled. */
  onComplete?: (value: string) => void;
  error?: string;
  className?: string;
}

const css = `
.nv-otp { width: fit-content; max-width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-otp label { display: block; margin-bottom: 0.5rem; font-size: var(--novara-text-sm); font-weight: 600; }
.nv-otp-row { position: relative; display: flex; gap: 0.5rem; }
.nv-otp-row input { position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; background: none; color: transparent; caret-color: transparent; font-size: 1rem; letter-spacing: 2em; opacity: 0.01; cursor: text; }
.nv-otp-box { display: grid; place-items: center; box-sizing: border-box; width: 3rem; height: 3.5rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: var(--novara-color-surface); font: var(--novara-weight-title, 400) 1.625rem/1 var(--novara-font-display); transition: border-color 180ms, box-shadow 180ms; }
.nv-otp-box span { animation: nv-otp-in 320ms var(--novara-ease); }
.nv-otp-row input:focus ~ .nv-otp-box[data-next] { border-color: var(--novara-color-accent); box-shadow: 0 0 0 3px color-mix(in oklab, var(--novara-color-accent) 35%, transparent); }
.nv-otp-row input:focus ~ .nv-otp-box[data-next]:empty::after { content: ""; width: 1.5px; height: 1.5rem; background: currentColor; animation: nv-otp-caret 1.05s steps(1) infinite; }
.nv-otp[data-bad] .nv-otp-box { border-color: var(--novara-color-danger); }
.nv-otp[data-bad] .nv-otp-row { animation: nv-otp-no 420ms; }
.nv-otp-error { margin: 0.5rem 0 0; color: var(--novara-color-danger); font-size: var(--novara-text-sm); font-weight: 600; }
@keyframes nv-otp-in { from { opacity: 0; transform: translateY(40%) scale(0.7); } }
@keyframes nv-otp-caret { 50% { opacity: 0; } }
@keyframes nv-otp-no { 20%, 60% { transform: translateX(-6px); } 40%, 80% { transform: translateX(6px); } }
@media (max-width: 24rem) { .nv-otp-box { width: 2.6rem; } }
@media (prefers-reduced-motion: reduce) { .nv-otp *, .nv-otp-row { animation: none !important; } }`;

/** One real input behind the boxes, so pasting works and a phone can fill the code from the text message. */
export function OtpInput({ id, label, length = 6, value, onValueChange, onComplete, error, className = "" }: OtpInputProps) {
  const [inner, setInner] = React.useState("");
  const code = value ?? inner;
  const change = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value.replace(/\D/g, "").slice(0, length);
    setInner(next);
    onValueChange?.(next);
    if (next.length === length && next !== code) onComplete?.(next);
  };
  return (
    <div className={`nv-otp ${className}`} data-bad={error ? true : undefined}>
      <style href="nv-otp-input" precedence="novara">{css}</style>
      <label htmlFor={id}>{label}</label>
      <div className="nv-otp-row">
        <input id={id} value={code} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} onChange={change} onSelect={(event) => event.currentTarget.setSelectionRange(code.length, code.length)} />
        {Array.from({ length }, (_, index) => <span key={index} className="nv-otp-box" aria-hidden="true" data-next={index === Math.min(code.length, length - 1) || undefined}>{code[index] ? <span key={code[index]}>{code[index]}</span> : null}</span>)}
      </div>
      {error ? <p className="nv-otp-error" id={`${id}-error`} role="alert">{error}</p> : null}
    </div>
  );
}
