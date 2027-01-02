"use client";

import * as React from "react";

export interface FooterHorizonProps {
  brand: string;
  text?: string;
  columns?: readonly { title: string; links: readonly { label: string; href: string }[] }[];
  legal?: React.ReactNode;
  /** Holds it at one time of day, from 0 to 24. Left out, it follows the visitor's own clock. */
  hour?: number;
}

const css = `
.nv-horizon { container-type: inline-size; width: 100%; overflow: hidden; background: var(--near); color: #eef4f1; font-family: var(--novara-font-body); }
.nv-horizon-sky { position: relative; height: clamp(15rem, 34cqw, 27rem); overflow: hidden; background: linear-gradient(var(--top), var(--low) 82%); }
.nv-horizon-sky svg { position: absolute; bottom: -1px; left: 50%; width: max(100%, 60rem); height: auto; transform: translateX(-50%); }
.nv-horizon-orb { position: absolute; left: calc(var(--across) * 100%); top: calc(var(--down) * 100%); width: clamp(3rem, 6cqw, 5rem); aspect-ratio: 1; margin: calc(clamp(3rem, 6cqw, 5rem) / -2); border-radius: 50%; background: var(--orb); box-shadow: 0 0 5rem 1.5rem var(--glow); }
/* A bite taken out of the moon. */
.nv-horizon-orb[data-moon] { background: radial-gradient(circle at 30% 38%, transparent 52%, var(--orb) 54%); box-shadow: none; filter: drop-shadow(0 0 1.25rem var(--glow)); }
.nv-horizon-stars { position: absolute; inset: 0; opacity: var(--stars); background: radial-gradient(1.5px 1.5px at 12% 22%, #fff, transparent), radial-gradient(1px 1px at 27% 48%, #fff, transparent), radial-gradient(1.5px 1.5px at 38% 14%, #fff, transparent), radial-gradient(1px 1px at 46% 36%, #fff, transparent), radial-gradient(2px 2px at 58% 20%, #fff, transparent), radial-gradient(1px 1px at 66% 42%, #fff, transparent), radial-gradient(1.5px 1.5px at 74% 12%, #fff, transparent), radial-gradient(1px 1px at 83% 34%, #fff, transparent), radial-gradient(1.5px 1.5px at 91% 24%, #fff, transparent), radial-gradient(1px 1px at 5% 44%, #fff, transparent), radial-gradient(1px 1px at 19% 8%, #fff, transparent), radial-gradient(1px 1px at 97% 8%, #fff, transparent); }
.nv-horizon-birds { animation: nv-horizon-birds 46s linear infinite; }
.nv-horizon-smoke { animation: nv-horizon-smoke 7s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }
.nv-horizon-body { display: grid; gap: 2.5rem clamp(2rem, 6cqw, 6rem); padding: 2.25rem var(--novara-gutter, 1.25rem) 2rem; }
.nv-horizon-brand { margin: 0; font: var(--novara-weight-display, 300) clamp(2.25rem, 6cqw, 3.75rem)/1.05 var(--novara-font-display); text-wrap: balance; }
.nv-horizon-text { max-width: 34ch; margin: 0.875rem 0 0; font-weight: 500; line-height: 1.6; opacity: 0.86; text-wrap: pretty; }
.nv-horizon-columns { display: grid; grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr)); gap: 1.75rem 1.5rem; }
.nv-horizon-columns p { margin: 0 0 0.25rem; font-size: var(--novara-text-sm); font-weight: 600; opacity: 0.78; }
.nv-horizon-columns ul { margin: 0; padding: 0; list-style: none; }
.nv-horizon-columns a { display: inline-flex; align-items: center; min-height: 2.5rem; color: inherit; font-weight: 700; text-decoration: underline transparent 2px; text-underline-offset: 0.3em; transition: text-decoration-color 200ms; }
.nv-horizon-columns a:hover { text-decoration-color: currentColor; }
.nv-horizon a:focus-visible { outline: 2px solid #ffdc8a; outline-offset: 3px; }
.nv-horizon-legal { padding: 1rem var(--novara-gutter, 1.25rem) calc(1.25rem + env(safe-area-inset-bottom, 0px)); font-size: var(--novara-text-sm); font-weight: 500; line-height: 1.5; opacity: 0.8; }
@container (min-width: 50rem) { .nv-horizon-body { grid-template-columns: 2fr 3fr; padding-top: 3rem; } }
@keyframes nv-horizon-birds { from { transform: translateX(-160px); } to { transform: translateX(1100px); } }
@keyframes nv-horizon-smoke { from { transform: skewX(-7deg); } to { transform: skewX(9deg) scaleY(1.08); } }
@media (prefers-reduced-motion: reduce) { .nv-horizon * { animation: none !important; transition: none !important; } .nv-horizon-birds { transform: translateX(520px); } }`;

/** What the colours are at each hour: top of the sky, bottom of the sky, and hills from the furthest to the nearest. */
const DAY: readonly (readonly [hour: number, ...colours: string[]])[] = [
  [0, "0a1022", "1a2743", "1b2940", "142032", "0c1620"],
  [4.5, "0d1530", "2b3659", "22304a", "17243a", "0d1822"],
  [6.5, "34477a", "f0a582", "6e6487", "3f4a66", "14232b"],
  [8.5, "5d9bd0", "f3dcc0", "86a2b8", "4f7686", "173038"],
  [12, "3f8dd0", "cfe6f2", "8db4c6", "4d8189", "18363a"],
  [16.5, "4a8cc6", "f2e0c0", "8fabb8", "4c7780", "17323a"],
  [19, "3e4b8c", "f59a66", "7d5f83", "46445f", "15222c"],
  [21, "141c40", "59436c", "2f3354", "1d2740", "0e1924"],
  [24, "0a1022", "1a2743", "1b2940", "142032", "0c1620"],
];
const mix = (one: string, two: string, share: number) => `rgb(${[0, 2, 4].map((at) => Math.round(parseInt(one.slice(at, at + 2), 16) * (1 - share) + parseInt(two.slice(at, at + 2), 16) * share)).join(" ")})`;

function paint(hour: number) {
  const next = Math.max(1, DAY.findIndex((entry) => entry[0] >= hour));
  const [from, ...one] = DAY[next - 1]!;
  const [to, ...two] = DAY[next]!;
  const [top, low, far, mid, near] = one.map((colour, index) => mix(colour, two[index]!, (hour - from) / (to - from)));
  const sun = hour >= 5.5 && hour <= 20.5;
  // Up at one side, over the top and down at the other. The moon does the same through the night.
  const along = sun ? (hour - 5.5) / 15 : ((hour + 3.5) % 24) / 9;
  const night = Math.min(1, Math.max(0, hour > 12 ? (hour - 19.5) / 1.75 : (6 - hour) / 1.5));
  return {
    night: hour < 7 || hour > 18,
    day: hour > 8 && hour < 18,
    moon: !sun,
    style: {
      "--top": top, "--low": low, "--far": far, "--mid": mid, "--near": near, "--stars": night, "--across": 0.1 + along * 0.8, "--down": 0.66 - Math.sin(Math.min(1, along) * Math.PI) * 0.46,
      "--orb": sun ? (hour < 8 || hour > 17.5 ? "#ffd9a0" : "#fff6da") : "#eef2ff", "--glow": sun ? "rgb(255 214 150 / 0.5)" : "rgb(200 214 255 / 0.35)",
    } as React.CSSProperties,
  };
}

/** Ends the page on a view of the hills, at whatever time it is where the visitor is. Lamps are lit after dark. */
export function FooterHorizon({ brand, text, columns = [], legal, hour }: FooterHorizonProps) {
  // Dusk until the visitor's own clock is known, because the server's is no use.
  const [now, setNow] = React.useState(19);
  React.useEffect(() => {
    const read = () => setNow(new Date().getHours() + new Date().getMinutes() / 60);
    read();
    const timer = window.setInterval(read, 300000);
    return () => window.clearInterval(timer);
  }, []);
  const { night, day, moon, style } = paint(Math.min(24, Math.max(0, hour ?? now)));
  const lamp = night ? "#ffd27a" : "#22343b";
  return (
    <footer className="nv-horizon" style={style}>
      <style href="nv-footer-horizon" precedence="novara">{css}</style>
      <div className="nv-horizon-sky" aria-hidden="true">
        <div className="nv-horizon-stars" />
        <div className="nv-horizon-orb" data-moon={moon || undefined} />
        <svg viewBox="0 0 960 250" fill="none">
          {day ? <g className="nv-horizon-birds" stroke="#22343b" strokeWidth="1.6" strokeLinecap="round"><path d="M0 52q6-7 11 0q5-7 11 0M30 66q5-6 9 0q4-6 9 0M54 46q4-5 7 0q3-5 7 0" /></g> : null}
          <path fill="var(--far)" d="M0 148C60 120 110 92 168 104s82 40 138 24 84-62 146-54 74 52 132 52 92-44 156-34 92 46 142 38 54-22 78-26v146H0z" />
          <path fill="var(--mid)" d="M0 190c74-34 140-38 214-16s112 22 190 2 126-44 214-30 120 40 188 34 108-28 154-36v106H0z" />
          <g className="nv-horizon-smoke" stroke="#dfe7ea" strokeOpacity="0.34" strokeWidth="3.5" strokeLinecap="round"><path d="M577 173c-6-9 7-14 1-24s7-14 2-24" /></g>
          <g fill="var(--near)"><path d="M536 222v-26l26-17 26 17v26zM573 189v-15h8v20z" /><path d="M70 236l11-34 11 34zM90 238l14-46 14 46zM116 238l10-30 10 30zM322 224l9-30 9 30zM338 224l12-42 12 42zM792 222l12-38 12 38zM812 220l9-28 9 28zM736 224l8-26 8 26z" /></g>
          <g fill={lamp}><rect x="546" y="203" width="8" height="9" rx="1" /><rect x="568" y="203" width="8" height="9" rx="1" /></g>
          <path fill="var(--near)" d="M0 228c110-22 236-26 356-12s216 14 320-2 200-14 284 4v34H0z" />
        </svg>
      </div>
      <div className="nv-horizon-body">
        <div>
          <p className="nv-horizon-brand">{brand}</p>
          {text ? <p className="nv-horizon-text">{text}</p> : null}
        </div>
        {columns.length ? <div className="nv-horizon-columns">{columns.map((column) => <nav key={column.title} aria-label={column.title}><p>{column.title}</p><ul>{column.links.map((link) => <li key={link.label}><a href={link.href}>{link.label}</a></li>)}</ul></nav>)}</div> : null}
      </div>
      {legal ? <div className="nv-horizon-legal">{legal}</div> : null}
    </footer>
  );
}
