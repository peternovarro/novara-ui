"use client";

import * as React from "react";

export interface TeamGridProps {
  people: readonly { name: string; role: string; bio?: string; src?: string }[];
  headline?: string;
}

const css = `
.nv-team { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-team-title { margin: 0 0 1.75rem; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.5rem)/1.08 var(--novara-font-display); }
.nv-team-list { display: grid; gap: 0.75rem; margin: 0; padding: 0; list-style: none; }
.nv-team-person { position: relative; overflow: hidden; aspect-ratio: 5 / 4; border-radius: calc(var(--novara-radius-lg) + 4px); background: color-mix(in oklab, var(--novara-color-accent) calc(26% + var(--n) * 11%), var(--novara-color-bg)); }
.nv-team-person > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 900ms var(--novara-ease); }
.nv-team-initials { position: absolute; inset: 0; display: grid; place-items: center; padding-bottom: 12%; color: color-mix(in oklab, var(--novara-color-text) 82%, transparent); font: var(--novara-weight-display, 300) clamp(4rem, 24cqw, 7rem)/1 var(--novara-font-display); transition: transform 620ms var(--novara-ease), opacity 320ms; }
.nv-team-info { position: absolute; inset: auto 0 0; display: block; width: 100%; box-sizing: border-box; padding: 0.875rem 1.125rem 1rem; border: 0; background: var(--novara-color-surface); color: inherit; font: inherit; text-align: left; }
button.nv-team-info { padding-right: 3rem; cursor: pointer; }
.nv-team-info strong { display: block; font: var(--novara-weight-title, 400) 1.25rem/1.25 var(--novara-font-display); }
.nv-team-info > span { color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
.nv-team-plus { position: absolute; top: 1.375rem; right: 1.125rem; width: 0.875rem; height: 0.875rem; background: linear-gradient(currentColor, currentColor) center / 100% 1.75px no-repeat, linear-gradient(currentColor, currentColor) center / 1.75px 100% no-repeat; transition: transform 420ms var(--novara-ease); }
[aria-expanded="true"] .nv-team-plus { transform: rotate(45deg); }
.nv-team-bio { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 520ms var(--novara-ease), visibility 520ms; }
[aria-expanded="true"] .nv-team-bio { grid-template-rows: 1fr; visibility: visible; }
.nv-team-bio > span { min-height: 0; overflow: hidden; font-size: var(--novara-text-sm); line-height: 1.55; }
.nv-team-bio > span::before { content: ""; display: block; height: 0.625rem; }
.nv-team-person:has([aria-expanded="true"]) .nv-team-initials { opacity: 0.35; transform: translateY(-14%); }
.nv-team-info:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -3px; border-radius: inherit; }
@container (min-width: 34rem) { .nv-team-list { grid-template-columns: 1fr 1fr; } .nv-team-person { aspect-ratio: 1; } }
@container (min-width: 60rem) { .nv-team-list { grid-template-columns: repeat(4, 1fr); } .nv-team-person { aspect-ratio: 4 / 5; } }
@media (prefers-reduced-motion: reduce) { .nv-team * { transition: none !important; } }`;

/** The people behind it. Tap a name to read about them. Initials stand in until you have photographs. */
export function TeamGrid({ people, headline }: TeamGridProps) {
  const [open, setOpen] = React.useState(-1);
  return (
    <section className="nv-team" aria-label={headline ?? "Team"}>
      <style href="nv-team-grid" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-team-title">{headline}</h2> : null}
      <ul className="nv-team-list">
        {people.map((person, index) => {
          const name = <><strong>{person.name}</strong><span>{person.role}</span></>;
          return (
            <li key={person.name} className="nv-team-person" style={{ "--n": index % 4 } as React.CSSProperties}>
              {person.src ? <img src={person.src} alt={person.name} loading="lazy" /> : <span className="nv-team-initials" aria-hidden="true">{person.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</span>}
              {person.bio
                ? <button type="button" className="nv-team-info" aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)}>{name}<i className="nv-team-plus" aria-hidden="true" /><span className="nv-team-bio" style={{ color: "inherit" }}><span>{person.bio}</span></span></button>
                : <div className="nv-team-info">{name}</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
