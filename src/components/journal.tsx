"use client";

import * as React from "react";

export interface JournalPost {
  title: string;
  href: string;
  /** As 2027-03-14. */
  date: string;
  text?: string;
  /** One or two words, used for the filter. */
  topic?: string;
  /** Minutes to read. */
  minutes?: number;
  image?: { src: string; alt: string };
}

export interface JournalProps {
  headline?: string;
  /** Newest first. The first one is given the most room. */
  posts: readonly JournalPost[];
  /** Your router's link component. */
  linkAs?: React.ElementType;
  locale?: string;
}

const css = `
.nv-journal { container-type: inline-size; position: relative; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-journal-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 1.25rem 2rem; margin-bottom: 2rem; }
.nv-journal-head h2 { margin: 0; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.5rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-journal-topics { display: flex; flex-wrap: wrap; gap: 0 1.25rem; }
.nv-journal-topics button { min-height: 2.75rem; padding: 0; border: 0; background: none; color: var(--novara-color-textMuted); font: 600 0.9375rem/1 var(--novara-font-body); text-underline-offset: 0.4em; cursor: pointer; }
.nv-journal-topics button:hover { color: var(--novara-color-text); }
.nv-journal-topics button[aria-pressed="true"] { color: var(--novara-color-text); text-decoration: underline; text-decoration-thickness: 2px; }
.nv-journal a { color: inherit; text-decoration: none; }
.nv-journal :is(a, button):focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 4px; }
.nv-journal-lead { display: grid; gap: 1.25rem; margin-bottom: 2.5rem; }
.nv-journal-photo { overflow: hidden; aspect-ratio: 3 / 2; border-radius: var(--novara-radius-lg); background: var(--novara-color-surface); }
.nv-journal-photo img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 900ms var(--novara-ease); }
.nv-journal-lead:hover img { transform: scale(1.03); }
.nv-journal-lead h3 { margin: 0.5rem 0 0; font: var(--novara-weight-display, 300) clamp(1.875rem, 4.6cqw, 3rem)/1.12 var(--novara-font-display); text-wrap: balance; }
.nv-journal-lead p { max-width: 48ch; margin: 0.75rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); line-height: 1.6; }
.nv-journal-meta { color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 600; }
.nv-journal-rows { margin: 0; padding: 0; list-style: none; }
.nv-journal-rows a { display: grid; grid-template-columns: 1fr 5.5rem; gap: 0.25rem 1rem; align-items: center; padding: 1.125rem 0; border-top: 1px solid var(--novara-color-border); }
.nv-journal-rows h3 { margin: 0; font: var(--novara-weight-title, 400) 1.3125rem/1.25 var(--novara-font-display); text-wrap: balance; }
.nv-journal-rows .nv-journal-meta { grid-column: 1; }
.nv-journal-rows img { grid-row: 1 / span 2; grid-column: 2; width: 5.5rem; height: 4.25rem; border-radius: var(--novara-radius-sm); object-fit: cover; }
.nv-journal-float { display: none; }
@container (min-width: 52rem) {
  .nv-journal-lead { grid-template-columns: 7fr 5fr; align-items: center; gap: clamp(2rem, 5cqw, 4.5rem); margin-bottom: 3.5rem; }
  .nv-journal-rows a { grid-template-columns: 1fr auto; padding: 1.5rem 0; transition: opacity 260ms, padding 420ms var(--novara-ease); }
  .nv-journal-rows h3 { font-size: 1.75rem; }
  .nv-journal-rows .nv-journal-meta { grid-column: 2; }
}
@container (min-width: 52rem) {
  @media (hover: hover) {
    .nv-journal-rows img { display: none; }
    .nv-journal-rows:hover a:not(:hover) { opacity: 0.4; }
    .nv-journal-rows a:hover { padding-left: 1rem; }
    .nv-journal-float { position: absolute; z-index: 3; top: 0; left: 0; display: block; width: 17rem; height: 12rem; overflow: hidden; border-radius: var(--novara-radius-lg); opacity: 0; pointer-events: none; transform: translate3d(var(--x, 0), var(--y, 0), 0) scale(0.9); transition: opacity 220ms, transform 520ms var(--novara-ease); }
    .nv-journal-float[data-on] { opacity: 1; transform: translate3d(var(--x, 0), var(--y, 0), 0); }
    .nv-journal-float img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 260ms; }
    .nv-journal-float img[data-on] { opacity: 1; }
  }
}
@media (prefers-reduced-motion: reduce) { .nv-journal * { transition: none !important; } .nv-journal-rows a:hover { padding-left: 0; } }`;

/** News and articles. The newest gets a picture, and the rest are a list whose pictures follow the pointer. */
export function Journal({ headline, posts, linkAs: Link = "a", locale = "en-GB" }: JournalProps) {
  const [topic, setTopic] = React.useState<string | null>(null);
  const [over, setOver] = React.useState<string | null>(null);
  const root = React.useRef<HTMLElement>(null);
  const float = React.useRef<HTMLDivElement>(null);
  const topics = [...new Set(posts.flatMap((post) => post.topic ?? []))];
  const shown = posts.filter((post) => !topic || post.topic === topic);
  const [lead, ...rest] = shown;
  const meta = ({ date, minutes, topic: about }: JournalPost) => (
    <span className="nv-journal-meta"><time dateTime={date}>{new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`))}</time>{[about, minutes ? `${minutes} min read` : ""].filter(Boolean).map((text) => `, ${text}`).join("")}</span>
  );
  const follow = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const box = root.current!.getBoundingClientRect();
    // Keep the picture beside the pointer, never under it, and inside the section.
    const x = Math.min(box.width - 272, Math.max(0, event.clientX - box.left + 28));
    float.current?.style.setProperty("--x", `${x}px`);
    float.current?.style.setProperty("--y", `${event.clientY - box.top - 96}px`);
  };
  return (
    <section ref={root} className="nv-journal" aria-label={headline ?? "Articles"}>
      <style href="nv-journal" precedence="novara">{css}</style>
      {headline || topics.length > 1 ? (
        <div className="nv-journal-head">
          {headline ? <h2>{headline}</h2> : <span />}
          {topics.length > 1 ? <div className="nv-journal-topics" role="group" aria-label="Topics">{[null, ...topics].map((name) => <button key={name ?? "all"} type="button" aria-pressed={topic === name} onClick={() => setTopic(name)}>{name ?? "Everything"}</button>)}</div> : null}
        </div>
      ) : null}
      {lead ? (
        <Link className="nv-journal-lead" href={lead.href}>
          {lead.image ? <div className="nv-journal-photo"><img src={lead.image.src} alt={lead.image.alt} /></div> : null}
          <div>{meta(lead)}<h3>{lead.title}</h3>{lead.text ? <p>{lead.text}</p> : null}</div>
        </Link>
      ) : null}
      <ul className="nv-journal-rows" onPointerMove={follow} onPointerLeave={() => setOver(null)}>
        {rest.map((post) => (
          <li key={post.href}>
            <Link href={post.href} onPointerEnter={() => setOver(post.image ? post.href : null)}><h3>{post.title}</h3>{meta(post)}{post.image ? <img src={post.image.src} alt="" loading="lazy" /> : null}</Link>
          </li>
        ))}
      </ul>
      <div ref={float} className="nv-journal-float" data-on={over ? true : undefined} aria-hidden="true">{rest.map((post) => (post.image ? <img key={post.href} src={post.image.src} alt="" loading="lazy" data-on={post.href === over || undefined} /> : null))}</div>
    </section>
  );
}
