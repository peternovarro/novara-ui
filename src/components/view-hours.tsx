"use client";

import * as React from "react";

export interface ViewHoursProps {
  headline?: string;
  text?: string;
  /** The same view at different hours, in order, all taken from the same spot. hour is from 0 to 24. */
  views: readonly { src: string; alt: string; label: string; hour: number }[];
  /** Starts at whatever time it is now, in place of the first picture. */
  startNow?: boolean;
  locale?: string;
}

const css = `
.nv-hours { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-hours-head { display: grid; gap: 1rem; margin-bottom: clamp(1.5rem, 4cqw, 3rem); }
.nv-hours h2 { margin: 0; font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 4rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-hours-head p { max-width: 46ch; margin: 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-hours-view { position: relative; overflow: hidden; height: clamp(18rem, 58cqw, 42rem); border-radius: calc(var(--novara-radius-lg) + 6px); background: #0c1118; cursor: ew-resize; touch-action: pan-y; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.nv-hours-view img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: var(--seen); }
.nv-hours-view::after { content: ""; position: absolute; inset: 45% 0 0; background: linear-gradient(transparent, rgb(5 9 15 / 0.76)); pointer-events: none; }
.nv-hours-say { position: absolute; z-index: 1; inset: auto 0 3.75rem; padding: 0 clamp(1rem, 3cqw, 2rem); color: #fff; pointer-events: none; }
.nv-hours-say b { display: block; font: var(--novara-weight-display, 300) clamp(2.75rem, 9cqw, 6rem)/1 var(--novara-font-display); font-variant-numeric: tabular-nums lining-nums; letter-spacing: -0.02em; }
.nv-hours-say span { display: block; margin-top: 0.375rem; font-size: var(--novara-text-lg); font-weight: 600; line-height: 1.35; }
.nv-hours-line { position: absolute; z-index: 1; inset: auto clamp(1rem, 3cqw, 2rem) 1.5rem; height: 1.25rem; color: #fff; pointer-events: none; }
.nv-hours-line::before { content: ""; position: absolute; inset: calc(50% - 1px) 0 auto; height: 2px; border-radius: 1px; background: rgb(255 255 255 / 0.42); }
.nv-hours-line i { position: absolute; top: calc(50% - 0.25rem); left: calc(var(--x) * 100%); width: 2px; height: 0.5rem; margin-left: -1px; background: #fff; }
.nv-hours-line u { position: absolute; top: 0; left: calc(var(--x) * 100%); width: 1.25rem; height: 1.25rem; margin-left: -0.625rem; border-radius: 50%; background: #fff; box-shadow: 0 2px 10px rgb(0 0 0 / 0.5); transition: scale 260ms var(--novara-ease); }
.nv-hours-view:active u { scale: 1.3; }
.nv-hours-view input { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none; }
.nv-hours-view input:focus-visible ~ .nv-hours-line u { outline: 3px solid var(--novara-color-accent); outline-offset: 3px; }
@container (min-width: 50rem) { .nv-hours-head { grid-template-columns: 1fr 1fr; gap: 3rem; align-items: end; } }`;

/** One view through the day. Drag anywhere on it and the light changes from morning to night. */
export function ViewHours({ headline, text, views, startNow = false, locale = "en-GB" }: ViewHoursProps) {
  const first = views[0]!.hour;
  const last = views[views.length - 1]!.hour;
  const [at, setAt] = React.useState(first);
  const touched = React.useRef(false);
  const root = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const limit = (hour: number) => Math.min(last, Math.max(first, hour));

  React.useEffect(() => {
    const now = new Date();
    const goal = startNow ? limit(now.getHours() + now.getMinutes() / 60) : first;
    if (startNow) setAt(goal);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    // Goes through the whole day once, the first time it is seen, to show what it does.
    let frame = 0;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      watch.disconnect();
      const began = performance.now();
      const step = (time: number) => {
        const t = Math.min(1, (time - began) / 3600);
        if (touched.current) return;
        // There and back, slow at both ends.
        setAt(goal + ((goal - first > last - goal ? first : last) - goal) * (0.5 - 0.5 * Math.cos(t * Math.PI * 2)));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    watch.observe(root.current!);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
    // Only once.
  }, []);

  const go = (hour: number) => {
    touched.current = true;
    setAt(limit(hour));
  };
  // Safari only lets a finger drag a range input by its thumb, so the whole picture takes the drag instead.
  const drag = (event: React.PointerEvent<HTMLDivElement>) => {
    const line = event.currentTarget.querySelector(".nv-hours-line")!.getBoundingClientRect();
    go(first + ((event.clientX - line.left) / line.width) * (last - first));
  };
  const nextAt = Math.max(1, views.findIndex((view) => view.hour >= at));
  const [from, to] = [views[nextAt - 1]!, views[nextAt] ?? views[nextAt - 1]!];
  const share = to.hour === from.hour ? 0 : (at - from.hour) / (to.hour - from.hour);
  const minutes = Math.round((at * 60) / 5) * 5;
  const clock = new Intl.DateTimeFormat(locale, { timeZone: "UTC", hour: "numeric", minute: "2-digit" }).format(new Date(minutes * 60000));
  const label = (share < 0.5 ? from : to).label;
  const x = (hour: number) => ({ "--x": last === first ? 0 : (hour - first) / (last - first) }) as React.CSSProperties;
  return (
    <section className="nv-hours" aria-label={headline ?? "The view through the day"}>
      <style href="nv-view-hours" precedence="novara">{css}</style>
      {headline || text ? <div className="nv-hours-head">{headline ? <h2>{headline}</h2> : null}{text ? <p>{text}</p> : null}</div> : null}
      <div
        ref={root}
        className="nv-hours-view"
        onPointerDown={(event) => {
          if (event.button) return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          drag(event);
        }}
        onPointerMove={(event) => event.buttons & 1 ? drag(event) : undefined}
        onPointerUp={() => input.current?.focus({ preventScroll: true })}
      >
        {views.map((view, index) => {
          // The later picture fades in over the earlier one, which stays solid beneath it.
          const seen = index < nextAt - 1 ? 0 : index === nextAt - 1 ? 1 : index === nextAt ? share : 0;
          return <img key={view.src} src={view.src} alt={view.label === label ? view.alt : ""} draggable={false} style={{ "--seen": seen } as React.CSSProperties} />;
        })}
        <input ref={input} type="range" min={first} max={last} step={0.25} value={at} aria-label="Time of day" aria-valuetext={`${clock}, ${label}`} onChange={(event) => go(Number(event.target.value))} />
        <div className="nv-hours-say" aria-hidden="true"><b>{clock}</b><span>{label}</span></div>
        <div className="nv-hours-line" aria-hidden="true">{views.map((view) => <i key={view.hour} style={x(view.hour)} />)}<u style={x(at)} /></div>
      </div>
    </section>
  );
}
