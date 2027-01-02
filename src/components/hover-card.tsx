"use client";

import * as React from "react";
import { PopPanel } from "./popover";

export interface HoverCardProps {
  href: string;
  /** The words of the link. */
  children: React.ReactNode;
  title: string;
  text?: string;
  image?: { src: string; alt: string };
  /** Small words at the bottom, such as a date or a price. */
  note?: string;
  /** Your router's link component. */
  linkAs?: React.ElementType;
  /** Milliseconds of hovering before it opens. The keyboard opens it at once. */
  delay?: number;
  className?: string;
}

const css = `
.nv-hover a { color: inherit; font-weight: 600; text-decoration: underline; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.22em; }
.nv-hover a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 3px; border-radius: 2px; }
.nv-pop.nv-hover-card { width: 18rem; max-width: calc(100vw - 1rem); padding: 0.5rem; }
.nv-hover-card img { display: block; width: 100%; aspect-ratio: 16 / 10; border-radius: var(--novara-radius-md); object-fit: cover; }
.nv-hover-card div { padding: 0.75rem 0.625rem 0.5rem; }
.nv-hover-card strong { display: block; font: var(--novara-weight-title, 400) 1.25rem/1.25 var(--novara-font-display); text-wrap: balance; }
.nv-hover-card p { margin: 0.375rem 0 0; color: var(--novara-color-textMuted); font-size: 0.9375rem; line-height: 1.5; }
.nv-hover-card small { display: block; margin-top: 0.625rem; font-size: var(--novara-text-sm); font-weight: 700; }`;

/** A link that shows where it goes before you follow it. On a phone it is simply a link. */
export function HoverCard({ href, children, title, text, image, note, linkAs: Link = "a", delay = 280, className = "" }: HoverCardProps) {
  const [open, setOpen] = React.useState(false);
  const host = React.useRef<HTMLSpanElement>(null);
  const timer = React.useRef(0);
  const id = React.useId();
  const soon = (next: boolean, wait: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), wait);
  };
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <span
      ref={host}
      className={`nv-hover ${className}`}
      onPointerEnter={(event) => event.pointerType === "mouse" && soon(true, delay)}
      // Long enough to cross the gap onto the card, for anyone who wants to read it or select from it.
      onPointerLeave={(event) => event.pointerType === "mouse" && soon(false, 160)}
      onFocus={(event) => event.target.matches(":focus-visible") && soon(true, 0)}
      onBlur={() => soon(false, 0)}
    >
      <style href="nv-hover-card" precedence="novara">{css}</style>
      <Link href={href} aria-describedby={open ? id : undefined}>{children}</Link>
      {open ? (
        <PopPanel id={id} anchor={host} role="tooltip" className="nv-hover-card" onClose={() => soon(false, 0)}>
          {image ? <img {...image} /> : null}
          <div>
            <strong>{title}</strong>
            {text ? <p>{text}</p> : null}
            {note ? <small>{note}</small> : null}
          </div>
        </PopPanel>
      ) : null}
    </span>
  );
}
