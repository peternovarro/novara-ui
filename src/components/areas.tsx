"use client";

import * as React from "react";

export interface AreasProps {
  headline: string;
  intro?: string;
  /** Towns or districts. Give one a link if it has a page. */
  places: readonly { name: string; href?: string; note?: string }[];
  /** The first part of every postcode you cover, such as BT7. Leave it out and there is no check. */
  postcodes?: readonly string[];
  /** What to say after a check. {code} becomes the postcode. */
  yes?: string;
  /** The same, for a postcode that is not on the list. */
  no?: string;
  /** Offered after either answer. */
  cta?: { label: string; href: string };
}

const css = `
.nv-areas { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-areas-grid { display: grid; gap: clamp(2rem, 5cqw, 4rem); }
.nv-areas-grid > * { min-width: 0; }
.nv-areas-title { max-width: 16ch; margin: 0; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.5rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-areas-intro { max-width: 46ch; margin: 1rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-areas form { max-width: 26rem; margin-top: 1.75rem; }
.nv-areas label { display: block; margin-bottom: 0.5rem; font-weight: 700; }
.nv-areas-row { display: flex; gap: 0.5rem; }
.nv-areas input { flex: 1; box-sizing: border-box; min-width: 0; height: 3.25rem; padding: 0 1rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: var(--novara-color-surface); color: inherit; font: 600 1.125rem/1 var(--novara-font-body); text-transform: uppercase; }
.nv-areas input::placeholder { color: var(--novara-color-textMuted); opacity: 1; font-weight: 500; }
.nv-areas button { height: 3.25rem; padding: 0 1.375rem; border: 0; border-radius: var(--novara-radius-md); background: var(--novara-color-text); color: var(--novara-color-bg); font: 700 1rem/1 var(--novara-font-body); cursor: pointer; }
.nv-areas button:hover { background: var(--novara-color-accent); }
.nv-areas :is(input, button, a):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-areas-answer { min-height: 3.5rem; margin: 1rem 0 0; font-weight: 600; line-height: 1.5; }
.nv-areas-answer > span { display: flex; align-items: flex-start; gap: 0.625rem; animation: nv-areas-in 420ms var(--novara-ease); }
.nv-areas-answer svg { flex: none; width: 1.5rem; height: 1.5rem; fill: none; stroke: var(--novara-color-success); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.nv-areas-answer [data-no] svg { stroke: var(--novara-color-danger); }
.nv-areas-answer a { color: inherit; font-weight: 700; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.25em; }
.nv-areas-list { display: grid; align-content: start; margin: 0; padding: 0; border-top: 1px solid var(--novara-color-border); list-style: none; }
.nv-areas-list li { border-bottom: 1px solid var(--novara-color-border); }
.nv-areas-place { position: relative; display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; padding: 0.8125rem 0; color: inherit; text-decoration: none; }
.nv-areas-place strong { font: var(--novara-weight-title, 400) clamp(1.375rem, 3cqw, 1.875rem)/1.2 var(--novara-font-display); transition: transform 380ms var(--novara-ease), color 180ms; }
.nv-areas-place span { color: var(--novara-color-textMuted); font-size: 1rem; text-align: right; }
a.nv-areas-place:is(:hover, :focus-visible) strong { color: var(--novara-color-accent); transform: translateX(0.5rem); }
@keyframes nv-areas-in { from { opacity: 0; transform: translateY(-0.375rem); } }
@container (min-width: 52rem) { .nv-areas-grid { grid-template-columns: 1fr 1fr; align-items: start; } .nv-areas-list { columns: 1; } }
@media (prefers-reduced-motion: reduce) { .nv-areas * { animation: none !important; transition: none !important; } }`;

/** BT7 1AA, bt71aa and BT7 all come down to BT7. */
const outward = (text: string) => {
  const code = text.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(code) ? code.slice(0, -3) : code;
};

/** Where you work, with a quick check for anyone who only wants to know about their own street. */
export function Areas({ headline, intro, places, postcodes, yes = "Yes, we cover {code}.", no = "{code} is a little far for us, but ask and we will say if we can.", cta }: AreasProps) {
  const field = React.useId();
  const [answer, setAnswer] = React.useState<{ good: boolean; text: string; run: number } | null>(null);
  const check = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = outward(String(new FormData(event.currentTarget).get("postcode") ?? ""));
    const run = (answer?.run ?? 0) + 1;
    if (!/^[A-Z]{1,2}\d[A-Z\d]?$/.test(code)) return setAnswer({ good: false, text: "That does not look like a postcode. The first half is enough, such as BT7.", run });
    const good = postcodes!.some((covered) => outward(covered) === code);
    setAnswer({ good, text: (good ? yes : no).replaceAll("{code}", code), run });
  };
  return (
    <section className="nv-areas" aria-label={headline}>
      <style href="nv-areas" precedence="novara">{css}</style>
      <div className="nv-areas-grid">
        <div>
          <h2 className="nv-areas-title">{headline}</h2>
          {intro ? <p className="nv-areas-intro">{intro}</p> : null}
          {postcodes?.length ? (
            <form onSubmit={check} noValidate>
              <label htmlFor={field}>Your postcode</label>
              <div className="nv-areas-row"><input id={field} name="postcode" autoComplete="postal-code" autoCapitalize="characters" spellCheck={false} maxLength={9} placeholder={postcodes[0]} /><button type="submit">Check</button></div>
              <div className="nv-areas-answer" role="status">{answer ? <span key={answer.run} data-no={answer.good ? undefined : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={answer.good ? "M5 12.5l4.5 4.5L19 7.5" : "M12 6v8M12 18v.1"} /></svg><span>{answer.text}{cta ? <> <a href={cta.href}>{cta.label}</a></> : null}</span></span> : null}</div>
            </form>
          ) : null}
        </div>
        <ul className="nv-areas-list">{places.map((place) => {
          const body = <><strong>{place.name}</strong>{place.note ? <span>{place.note}</span> : null}</>;
          return <li key={place.name}>{place.href ? <a className="nv-areas-place" href={place.href}>{body}</a> : <div className="nv-areas-place">{body}</div>}</li>;
        })}</ul>
      </div>
    </section>
  );
}
