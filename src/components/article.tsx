"use client";

import * as React from "react";
import { Contents } from "./contents";

/** One piece of an article. Give it exactly one of these. */
export interface ArticleBlock {
  /** Links as [words](/address) and **bold** work in here. */
  text?: string;
  /** Starts a part, and adds a line to the contents. */
  heading?: string;
  /** Set large, to break up the page. */
  quote?: string;
  /** Who said it, or the caption of a picture. */
  by?: string;
  image?: { src: string; alt: string };
  /** Short points, one to a line. */
  list?: readonly string[];
  /** Number the list. */
  ordered?: boolean;
}

export interface ArticleProps {
  title: string;
  intro?: string;
  /** Who wrote it. */
  author?: { name: string; role?: string; photo?: string };
  /** As 2027-03-14. */
  date?: string;
  image?: { src: string; alt: string };
  /** The article itself, piece by piece. */
  body: readonly ArticleBlock[];
  /** The contents appear once there are this many headings. Pass 0 to leave them out. */
  contentsFrom?: number;
  locale?: string;
  as?: "h1" | "h2";
}

const css = `
.nv-article { container-type: inline-size; width: 100%; background: var(--novara-color-bg); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-article-head { box-sizing: border-box; max-width: 60rem; margin: 0 auto; padding: clamp(3rem, 8cqw, 6rem) var(--novara-gutter, 1.25rem) 0; }
.nv-article-title { margin: 0; font: var(--novara-weight-display, 300) clamp(2.5rem, 7.5cqw, 5rem)/1.04 var(--novara-font-display); letter-spacing: -0.015em; text-wrap: balance; }
.nv-article-intro { max-width: 46ch; margin: 1.25rem 0 0; color: var(--novara-color-textMuted); font-size: clamp(1.125rem, 2.4cqw, 1.4375rem); line-height: 1.5; text-wrap: pretty; }
.nv-article-by { display: flex; align-items: center; gap: 0.875rem; margin: 1.75rem 0 0; font-size: 0.9375rem; line-height: 1.4; }
.nv-article-by img { width: 2.75rem; height: 2.75rem; border-radius: 50%; object-fit: cover; }
.nv-article-by strong { display: block; }
.nv-article-by span { color: var(--novara-color-textMuted); }
.nv-article-cover { box-sizing: border-box; max-width: 82rem; margin: clamp(2rem, 5cqw, 3.5rem) auto 0; }
.nv-article-cover img { display: block; width: 100%; max-height: 42rem; aspect-ratio: 16 / 9; object-fit: cover; }
.nv-article-grid { display: grid; justify-content: center; box-sizing: border-box; padding: clamp(2rem, 6cqw, 4rem) var(--novara-gutter, 1.25rem) clamp(3.5rem, 9cqw, 7rem); }
.nv-article-side { display: none; }
.nv-article-body { min-width: 0; max-width: 40rem; font-size: 1.125rem; font-weight: 500; line-height: 1.75; }
.nv-article-body > * { margin: 0 0 1.5rem; }
.nv-article-body > :last-child { margin-bottom: 0; }
.nv-article-body p { text-wrap: pretty; }
.nv-article-body h3 { margin: 3rem 0 1rem; scroll-margin-top: 6rem; font: var(--novara-weight-title, 400) clamp(1.625rem, 4cqw, 2.125rem)/1.2 var(--novara-font-display); text-wrap: balance; }
.nv-article-body > h3:first-child { margin-top: 0; }
.nv-article-body a { color: var(--novara-color-accent); font-weight: 600; text-underline-offset: 0.2em; }
.nv-article-body a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-article-body :is(ul, ol) { display: grid; gap: 0.5rem; padding-left: 1.5rem; }
.nv-article-body li::marker { color: var(--novara-color-accent); font-weight: 700; }
.nv-article-body blockquote { margin: 2.75rem 0; font: var(--novara-weight-display, 300) clamp(1.625rem, 4.6cqw, 2.375rem)/1.25 var(--novara-font-display); text-wrap: balance; }
.nv-article-body blockquote footer { margin-top: 0.875rem; color: var(--novara-color-textMuted); font: 600 0.9375rem/1.4 var(--novara-font-body); }
.nv-article-body figure { margin: 2.75rem 0; }
.nv-article-body figure img { display: block; width: 100%; border-radius: var(--novara-radius-lg); }
.nv-article-body figcaption { margin-top: 0.625rem; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); line-height: 1.5; }
@container (min-width: 64rem) {
  .nv-article-head { max-width: 40rem; padding-right: 0; padding-left: 0; }
  .nv-article-title { margin-right: calc(-1 * min(14rem, (100cqw - 40rem) / 2 - var(--novara-gutter, 1.25rem))); }
  .nv-article-grid[data-side] { grid-template-columns: minmax(0, 1fr) 40rem minmax(0, 1fr); gap: clamp(2rem, 4cqw, 4rem); }
  .nv-article-side { display: block; justify-self: end; width: 100%; max-width: 14rem; }
  .nv-article .nv-article-side > * { position: sticky; top: 7rem; }
}
@container (min-width: 82rem) { .nv-article-cover img { border-radius: var(--novara-radius-lg); } }`;

const slug = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
/** Only addresses a reader could expect. Anything else stays as words. */
const safe = (href: string) => /^(https?:|mailto:|tel:|\/|#)/i.test(href);

/** Turns [words](/address) into a link and **words** into bold. Everything else stays as it is. */
export function richText(text: string) {
  return text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g).map((part, index) => {
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) return safe(link[2]!) ? <a key={index} href={link[2]}>{link[1]}</a> : link[1];
    return part.startsWith("**") && part.endsWith("**") && part.length > 4 ? <strong key={index}>{part.slice(2, -2)}</strong> : part;
  });
}

/** A whole article from plain data. On a wide screen the contents keep pace beside it. */
export function Article({ title, intro, author, date, image, body, contentsFrom = 3, locale = "en-GB", as: Heading = "h1" }: ArticleProps) {
  const parts = React.useMemo(() => {
    const used = new Map<string, number>();
    return body.flatMap((block, index) => {
      if (!block.heading) return [];
      // Plain words, so a link to one part can be shared. The second of two the same gets a number.
      const name = slug(block.heading) || "part";
      const count = (used.get(name) ?? 0) + 1;
      used.set(name, count);
      return [{ id: count > 1 ? `${name}-${count}` : name, label: block.heading, index }];
    });
  }, [body]);
  const side = contentsFrom > 0 && parts.length >= contentsFrom;
  return (
    <article className="nv-article">
      <style href="nv-article" precedence="novara">{css}</style>
      <header className="nv-article-head">
        <Heading className="nv-article-title">{title}</Heading>
        {intro ? <p className="nv-article-intro">{intro}</p> : null}
        {author || date ? (
          <div className="nv-article-by">
            {author?.photo ? <img src={author.photo} alt="" /> : null}
            <div>
              {author ? <strong>{author.name}</strong> : null}
              <span>{author?.role}{author?.role && date ? ", " : ""}{date ? <time dateTime={date}>{new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`))}</time> : null}</span>
            </div>
          </div>
        ) : null}
      </header>
      {image ? <div className="nv-article-cover"><img src={image.src} alt={image.alt} /></div> : null}
      <div className="nv-article-grid" data-side={side || undefined}>
        {side ? <div className="nv-article-side"><Contents items={parts} /></div> : null}
        <div className="nv-article-body">
          {body.map((block, index) => {
            if (block.heading) return <h3 key={index} id={parts.find((part) => part.index === index)!.id}>{block.heading}</h3>;
            if (block.quote) return <blockquote key={index}>{block.quote}{block.by ? <footer>{block.by}</footer> : null}</blockquote>;
            if (block.image) return <figure key={index}><img src={block.image.src} alt={block.image.alt} loading="lazy" />{block.by ? <figcaption>{block.by}</figcaption> : null}</figure>;
            if (block.list) {
              const List = block.ordered ? "ol" : "ul";
              return <List key={index}>{block.list.map((entry) => <li key={entry}>{richText(entry)}</li>)}</List>;
            }
            return block.text ? <p key={index}>{richText(block.text)}</p> : null;
          })}
        </div>
      </div>
    </article>
  );
}
