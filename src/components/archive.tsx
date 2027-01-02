"use client";

import * as React from "react";
import type { JournalPost } from "./journal";

export interface ArchiveProps {
  headline?: string;
  /** The same posts Journal takes, newest first. */
  posts: readonly JournalPost[];
  placeholder?: string;
  /** Said when nothing matches. */
  empty?: string;
  /** Your router's link component. */
  linkAs?: React.ElementType;
  locale?: string;
}

const css = `
.nv-archive { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-archive h2 { margin: 0 0 1.5rem; font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-archive-find { position: relative; display: block; max-width: 30rem; }
.nv-archive-find svg { position: absolute; top: calc(50% - 8px); left: 1rem; pointer-events: none; }
.nv-archive-find input { box-sizing: border-box; width: 100%; height: 3.25rem; padding: 0 1rem 0 2.75rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: var(--novara-color-surface); color: inherit; font: 500 1rem/1 var(--novara-font-body); appearance: none; }
.nv-archive-find input::placeholder { color: var(--novara-color-textMuted); opacity: 1; }
.nv-archive-topics { display: flex; flex-wrap: wrap; gap: 0 1.25rem; margin-top: 0.5rem; }
.nv-archive-topics button { min-height: 2.75rem; padding: 0; border: 0; color: var(--novara-color-textMuted); font: 600 1rem/1 var(--novara-font-body); background: linear-gradient(var(--novara-color-accent), var(--novara-color-accent)) 0 calc(50% + 0.95em) / 0 3px no-repeat; cursor: pointer; transition: background-size 220ms var(--novara-ease); }
.nv-archive-topics button:hover { color: var(--novara-color-text); }
.nv-archive-topics button[aria-pressed="true"] { color: var(--novara-color-text); background-size: 100% 3px; }
.nv-archive-topics small { margin-left: 0.25rem; font-size: 0.875rem; font-weight: 500; font-variant-numeric: tabular-nums; }
.nv-archive-year { margin-top: clamp(2rem, 5cqw, 3.5rem); }
.nv-archive-year h3 { margin: 0 0 0.5rem; font: var(--novara-weight-display, 300) clamp(3rem, 9cqw, 5.5rem)/1 var(--novara-font-display); font-variant-numeric: lining-nums; }
.nv-archive ul { margin: 0; padding: 0; list-style: none; }
.nv-archive li { border-top: 1px solid var(--novara-color-border); }
.nv-archive a { display: grid; grid-template-columns: 4.25rem 1fr; gap: 0 1rem; align-items: baseline; padding: 0.875rem 0; color: inherit; text-decoration: none; }
.nv-archive time { color: var(--novara-color-textMuted); font-weight: 600; line-height: 1.4; font-variant-numeric: tabular-nums; }
.nv-archive strong { font: var(--novara-weight-title, 400) 1.3125rem/1.3 var(--novara-font-display); text-wrap: balance; text-decoration: underline transparent 2px; text-underline-offset: 0.25em; transition: text-decoration-color 220ms; }
.nv-archive a:hover strong { text-decoration-color: var(--novara-color-accent); }
.nv-archive a > span { grid-column: 2; color: var(--novara-color-textMuted); font-weight: 500; line-height: 1.45; }
.nv-archive mark { border-radius: 2px; background: color-mix(in oklab, var(--novara-color-accent) 34%, transparent); color: inherit; }
.nv-archive-none { margin: 2rem 0 0; padding-top: 1.25rem; border-top: 1px solid var(--novara-color-border); font-size: var(--novara-text-lg); font-weight: 500; }
.nv-archive-none button { padding: 0; border: 0; background: none; color: inherit; font: 700 1em/1.5 var(--novara-font-body); text-decoration: underline; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.3em; cursor: pointer; }
.nv-archive :is(a, button, input):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-archive-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@container (min-width: 52rem) {
  .nv-archive-year { display: grid; grid-template-columns: 4fr 8fr; gap: 0 2rem; }
  .nv-archive-year h3 { position: sticky; top: 5.5rem; align-self: start; }
  .nv-archive a { grid-template-columns: 5rem 1fr auto; }
  .nv-archive a > span { grid-column: 3; text-align: right; }
}
@media (prefers-reduced-motion: reduce) { .nv-archive strong, .nv-archive-topics button { transition: none; } }`;

// So that "cafe" finds "café".
const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function Found({ text, find }: { text: string; find: string }) {
  const at = find ? plain(text).indexOf(find) : -1;
  // Only when taking the accents off left every letter where it was.
  if (at < 0 || plain(text).length !== text.length) return <>{text}</>;
  return <>{text.slice(0, at)}<mark>{text.slice(at, at + find.length)}</mark>{text.slice(at + find.length)}</>;
}

/** Everything ever written, by year, with a box to search it. */
export function Archive({ headline, posts, placeholder = "Search the titles", empty = "Nothing matches that.", linkAs: Link = "a", locale = "en-GB" }: ArchiveProps) {
  const [find, setFind] = React.useState("");
  const [topic, setTopic] = React.useState<string | null>(null);
  const wanted = plain(find.trim());
  const matches = posts.filter((post) => !wanted || plain(`${post.title} ${post.text ?? ""} ${post.topic ?? ""} ${post.date.slice(0, 4)}`).includes(wanted));
  const shown = matches.filter((post) => !topic || post.topic === topic);
  const topics = [...new Set(posts.flatMap((post) => post.topic ?? []))];
  const years = [...new Set(shown.map((post) => post.date.slice(0, 4)))];
  const day = (date: string) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "short" }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`));
  return (
    <section className="nv-archive" aria-label={headline ?? "Archive"}>
      <style href="nv-archive" precedence="novara">{css}</style>
      {headline ? <h2>{headline}</h2> : null}
      <label className="nv-archive-find">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><circle cx="7" cy="7" r="5.25" /><path d="M11 11l4 4" /></svg>
        <input type="search" value={find} placeholder={placeholder} aria-label={placeholder} enterKeyHint="search" onChange={(event) => setFind(event.target.value)} />
      </label>
      {topics.length > 1 ? <div className="nv-archive-topics" role="group" aria-label="Topics">{[null, ...topics].map((name) => <button key={name ?? "all"} type="button" aria-pressed={topic === name} onClick={() => setTopic(name)}>{name ?? "Everything"}<small>{matches.filter((post) => !name || post.topic === name).length}</small></button>)}</div> : null}
      <span className="nv-archive-say" role="status">{wanted || topic ? `${shown.length} found` : ""}</span>
      {years.map((year) => (
        <div key={year} className="nv-archive-year">
          <h3>{year}</h3>
          <ul>
            {shown.filter((post) => post.date.startsWith(year)).map((post) => (
              <li key={post.href}><Link href={post.href}><time dateTime={post.date}>{day(post.date)}</time><strong><Found text={post.title} find={wanted} /></strong>{post.topic || post.minutes ? <span>{[post.topic, post.minutes ? `${post.minutes} min` : ""].filter(Boolean).join(", ")}</span> : null}</Link></li>
            ))}
          </ul>
        </div>
      ))}
      {shown.length ? null : <p className="nv-archive-none">{empty} <button type="button" onClick={() => { setFind(""); setTopic(null); }}>Show everything</button></p>}
    </section>
  );
}
