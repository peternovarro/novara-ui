"use client";

import * as React from "react";

export interface RouteStepsProps {
  headline?: string;
  /** Three to five read best. */
  steps: readonly { title: string; text: string; /** A few words beside the stop, such as how long it takes. */ note?: string }[];
}

const css = `
.nv-route { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-route-title { max-width: 18ch; margin: 0 0 2.5rem; font: var(--novara-weight-display, 300) clamp(2rem, 5.5cqw, 3.5rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-route-map { position: relative; }
.nv-route-map > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.nv-route-map path { fill: none; stroke-width: 3; stroke-linecap: round; }
.nv-route-map path:first-child { stroke: var(--novara-color-borderStrong); stroke-width: 2; stroke-dasharray: 1 9; }
.nv-route-map path:last-child { stroke: var(--novara-color-accent); stroke-dasharray: 1 1.01; stroke-dashoffset: calc(1 - var(--p, 1)); }
.nv-route-list { position: relative; display: grid; gap: 2.5rem; margin: 0; padding: 0; list-style: none; }
.nv-route-stop { display: grid; grid-template-columns: 4.75rem 1fr; align-items: start; }
.nv-route-stop > i { box-sizing: border-box; width: 1.375rem; height: 1.375rem; margin: 0.25rem 0 0 0.125rem; border: 3px solid var(--novara-color-borderStrong); border-radius: 50%; background: var(--novara-color-bg); transition: border-color 320ms, background-color 320ms, box-shadow 420ms; }
.nv-route-stop:nth-child(even) > i { margin-left: 2.25rem; }
.nv-route-stop[data-on] > i { border-color: var(--novara-color-accent); background: var(--novara-color-accent); box-shadow: inset 0 0 0 3px var(--novara-color-bg); }
.nv-route-stop h3 { margin: 0; font: var(--novara-weight-title, 400) 1.5rem/1.25 var(--novara-font-display); }
.nv-route-stop p { max-width: 44ch; margin: 0.375rem 0 0; color: var(--novara-color-textMuted); line-height: 1.6; }
.nv-route-stop small { display: inline-block; margin-top: 0.625rem; color: var(--novara-color-accent); font-size: var(--novara-text-sm); font-weight: 700; }
@container (min-width: 52rem) {
  .nv-route-list { grid-auto-columns: minmax(0, 1fr); grid-auto-flow: column; gap: clamp(1.5rem, 4cqw, 3.5rem); }
  .nv-route-stop { grid-template-columns: 1fr; grid-template-rows: 7rem auto; }
  .nv-route-stop > i { margin: 0.5rem 0 0; }
  .nv-route-stop:nth-child(even) > i { margin: 4rem 0 0; }
}
@media (prefers-reduced-motion: reduce) { .nv-route-stop > i { transition: none; } }`;

/** How it works, drawn as a route. The line sails from stop to stop as the page scrolls. */
export function RouteSteps({ headline, steps }: RouteStepsProps) {
  const map = React.useRef<HTMLDivElement>(null);
  const [path, setPath] = React.useState("");
  const [reached, setReached] = React.useState(steps.length);

  React.useEffect(() => {
    const element = map.current!;
    const list = element.querySelector("ol")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let queued = 0;
    let stops: { x: number; y: number }[] = [];
    let across = false;
    const plot = () => {
      stops = [...list.children].map((stop) => {
        const dot = stop.firstElementChild as HTMLElement;
        return { x: dot.offsetLeft + dot.offsetWidth / 2, y: dot.offsetTop + dot.offsetHeight / 2 };
      });
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (!first || !last) return;
      across = last.x - first.x > 200;
      // Half way to the next stop is where the line turns, which is what makes it swing like a boat.
      setPath(stops.reduce((line, { x, y }, index) => {
        const from = stops[index - 1];
        if (!from) return `M${x} ${y}`;
        return across ? `${line}C${(from.x + x) / 2} ${from.y} ${(from.x + x) / 2} ${y} ${x} ${y}` : `${line}C${from.x} ${(from.y + y) / 2} ${x} ${(from.y + y) / 2} ${x} ${y}`;
      }, ""));
      read();
    };
    const read = () => {
      queued = 0;
      if (still) return;
      const box = element.getBoundingClientRect();
      // Down a phone the line keeps pace with the page. Across a wide screen it runs while the section rises into view.
      const p = across ? (window.innerHeight * 0.92 - box.top) / (window.innerHeight * 0.5) : (window.innerHeight * 0.7 - box.top) / box.height;
      const now = Math.min(1, Math.max(0, p));
      element.style.setProperty("--p", String(now));
      const first = stops[0]!;
      const last = stops[stops.length - 1]!;
      const along = ({ x, y }: { x: number; y: number }) => (across ? (x - first.x) / (last.x - first.x || 1) : (y - first.y) / (last.y - first.y || 1));
      setReached(stops.filter((stop) => along(stop) <= now + 0.01).length);
    };
    const queue = () => (queued ||= requestAnimationFrame(read));
    const resize = new ResizeObserver(plot);
    plot();
    resize.observe(list);
    window.addEventListener("scroll", queue, { passive: true, capture: true });
    return () => {
      cancelAnimationFrame(queued);
      resize.disconnect();
      window.removeEventListener("scroll", queue, { capture: true });
    };
  }, [steps.length]);

  return (
    <section className="nv-route" aria-label={headline}>
      <style href="nv-route-steps" precedence="novara">{css}</style>
      {headline ? <h2 className="nv-route-title">{headline}</h2> : null}
      <div ref={map} className="nv-route-map">
        {path ? <svg aria-hidden="true"><path d={path} /><path d={path} pathLength={1} /></svg> : null}
        <ol className="nv-route-list">
          {steps.map((step, index) => (
            <li key={step.title} className="nv-route-stop" data-on={index < reached || undefined}>
              <i aria-hidden="true" />
              <div><h3>{step.title}</h3><p>{step.text}</p>{step.note ? <small>{step.note}</small> : null}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
