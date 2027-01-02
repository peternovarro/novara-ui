import * as React from "react";

export interface FrontPost {
  title: string;
  href: string;
  /** As 2027-03-14. */
  date: string;
  text?: string;
  /** One or two words. */
  topic?: string;
  /** Minutes to read. */
  minutes?: number;
  image?: { src: string; alt: string };
}

export interface FrontPageProps {
  /** The name of the paper, and a line under it such as the town or the season. */
  masthead?: { title: string; line?: string };
  /** In order of importance. The first leads, the next two get a picture, and the rest are kept brief. */
  posts: readonly FrontPost[];
  /** Words above the short ones. */
  briefLabel?: string;
  /** A link at the bottom to all of it. */
  more?: { label: string; href: string };
  /** Your router's link component. */
  linkAs?: React.ElementType;
  locale?: string;
}

const css = `
.nv-front { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-front-mast { display: grid; justify-items: center; gap: 0.5rem; padding-bottom: 1.25rem; border-bottom: 3px double var(--novara-color-text); text-align: center; }
.nv-front-mast h2 { margin: 0; font: var(--novara-weight-display, 300) clamp(2.75rem, 11cqw, 8rem)/0.95 var(--novara-font-display); letter-spacing: -0.02em; text-wrap: balance; }
.nv-front-mast p { margin: 0; color: var(--novara-color-textMuted); font-weight: 600; line-height: 1.4; }
.nv-front-grid { display: grid; }
.nv-front a { display: block; color: inherit; text-decoration: none; }
.nv-front a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 4px; }
.nv-front h3 { margin: 0; font-family: var(--novara-font-display); text-decoration: underline transparent 1px; text-underline-offset: 0.16em; text-wrap: balance; transition: text-decoration-color 220ms; }
.nv-front a:hover h3 { text-decoration-color: currentColor; }
.nv-front img { display: block; width: 100%; object-fit: cover; }
.nv-front-text { margin: 0.75rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-front-meta { margin: 0.625rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 600; line-height: 1.4; }
.nv-front-lead { padding: 1.5rem 0; }
.nv-front-lead img { aspect-ratio: 4 / 3; margin-bottom: 1.125rem; }
.nv-front-lead h3 { font-size: clamp(2.125rem, 9cqw, 3rem); font-weight: var(--novara-weight-display, 300); line-height: 1.06; }
.nv-front-second > * { padding: 1.25rem 0; border-top: 1px solid var(--novara-color-border); }
.nv-front-second a { display: grid; grid-template-columns: 1fr 7rem; gap: 0 1rem; }
.nv-front-second img { grid-row: 1 / span 2; grid-column: 2; aspect-ratio: 1; }
.nv-front-second h3 { font-size: 1.4375rem; font-weight: var(--novara-weight-title, 400); line-height: 1.2; }
.nv-front-second .nv-front-text { display: none; }
.nv-front-brief { padding-top: 1.25rem; border-top: 1px solid var(--novara-color-text); }
.nv-front-brief > p { margin: 0 0 0.25rem; font-weight: 700; }
.nv-front-brief ul { margin: 0; padding: 0; list-style: none; }
.nv-front-brief li + li { border-top: 1px solid var(--novara-color-border); }
.nv-front-brief li a { padding: 0.875rem 0; }
.nv-front-brief h3 { font-size: 1.1875rem; font-weight: var(--novara-weight-title, 400); line-height: 1.3; }
.nv-front-brief .nv-front-meta { margin-top: 0.25rem; }
.nv-front-more { display: inline-flex !important; align-items: center; min-height: 2.75rem; font-weight: 700; text-decoration: underline var(--novara-color-accent) 2px !important; text-underline-offset: 0.3em; }
@container (min-width: 44rem) {
  .nv-front-grid { grid-template-columns: 2fr 1fr; gap: 0 2rem; padding-top: 2rem; }
  .nv-front-lead { grid-row: 1 / span 2; padding: 0 2rem 0 0; border-right: 1px solid var(--novara-color-border); }
  .nv-front-lead h3 { font-size: clamp(2.5rem, 5.4cqw, 4.25rem); }
  .nv-front-second > :first-child { padding-top: 0; border-top: 0; }
  .nv-front-second a { display: block; }
  .nv-front-second img { aspect-ratio: 3 / 2; margin-bottom: 0.875rem; }
  .nv-front-brief { grid-column: 1 / -1; margin-top: 2rem; }
  .nv-front-brief ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); gap: 0 2rem; }
  .nv-front-brief li + li { border-top: 0; }
}
@container (min-width: 68rem) {
  .nv-front-grid { grid-template-columns: 1fr 2.3fr 1fr; gap: 0 2.5rem; }
  .nv-front-lead { grid-row: 1; grid-column: 2; padding: 0 2.5rem; border-left: 1px solid var(--novara-color-border); }
  .nv-front-second { grid-row: 1; grid-column: 1; }
  .nv-front-second .nv-front-text { display: block; font-size: var(--novara-text-base); }
  .nv-front-brief { grid-column: 3; margin: 0; padding: 0; border: 0; }
  .nv-front-brief ul { display: block; }
  .nv-front-brief li + li { border-top: 1px solid var(--novara-color-border); }
}
@media (prefers-reduced-motion: reduce) { .nv-front h3 { transition: none; } }`;

/** News laid out like the front of a newspaper: one story leads, two sit beside it, and the rest are kept short. */
export function FrontPage({ masthead, posts, briefLabel = "In brief", more, linkAs: Link = "a", locale = "en-GB" }: FrontPageProps) {
  const [lead, ...rest] = posts;
  const second = rest.slice(0, 2);
  const brief = rest.slice(2);
  const meta = ({ date, minutes, topic }: FrontPost) => (
    <p className="nv-front-meta">{topic ? `${topic}, ` : ""}<time dateTime={date}>{new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "long" }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`))}</time>{minutes ? `, ${minutes}\u00a0min\u00a0read` : ""}</p>
  );
  return (
    <section className="nv-front" aria-label={masthead?.title ?? "News"}>
      <style href="nv-front-page" precedence="novara">{css}</style>
      {masthead ? <header className="nv-front-mast"><h2>{masthead.title}</h2>{masthead.line ? <p>{masthead.line}</p> : null}</header> : null}
      <div className="nv-front-grid">
        {lead ? (
          <article className="nv-front-lead">
            <Link href={lead.href}>{lead.image ? <img {...lead.image} /> : null}<h3>{lead.title}</h3>{lead.text ? <p className="nv-front-text">{lead.text}</p> : null}{meta(lead)}</Link>
          </article>
        ) : null}
        {second.length ? (
          <div className="nv-front-second">
            {second.map((post) => <article key={post.href}><Link href={post.href}>{post.image ? <img {...post.image} loading="lazy" /> : null}<div><h3>{post.title}</h3>{post.text ? <p className="nv-front-text">{post.text}</p> : null}{meta(post)}</div></Link></article>)}
          </div>
        ) : null}
        {brief.length || more ? (
          <div className="nv-front-brief">
            {brief.length ? <><p>{briefLabel}</p><ul>{brief.map((post) => <li key={post.href}><Link href={post.href}><h3>{post.title}</h3>{meta(post)}</Link></li>)}</ul></> : null}
            {more ? <Link className="nv-front-more" href={more.href}>{more.label}</Link> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
