"use client";

import * as React from "react";

export type SignatureValue = { kind: "drawn"; svg: string } | { kind: "typed"; name: string };

export interface SignatureProps {
  label: string;
  /** Runs after every stroke or letter, and with null when it is empty again. */
  onValueChange?: (signature: SignatureValue | null) => void;
  /** Name used when the form is sent. Sends the drawing as SVG, or the typed name. */
  name?: string;
  /** Small words on the line, such as who is signing. */
  hint?: string;
  error?: string;
  className?: string;
}

const css = `
.nv-sign { container-type: inline-size; width: 100%; min-width: 0; max-width: 32rem; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-sign-top { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 2.75rem; }
.nv-sign-label { font-size: var(--novara-text-sm); font-weight: 600; }
.nv-sign button { min-height: 2.75rem; padding: 0 0.75rem; border: 0; border-radius: var(--novara-radius-sm); background: none; color: inherit; font: 600 var(--novara-text-sm)/1 var(--novara-font-body); text-decoration: underline; text-decoration-color: var(--novara-color-accent); text-decoration-thickness: 2px; text-underline-offset: 0.25em; cursor: pointer; }
.nv-sign-top button { flex: none; padding-right: 0; }
.nv-sign button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -2px; }
.nv-sign button:disabled { opacity: 0.4; cursor: default; }
.nv-sign-paper { position: relative; width: 100%; height: clamp(9.5rem, 37.5cqw, 12rem); overflow: hidden; box-sizing: border-box; border: 1px solid var(--novara-color-borderStrong); border-radius: calc(var(--novara-radius-md) + 4px); background: var(--novara-color-surface); }
.nv-sign-paper[data-wrong] { border-color: var(--novara-color-danger); }
.nv-sign-paper::after { content: ""; position: absolute; right: 7%; bottom: 27%; left: 7%; border-bottom: 1.5px solid var(--novara-color-borderStrong); pointer-events: none; }
.nv-sign-hint { position: absolute; bottom: 8%; left: 7%; right: 7%; margin: 0; overflow: hidden; color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); font-weight: 500; text-overflow: ellipsis; white-space: nowrap; pointer-events: none; }
.nv-sign-cross { position: absolute; bottom: 31%; left: 7%; width: 0.875rem; height: 0.875rem; color: var(--novara-color-textMuted); transition: opacity 200ms; pointer-events: none; }
.nv-sign-paper[data-used] .nv-sign-cross { opacity: 0; }
.nv-sign-pad { position: absolute; inset: 0; width: 100%; height: 100%; }
.nv-sign-pad { cursor: crosshair; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.nv-sign-type { position: absolute; inset: auto 7% 27%; box-sizing: border-box; width: 86%; height: 4.25rem; padding: 0 0 0 1.5rem; border: 0; outline: none; background: none; color: inherit; font: italic 400 clamp(1.5rem, 7.5cqw, 2.75rem)/1.4 "Snell Roundhand", "Segoe Script", "Bradley Hand", "Apple Chancery", "URW Chancery L", cursive; }
.nv-sign-paper:has(.nv-sign-type:focus-visible) { border-color: var(--novara-color-accent); box-shadow: 0 0 0 3px color-mix(in oklab, var(--novara-color-accent) 35%, transparent); }
.nv-sign-foot { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 2.75rem; }
.nv-sign-foot div { margin-left: -0.75rem; }
.nv-sign-error { margin: 0.375rem 0 0; color: var(--novara-color-danger); font-size: var(--novara-text-sm); font-weight: 600; }
@media (prefers-reduced-motion: reduce) { .nv-sign-cross { transition: none; } }`;

/** x, y and how thick the ink is there. The paper is 800 wide, whatever size it is on screen. */
type Dot = readonly [x: number, y: number, ink: number];
type Stroke = readonly Dot[];

const WIDE = 800;
const THICK = 8.5;
const THIN = 2.5;
const near = (value: number) => Math.round(value * 10) / 10;

/** Curves through the middle of each pair of points, gathered by thickness so there are few of them. */
function ink(stroke: Stroke): { d: string; width: number }[] {
  if (stroke.length === 1) return [{ d: `M${near(stroke[0]![0])} ${near(stroke[0]![1])}h0.1`, width: THICK }];
  const parts: { d: string; width: number }[] = [];
  let from: readonly [number, number] = [stroke[0]![0], stroke[0]![1]];
  for (let at = 1; at < stroke.length; at++) {
    const [x, y, thick] = stroke[at]!;
    const next = stroke[at + 1];
    const to: readonly [number, number] = next ? [(x + next[0]) / 2, (y + next[1]) / 2] : [x, y];
    const width = Math.round(thick * 2) / 2;
    const curve = `Q${near(x)} ${near(y)} ${near(to[0])} ${near(to[1])}`;
    const last = parts.at(-1);
    if (last?.width === width) last.d += curve;
    else parts.push({ d: `M${near(from[0])} ${near(from[1])}${curve}`, width });
    from = to;
  }
  return parts;
}

/** Sign with a finger, a pen or a mouse. The ink thins as you speed up, and anyone who cannot draw can type instead. */
export function Signature({ label, onValueChange, name, hint, error, className = "" }: SignatureProps) {
  const [strokes, setStrokes] = React.useState<readonly Stroke[]>([]);
  const [live, setLive] = React.useState<Stroke | null>(null);
  const [typing, setTyping] = React.useState(false);
  const [typed, setTyped] = React.useState("");
  const [tall, setTall] = React.useState(300);
  const pen = React.useRef<{ id: number; dots: Dot[]; time: number } | null>(null);
  const field = React.useRef<HTMLInputElement>(null);
  const pad = React.useRef<SVGSVGElement>(null);
  const id = React.useId();

  const write = (all: readonly Stroke[], height = tall) => {
    const paths = all.flatMap(ink).map(({ d, width }) => `<path d="${d}" stroke-width="${width}"/>`).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDE} ${Math.round(height)}" fill="none" stroke="#111" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  };
  const change = (all: readonly Stroke[], height?: number) => {
    setStrokes(all);
    onValueChange?.(all.length ? { kind: "drawn", svg: write(all, height) } : null);
  };
  const place = (event: { clientX: number; clientY: number }) => {
    const box = pad.current!.getBoundingClientRect();
    const scale = WIDE / (box.width || WIDE);
    return [(event.clientX - box.left) * scale, (event.clientY - box.top) * scale] as const;
  };
  const down = (event: React.PointerEvent<SVGSVGElement>) => {
    if (pen.current || event.button !== 0) return;
    // Stops the page scrolling, text being picked out and the keyboard staying up.
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width) setTall((box.height / box.width) * WIDE);
    pen.current = { id: event.pointerId, dots: [[...place(event), (THICK + THIN) / 2]], time: event.timeStamp };
    setLive([...pen.current.dots]);
  };
  const move = (event: React.PointerEvent<SVGSVGElement>) => {
    const held = pen.current;
    if (held?.id !== event.pointerId) return;
    const all = event.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const point of all.length ? all : [event.nativeEvent]) {
      const [x, y] = place(point);
      const last = held.dots.at(-1)!;
      const far = Math.hypot(x - last[0], y - last[1]);
      if (far < 2.5) continue;
      const speed = far / Math.max(1, point.timeStamp - held.time);
      // A real pen knows how hard it is pressed. Everything else goes by speed.
      const want = point.pointerType === "pen" && point.pressure > 0 ? THIN + (THICK - THIN) * point.pressure : Math.max(THIN, THICK - speed * 2.2);
      held.dots.push([x, y, last[2] + (want - last[2]) * 0.28]);
      held.time = point.timeStamp;
    }
    setLive([...held.dots]);
  };
  const up = (event: React.PointerEvent<SVGSVGElement>) => {
    const held = pen.current;
    if (held?.id !== event.pointerId) return;
    pen.current = null;
    setLive(null);
    const box = event.currentTarget.getBoundingClientRect();
    change([...strokes, held.dots], box.width ? (box.height / box.width) * WIDE : undefined);
  };
  const swap = () => {
    setTyping(!typing);
    change([]);
    setTyped("");
  };
  React.useEffect(() => {
    if (typing) field.current?.focus();
  }, [typing]);

  const drawn = live ? [...strokes, live] : strokes;
  return (
    <div className={`nv-sign ${className}`} role="group" aria-labelledby={`${id}-label`} aria-describedby={error ? `${id}-error` : undefined}>
      <style href="nv-signature" precedence="novara">{css}</style>
      <div className="nv-sign-top">
        <span className="nv-sign-label" id={`${id}-label`}>{label}</span>
        <button type="button" onClick={swap}>{typing ? "Draw it instead" : "Type it instead"}</button>
      </div>
      <div className="nv-sign-paper" data-used={drawn.length > 0 || !!typed || undefined} data-wrong={error ? true : undefined}>
        <svg className="nv-sign-cross" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
        {hint ? <p className="nv-sign-hint">{hint}</p> : null}
        {typing ? (
          <input ref={field} className="nv-sign-type" aria-label={`${label}, typed`} value={typed} autoComplete="name" autoCapitalize="words" spellCheck={false} onChange={(event) => { setTyped(event.target.value); onValueChange?.(event.target.value.trim() ? { kind: "typed", name: event.target.value.trim() } : null); }} />
        ) : (
          <svg ref={pad} className="nv-sign-pad" viewBox={`0 0 ${WIDE} ${tall}`} preserveAspectRatio="xMinYMin meet" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={drawn.length ? "Signed" : "Nothing drawn yet"} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <rect width="100%" height="100%" stroke="none" fill="transparent" />
            {drawn.map((stroke, at) => ink(stroke).map(({ d, width }, part) => <path key={`${at}-${part}`} d={d} strokeWidth={width} />))}
          </svg>
        )}
      </div>
      {error ? <p className="nv-sign-error" id={`${id}-error`} role="alert">{error}</p> : null}
      {typing ? null : (
        <div className="nv-sign-foot">
          <div>
            <button type="button" disabled={!strokes.length} onClick={() => change(strokes.slice(0, -1))}>Undo</button>
            <button type="button" disabled={!strokes.length} onClick={() => change([])}>Clear</button>
          </div>
        </div>
      )}
      {name ? <input type="hidden" name={name} value={typing ? typed.trim() : strokes.length ? write(strokes) : ""} /> : null}
    </div>
  );
}
