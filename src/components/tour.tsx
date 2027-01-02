"use client";

import * as React from "react";

export interface TourStep {
  /** What to light up, as a CSS selector such as #basket. Leave it out to speak to the whole page. */
  target?: string;
  title: string;
  text: string;
}

export interface TourProps {
  /** Three to five is plenty. Any whose target is not on the page is skipped. */
  steps: readonly TourStep[];
  open: boolean;
  /** Runs with true when they reached the end, and false when they left early. */
  onClose: (finished: boolean) => void;
  doneLabel?: string;
}

const css = `
.nv-tour { position: fixed; z-index: 120; inset: 0; width: 100%; max-width: none; height: 100%; max-height: none; margin: 0; padding: 0; border: 0; overflow: hidden; background: none; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-tour-hole { position: absolute; top: 0; left: 0; border-radius: calc(var(--novara-radius-lg) + 4px); box-shadow: 0 0 0 2px var(--novara-color-accent), 0 0 0 200vmax rgb(4 7 12 / 0.68); pointer-events: none; }
.nv-tour-card { position: absolute; top: 0; left: 0; box-sizing: border-box; width: min(21rem, calc(100vw - 1.5rem)); padding: 1.25rem; border: 1px solid var(--novara-color-borderStrong); border-radius: calc(var(--novara-radius-lg) + 6px); background: var(--novara-color-surface); box-shadow: 0 30px 60px -24px rgb(0 0 0 / 0.8); }
.nv-tour-words { animation: nv-tour-in 380ms var(--novara-ease); }
.nv-tour h2 { margin: 0; font: var(--novara-weight-title, 400) 1.5rem/1.2 var(--novara-font-display); text-wrap: balance; }
.nv-tour p { margin: 0.5rem 0 0; color: var(--novara-color-textMuted); font-weight: 500; line-height: 1.55; text-wrap: pretty; }
.nv-tour-foot { display: flex; align-items: center; gap: 0.375rem; margin-top: 1.125rem; }
.nv-tour-dots { display: flex; gap: 0.3125rem; margin-right: auto; }
.nv-tour-dots i { width: 0.4375rem; height: 0.4375rem; border-radius: 0.25rem; background: color-mix(in oklab, currentColor 26%, transparent); transition: width 320ms var(--novara-ease), background-color 200ms; }
.nv-tour-dots i[data-on] { width: 1.25rem; background: var(--novara-color-accent); }
.nv-tour button { min-height: 2.75rem; padding: 0 0.875rem; border: 0; border-radius: var(--novara-radius-md); background: none; color: inherit; font: 700 var(--novara-text-base)/1 var(--novara-font-body); cursor: pointer; }
.nv-tour button:hover { background: color-mix(in oklab, currentColor 10%, transparent); }
.nv-tour button[data-main] { padding: 0 1.125rem; background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-tour button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-tour-skip { position: absolute; top: 0.375rem; right: 0.375rem; display: grid; place-items: center; width: 2.75rem; padding: 0 !important; }
.nv-tour h2 { padding-right: 2rem; }
@keyframes nv-tour-in { from { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) { .nv-tour-words { animation: none; } .nv-tour-dots i { transition: none; } }`;

/** Shows somebody round. The page goes dark except for the part being talked about, and the light moves from one to the next. */
export function Tour({ steps, open, onClose, doneLabel = "Done" }: TourProps) {
  return open ? <Round steps={steps} onClose={onClose} doneLabel={doneLabel} /> : null;
}

function Round({ steps, onClose, doneLabel }: Omit<TourProps, "open">) {
  const [list, setList] = React.useState<readonly TourStep[]>([]);
  const [at, setAt] = React.useState(0);
  const root = React.useRef<HTMLDivElement>(null);
  const hole = React.useRef<HTMLDivElement>(null);
  const card = React.useRef<HTMLDivElement>(null);
  const main = React.useRef<HTMLButtonElement>(null);
  const id = React.useId();
  const step = list[at];

  React.useLayoutEffect(() => {
    const found = steps.filter(({ target }) => {
      const element = target ? document.querySelector<HTMLElement>(target) : null;
      return !target || (element && element.checkVisibility?.() !== false);
    });
    setList(found);
    if (!found.length) onClose(false);
    // The steps are looked up once, when the tour opens.
  }, []);

  React.useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    return () => before?.focus?.({ preventScroll: true });
  }, []);

  const ready = !!step;
  React.useLayoutEffect(() => {
    // The top layer, so it is above any dialog or sticky header.
    if (!ready || !root.current?.showPopover) return;
    root.current.popover = "manual";
    root.current.showPopover();
  }, [ready]);

  React.useEffect(() => {
    if (!step) return;
    main.current?.focus({ preventScroll: true });
    const target = step.target ? document.querySelector<HTMLElement>(step.target) : null;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const tall = target ? target.offsetHeight > window.innerHeight * 0.5 : false;
    target?.scrollIntoView?.({ block: tall ? "start" : "center", behavior: still ? "auto" : "smooth" });
    const began = performance.now();
    let frame = 0;
    let now: number[] | null = hole.current!.dataset.at ? hole.current!.dataset.at.split(",").map(Number) : null;
    // Follows the target every frame, because the page may still be scrolling or settling.
    const follow = () => {
      const wide = document.documentElement.clientWidth;
      const high = window.innerHeight;
      const box = target?.getBoundingClientRect();
      const want = box ? [Math.max(4, box.left - 8), Math.max(4, box.top - 8), Math.min(wide - 4, box.right + 8), Math.min(high - 4, box.bottom + 8)] : [wide / 2, high / 2, wide / 2, high / 2];
      const ease = still || !now || performance.now() - began > 900 ? 1 : 0.2;
      now = want.map((edge, index) => (now ? now[index]! + (edge - now[index]!) * ease : edge));
      const [left, top, right, bottom] = now as [number, number, number, number];
      const light = hole.current!;
      light.dataset.at = now.join(",");
      light.style.transform = `translate(${left}px, ${top}px)`;
      light.style.width = `${Math.max(0, right - left)}px`;
      light.style.height = `${Math.max(0, bottom - top)}px`;
      const { offsetWidth: w, offsetHeight: h } = card.current!;
      const [, goalTop, , goalBottom] = want as [number, number, number, number];
      const y = !box ? (high - h) / 2 : goalBottom + h + 24 < high ? bottom + 12 : goalTop - h - 24 > 0 ? top - h - 12 : high - h - 12;
      const x = Math.max(12, Math.min((left + right - w) / 2, wide - w - 12));
      card.current!.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [step]);

  if (!step) return null;
  const last = at === list.length - 1;
  const go = (to: number) => (to >= list.length ? onClose(true) : to >= 0 && setAt(to));
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") onClose(false);
    else if (event.key === "ArrowRight" && !last) go(at + 1);
    else if (event.key === "ArrowLeft") go(at - 1);
    else if (event.key === "Tab") {
      // Focus goes round inside the card until they are finished.
      const all = [...card.current!.querySelectorAll("button")];
      const next = all.indexOf(document.activeElement as HTMLButtonElement) + (event.shiftKey ? -1 : 1);
      all[(next + all.length) % all.length]!.focus();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };
  return (
    <div ref={root} className="nv-tour" onKeyDown={onKeyDown}>
      <style href="nv-tour" precedence="novara">{css}</style>
      <div ref={hole} className="nv-tour-hole" />
      <div ref={card} className="nv-tour-card" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} aria-describedby={`${id}-text`}>
        <div key={at} className="nv-tour-words" aria-live="polite">
          <h2 id={`${id}-title`}>{step.title}</h2>
          <p id={`${id}-text`}>{step.text}</p>
        </div>
        <div className="nv-tour-foot">
          <span className="nv-tour-dots" role="img" aria-label={`Step ${at + 1} of ${list.length}`}>{list.map((entry, index) => <i key={entry.title} data-on={index === at || undefined} />)}</span>
          {at ? <button type="button" onClick={() => go(at - 1)}>Back</button> : null}
          <button ref={main} type="button" data-main onClick={() => go(at + 1)}>{last ? doneLabel : "Next"}</button>
        </div>
        <button type="button" className="nv-tour-skip" aria-label="Leave the tour" onClick={() => onClose(false)}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
        </button>
      </div>
    </div>
  );
}
