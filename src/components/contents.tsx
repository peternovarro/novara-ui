"use client";

import * as React from "react";

export interface ContentsProps {
  /** Each id is the id of a heading or section on the page. */
  items: readonly { id: string; label: string; /** Sits under the one before it. */ sub?: boolean }[];
  label?: string;
  className?: string;
}

const css = `
.nv-toc { position: relative; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-toc > p { margin: 0 0 0.5rem; font-size: var(--novara-text-sm); font-weight: 700; }
.nv-toc ul { position: relative; margin: 0; padding: 0; border-left: 1px solid var(--novara-color-border); list-style: none; }
.nv-toc a { display: block; padding: 0.4375rem 0 0.4375rem 1rem; color: var(--novara-color-textMuted); font-size: 0.9375rem; font-weight: 500; line-height: 1.35; text-decoration: none; transition: color 220ms; }
.nv-toc [data-sub] a { padding-left: 2rem; }
.nv-toc a:hover, .nv-toc a[aria-current] { color: var(--novara-color-text); }
.nv-toc a:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 1px; }
.nv-toc ul::after { content: ""; position: absolute; top: 0; left: -2px; width: 3px; height: var(--h, 0px); border-radius: 2px; background: var(--novara-color-accent); transform: translateY(var(--y, 0px)); transition: transform 420ms var(--novara-ease), height 420ms var(--novara-ease); }
@media (prefers-reduced-motion: reduce) { .nv-toc a, .nv-toc ul::after { transition: none; } }`;

/** Contents that know where you are. The bar stretches over every part that is on screen. */
export function Contents({ items, label = "On this page", className = "" }: ContentsProps) {
  const list = React.useRef<HTMLUListElement>(null);
  const [span, setSpan] = React.useState<[number, number]>([0, 0]);

  React.useEffect(() => {
    let queued = 0;
    const read = () => {
      queued = 0;
      const tops = items.map(({ id }) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity);
      const reading = window.innerHeight * 0.3;
      let first = 0;
      tops.forEach((top, index) => { if (top <= reading) first = index; });
      let last = first;
      tops.forEach((top, index) => { if (index > first && top < window.innerHeight * 0.75) last = index; });
      setSpan((now) => (now[0] === first && now[1] === last ? now : [first, last]));
    };
    const queue = () => (queued ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", queue, { passive: true, capture: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", queue, { capture: true });
      window.removeEventListener("resize", queue);
    };
  }, [items]);
  React.useEffect(() => {
    const element = list.current!;
    const place = () => {
      const from = element.children[span[0]] as HTMLElement | undefined;
      const to = element.children[span[1]] as HTMLElement | undefined;
      if (!from || !to) return;
      element.style.setProperty("--y", `${from.offsetTop}px`);
      element.style.setProperty("--h", `${to.offsetTop + to.offsetHeight - from.offsetTop}px`);
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(element);
    return () => resize.disconnect();
  }, [span]);

  return (
    <nav className={`nv-toc ${className}`} aria-label={label}>
      <style href="nv-contents" precedence="novara">{css}</style>
      <p aria-hidden="true">{label}</p>
      <ul ref={list}>
        {items.map((item, index) => <li key={item.id} data-sub={item.sub || undefined}><a href={`#${item.id}`} aria-current={index === span[0] ? "location" : undefined}>{item.label}</a></li>)}
      </ul>
    </nav>
  );
}
