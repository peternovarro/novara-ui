"use client";

import * as React from "react";

const DECK = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-&";
/** Longest run of flips for one letter, so a change never drags on. */
const MAX_FLIPS = 14;

export interface SplitFlapProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Change this and the board flips to it. Letters show as capitals. */
  value: string;
  /** Fixed number of tiles. Shorter values are padded with blanks. */
  length?: number;
  /** Milliseconds per flip. */
  speed?: number;
  /** Milliseconds each tile waits after the one on its left. */
  stagger?: number;
}

const css = `
.nv-flap { display: inline-flex; gap: 0.07em; font: 500 2rem/1 var(--novara-font-body); font-variant-numeric: tabular-nums; color: var(--novara-color-text); }
.nv-flap-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.nv-flap-tile { --tile: color-mix(in oklab, var(--novara-color-surface) 88%, var(--novara-color-text)); position: relative; width: 0.86em; height: 1.36em; perspective: 4em; }
.nv-flap-half { position: absolute; left: 0; right: 0; height: calc(50% - 0.5px); overflow: hidden; background: var(--tile); text-align: center; backface-visibility: hidden; }
.nv-flap-half span { position: absolute; left: 0; right: 0; height: 1.36em; line-height: 1.36em; }
.nv-flap-half[data-half="top"] { top: 0; border-radius: 0.1em 0.1em 0 0; }
.nv-flap-half[data-half="top"] span { top: 0; }
.nv-flap-half[data-half="bottom"] { bottom: 0; border-radius: 0 0 0.1em 0.1em; background: color-mix(in oklab, var(--tile) 94%, black); }
.nv-flap-half[data-half="bottom"] span { bottom: 0; }
.nv-flap-half[data-leaf="falling"] { transform-origin: 50% 100%; animation: nv-flap-fall calc(var(--speed) * 0.5) ease-in forwards; }
.nv-flap-half[data-leaf="landing"] { transform-origin: 50% 0; animation: nv-flap-land calc(var(--speed) * 0.5) calc(var(--speed) * 0.5) ease-out both; }
@keyframes nv-flap-fall { to { transform: rotateX(-90deg); } }
@keyframes nv-flap-land { from { transform: rotateX(90deg); } to { transform: none; } }`;

function Half({ half, leaf, char }: { half: "top" | "bottom"; leaf?: "falling" | "landing"; char: string }) {
  return <span className="nv-flap-half" data-half={half} data-leaf={leaf}><span>{char}</span></span>;
}

function Tile({ target, delay, speed }: { target: string; delay: number; speed: number }) {
  const [flip, setFlip] = React.useState({ from: target, to: target, count: 0 });
  const shown = React.useRef(target);

  React.useEffect(() => {
    if (shown.current === target) return;
    const show = (char: string) => {
      const from = shown.current;
      shown.current = char;
      setFlip((last) => ({ from, to: char, count: last.count + 1 }));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = target;
      setFlip({ from: target, to: target, count: 0 });
      return;
    }
    const end = DECK.indexOf(target);
    let at = DECK.indexOf(shown.current);
    // Like the real thing, a tile can only turn forwards through its deck.
    const distance = (end - at + DECK.length) % DECK.length;
    if (distance > MAX_FLIPS) at = (end - MAX_FLIPS + DECK.length) % DECK.length;

    let ticker = 0;
    const wait = window.setTimeout(() => {
      if (end < 0) return show(target);
      ticker = window.setInterval(() => {
        at = (at + 1) % DECK.length;
        show(DECK[at]!);
        if (at === end) window.clearInterval(ticker);
      }, speed);
    }, delay);
    return () => {
      window.clearTimeout(wait);
      window.clearInterval(ticker);
    };
  }, [target, delay, speed]);

  return (
    <span className="nv-flap-tile">
      <Half half="top" char={flip.to} />
      <Half half="bottom" char={flip.from} />
      {flip.count > 0 ? (
        <React.Fragment key={flip.count}>
          <Half half="top" leaf="falling" char={flip.from} />
          <Half half="bottom" leaf="landing" char={flip.to} />
        </React.Fragment>
      ) : null}
    </span>
  );
}

export function SplitFlap({ value, length = value.length, speed = 70, stagger = 35, className = "", style, ...rest }: SplitFlapProps) {
  const tiles = value.toUpperCase().padEnd(length).slice(0, length).split("");
  return (
    <span {...rest} className={`nv-flap ${className}`} style={{ ...style, "--speed": `${speed}ms` } as React.CSSProperties}>
      <style href="nv-split-flap" precedence="novara">{css}</style>
      <span className="nv-flap-sr">{value}</span>
      <span aria-hidden="true" style={{ display: "contents" }}>
        {tiles.map((char, index) => <Tile key={index} target={char} delay={index * stagger} speed={speed} />)}
      </span>
    </span>
  );
}
