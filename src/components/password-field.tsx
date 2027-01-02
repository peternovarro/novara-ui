"use client";

import * as React from "react";
import { Field } from "./field";

export interface PasswordFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "type"> {
  id: string;
  label: string;
  /** Show how strong it is. Turn it off where someone is signing in with one they already have. */
  strength?: boolean;
  /** Fewest characters. */
  shortest?: number;
  /** Words it should not be built from, such as their name and email address. */
  avoid?: readonly string[];
  /** Runs on every change, with a score from 0 to 4. */
  onStrength?: (score: number) => void;
  description?: string;
  error?: string;
}

const css = `
.nv-pass { position: relative; }
.nv-pass .nv-control { padding-right: 3.25rem; }
.nv-pass .nv-control::-ms-reveal { display: none; }
.nv-pass-show { position: absolute; top: 1px; right: 1px; bottom: 1px; display: grid; place-items: center; width: 2.75rem; padding: 0; border: 0; border-radius: var(--novara-radius-sm); background: none; color: var(--novara-color-text); cursor: pointer; }
.nv-pass-show:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -3px; }
.nv-pass-show path:last-child { stroke-dasharray: 28; stroke-dashoffset: 0; transition: stroke-dashoffset 260ms var(--novara-ease); }
.nv-pass-show[aria-pressed="true"] path:last-child { stroke-dashoffset: 28; }
.nv-pass-strength { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 0.5rem 0.625rem; color: var(--novara-color-text); font-size: var(--novara-text-sm); line-height: 1.45; }
.nv-pass-strength svg { overflow: visible; }
.nv-pass-strength svg path { transform-origin: 14px 8px; transform: rotate(38deg); transition: transform 460ms var(--novara-ease); }
.nv-pass-strength[data-score="3"] svg path, .nv-pass-strength[data-score="4"] svg path { transform: none; }
.nv-pass-bars { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
.nv-pass-bars i { height: 5px; border-radius: 3px; background: color-mix(in oklab, currentColor 16%, transparent); overflow: hidden; }
.nv-pass-bars i::before { content: ""; display: block; height: 100%; border-radius: inherit; background: var(--nv-pass-colour); transform: scaleX(0); transform-origin: 0 50%; transition: transform 320ms var(--novara-ease), background-color 320ms; }
.nv-pass-bars i[data-full]::before { transform: none; }
.nv-pass-strength p { grid-column: 1 / -1; min-height: 2.9em; margin: 0; color: var(--novara-color-textMuted); font-weight: 500; }
.nv-pass-strength b { color: var(--novara-color-text); font-weight: 700; }
.nv-pass-caps { margin: 0; color: var(--novara-color-text); font-size: var(--novara-text-sm); font-weight: 600; }
@media (prefers-reduced-motion: reduce) { .nv-pass *, .nv-pass-strength *, .nv-pass-bars i::before { transition: none !important; } }`;

// The ones tried first by anybody guessing. Kept short on purpose: check a full list on your server.
const COMMON = ["password", "passwort", "letmein", "welcome", "qwerty", "qwertz", "azerty", "asdf", "zxcv", "iloveyou", "admin", "login", "monkey", "dragon", "football", "baseball", "sunshine", "princess", "liverpool", "arsenal", "chelsea", "charlie", "superman", "pokemon", "master", "shadow", "secret", "summer", "winter", "spring", "autumn", "abc", "123"];
const ROWS = ["abcdefghijklmnopqrstuvwxyz", "01234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

/** Scores a password from 0 to 4 and says the one thing that would help most. It looks at how hard it is to guess, not how many symbols it has. */
export function passwordStrength(password: string, { shortest = 10, avoid = [] }: { shortest?: number; avoid?: readonly string[] } = {}): { score: 0 | 1 | 2 | 3 | 4; hint: string } {
  if (password.length < shortest) return { score: 0, hint: password ? `${shortest - password.length} more ${shortest - password.length === 1 ? "character" : "characters"} to go.` : `At least ${shortest} characters. Three or four unrelated words work well.` };
  // Undo the swaps everybody makes, so p4ssw0rd counts as what it is.
  const swaps: Record<string, string> = { "4": "a", "@": "a", "3": "e", "1": "i", "!": "i", "0": "o", $: "s", "5": "s", "7": "t" };
  const low = password.toLowerCase();
  const plain = low.replace(/[4@31!0$57]/g, (letter) => swaps[letter]!);
  const own = avoid.flatMap((word) => word.toLowerCase().split(/[^\p{L}\p{N}]+/u)).filter((word) => word.length > 2);
  const personal = own.find((word) => low.includes(word) || plain.includes(word));
  // Anything guessable counts as a single character, however long it is.
  let rest = low;
  for (const word of [...own, ...COMMON]) for (const form of [rest, plain]) if (form.includes(word) && form.length === rest.length) rest = rest.slice(0, form.indexOf(word)) + "\u0000" + rest.slice(form.indexOf(word) + word.length);
  const common = rest.length < low.length && !personal;
  let run = 0;
  let kept = 0;
  for (let at = 0; at < rest.length; at++) {
    const pair = rest.slice(at - 1, at + 1);
    const follows = at > 0 && (pair[0] === pair[1] || ROWS.some((row) => row.includes(pair) || [...row].reverse().join("").includes(pair)));
    run = follows ? run + 1 : 0;
    if (run < 2) kept++;
  }
  // The same few letters over and over are worth little.
  const varied = new Set(rest).size;
  const kinds = [/\p{Ll}/u, /\p{Lu}/u, /\d/, /[^\p{L}\d]/u].filter((kind) => kind.test(password)).length;
  const worth = Math.min(kept, varied * 2) + (kinds - 1) * 1.5;
  const score = worth < 8 ? 1 : worth < 13 ? 2 : worth < 17 ? 3 : 4;
  const hint = score > 2 ? (score === 4 ? "Nobody is guessing that. Keep it in a password manager." : "Another word would make it stronger still.")
    : personal ? "Leave your own name and email address out of it."
    : common ? "That is one of the first things people try."
    : kept < low.length - 1 ? "Mix a word or two into runs like abc and 123."
    : "Another word would help more than symbols.";
  return { score, hint };
}

const WORDS = ["Too short", "Easy to guess", "Could be better", "Good", "Strong"];
const COLOURS = ["", "var(--novara-color-danger)", "var(--novara-chart-4, #b38308)", "var(--novara-color-success)", "var(--novara-color-success)"];

/** A password box that can be read back, warns about caps lock and says how to make it harder to guess. */
export const PasswordField = React.forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(
  { id, label, strength = true, shortest = 10, avoid, onStrength, description, error, required, className = "", onChange, onKeyUp, onBlur, value, defaultValue, ...rest },
  ref,
) {
  const [inner, setInner] = React.useState(String(defaultValue ?? ""));
  const [shown, setShown] = React.useState(false);
  const [caps, setCaps] = React.useState(false);
  const text = value === undefined ? inner : String(value);
  const { score, hint } = passwordStrength(text, { shortest, avoid });
  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      {(aria) => (
        <>
          <style href="nv-password-field" precedence="novara">{css}</style>
          <div className="nv-pass">
            <input
              autoComplete={strength ? "new-password" : "current-password"}
              minLength={strength ? shortest : undefined}
              {...rest}
              {...aria}
              aria-describedby={[aria["aria-describedby"], strength ? `${id}-strength` : null, caps ? `${id}-caps` : null].filter(Boolean).join(" ") || undefined}
              ref={ref}
              type={shown ? "text" : "password"}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required={required}
              className={`nv-control ${className}`}
              value={text}
              onChange={(event) => {
                setInner(event.target.value);
                onChange?.(event);
                onStrength?.(passwordStrength(event.target.value, { shortest, avoid }).score);
              }}
              onKeyUp={(event) => {
                setCaps(event.getModifierState?.("CapsLock") ?? false);
                onKeyUp?.(event);
              }}
              onBlur={(event) => {
                setCaps(false);
                onBlur?.(event);
              }}
            />
            <button type="button" className="nv-pass-show" aria-pressed={shown} aria-controls={id} aria-label={`Show ${label.toLowerCase()}`} onClick={() => setShown(!shown)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.75" /><path d="M3 3l18 18" /></svg>
            </button>
          </div>
          {caps ? <p className="nv-pass-caps" id={`${id}-caps`} role="status">Caps lock is on.</p> : null}
          {strength ? (
            <div className="nv-pass-strength" data-score={text ? score : undefined} style={{ "--nv-pass-colour": COLOURS[score] } as React.CSSProperties}>
              <svg width="18" height="20" viewBox="0 0 18 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M4 9V5.5a5 5 0 0110 0V9" /><rect x="1.5" y="9" width="15" height="10" rx="2" fill="currentColor" stroke="none" /></svg>
              <div className="nv-pass-bars" aria-hidden="true">{[1, 2, 3, 4].map((bar) => <i key={bar} data-full={score >= bar || undefined} />)}</div>
              <p id={`${id}-strength`} aria-live="polite">{text ? <b>{WORDS[score]}. </b> : null}{hint}</p>
            </div>
          ) : null}
        </>
      )}
    </Field>
  );
});
