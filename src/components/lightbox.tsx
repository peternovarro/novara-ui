"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export interface LightboxProps {
  photos: readonly { src: string; alt: string; caption?: string; /** Smaller file for the grid. */ thumb?: string }[];
  /** Smallest width of a picture in the grid. */
  minWidth?: string;
  className?: string;
}

const css = `
.nv-lightbox-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(var(--min), 100%), 1fr)); gap: 0.5rem; width: 100%; margin: 0; padding: 0; list-style: none; }
.nv-lightbox-grid button { display: block; width: 100%; padding: 0; overflow: hidden; border: 0; border-radius: var(--novara-radius-md); background: none; cursor: zoom-in; }
.nv-lightbox-grid img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; transition: transform 700ms var(--novara-ease); }
.nv-lightbox-grid button:hover img { transform: scale(1.05); }
.nv-lightbox-grid button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
.nv-lightbox { position: fixed; inset: 0; z-index: 130; display: flex; flex-direction: column; background: rgb(6 8 12 / calc(0.96 - var(--drop, 0) * 0.6)); color: #fff; font-family: var(--novara-font-body); outline: none; animation: nv-lightbox-in 220ms; touch-action: none; user-select: none; -webkit-user-select: none; }
.nv-lightbox-top { display: flex; justify-content: space-between; align-items: center; padding: calc(0.75rem + env(safe-area-inset-top, 0px)) 1rem 0.5rem; font-size: var(--novara-text-sm); font-weight: 600; font-variant-numeric: tabular-nums; }
.nv-lightbox button.nv-lightbox-key { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border: 0; border-radius: 50%; background: rgb(255 255 255 / 0.12); color: inherit; cursor: pointer; }
.nv-lightbox button.nv-lightbox-key:hover { background: rgb(255 255 255 / 0.25); }
.nv-lightbox button.nv-lightbox-key:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.nv-lightbox-stage { position: relative; flex: 1; min-height: 0; overflow: hidden; }
.nv-lightbox-strip { display: flex; height: 100%; transform: translate3d(calc(var(--at) * -100% + var(--x, 0px)), var(--y, 0px), 0); transition: transform 420ms var(--novara-ease); }
.nv-lightbox-strip[data-held] { transition: none; }
.nv-lightbox-strip figure { flex: none; display: grid; place-items: center; box-sizing: border-box; width: 100%; height: 100%; margin: 0; padding: 0 1rem; }
.nv-lightbox-strip img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 4px; -webkit-touch-callout: none; }
.nv-lightbox-side[hidden] { display: none !important; }
.nv-lightbox-side { position: absolute !important; top: calc(50% - 1.375rem); }
.nv-lightbox-caption { min-height: 1.5em; margin: 0; padding: 0.875rem 1rem calc(1rem + env(safe-area-inset-bottom, 0px)); font-size: var(--novara-text-sm); font-weight: 500; line-height: 1.5; text-align: center; }
@keyframes nv-lightbox-in { from { opacity: 0; } }
@media (pointer: coarse) { .nv-lightbox-side { display: none !important; } }
@media (prefers-reduced-motion: reduce) { .nv-lightbox, .nv-lightbox * { animation: none !important; transition: none !important; } }`;

/** A photo grid that opens full screen. Swipe sideways to browse, swipe down to put it away. */
export function Lightbox({ photos, minWidth = "9rem", className = "" }: LightboxProps) {
  const [open, setOpen] = React.useState<number | null>(null);
  return (
    <>
      <style href="nv-lightbox" precedence="novara">{css}</style>
      <ul className={`nv-lightbox-grid ${className}`} style={{ "--min": minWidth } as React.CSSProperties}>
        {photos.map((photo, index) => <li key={photo.src + index}><button type="button" aria-label={`Open photo: ${photo.alt}`} onClick={() => setOpen(index)}><img src={photo.thumb ?? photo.src} alt={photo.alt} loading="lazy" /></button></li>)}
      </ul>
      {open === null ? null : createPortal(<PhotoViewer photos={photos} start={open} close={() => setOpen(null)} />, document.body)}
    </>
  );
}

export interface PhotoViewerProps {
  photos: readonly { src: string; alt: string; caption?: string }[];
  /** Which one to open first, counting from 0. */
  start: number;
  /** Called by the close button, Escape, a press outside and a pull downwards. */
  close: () => void;
}

/** The full screen half of it, for opening from a layout of your own. Draw it through a portal into the body. */
export function PhotoViewer({ photos, start, close }: PhotoViewerProps) {
  const [at, setAt] = React.useState(start);
  const [pull, setPull] = React.useState<{ x: number; y: number } | null>(null);
  const from = React.useRef<{ x: number; y: number; time: number; axis?: "x" | "y" } | null>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const go = (step: number) => setAt((now) => Math.max(0, Math.min(photos.length - 1, now + step)));

  React.useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    root.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      before?.focus();
    };
  }, []);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") close();
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
    if (event.key !== "Tab") return;
    const keys = [...root.current!.querySelectorAll<HTMLElement>("button:not(:disabled)")];
    const index = keys.indexOf(document.activeElement as HTMLElement);
    event.preventDefault();
    keys[(index + (event.shiftKey ? -1 : 1) + keys.length) % keys.length]?.focus();
  };
  const move = (event: React.PointerEvent) => {
    const origin = from.current;
    if (!origin) return;
    const x = event.clientX - origin.x;
    const y = event.clientY - origin.y;
    if (!origin.axis && Math.hypot(x, y) > 8) origin.axis = Math.abs(x) > Math.abs(y) ? "x" : "y";
    if (origin.axis) setPull(origin.axis === "x" ? { x: (at === 0 && x > 0) || (at === photos.length - 1 && x < 0) ? x / 3 : x, y: 0 } : { x: 0, y: Math.max(0, y) });
  };
  const release = (event: React.PointerEvent) => {
    const origin = from.current;
    from.current = null;
    setPull(null);
    if (!origin?.axis || !pull) return;
    const quick = event.timeStamp - origin.time < 260;
    if (origin.axis === "y" && pull.y > (quick ? 40 : 130)) return close();
    if (origin.axis === "x" && Math.abs(pull.x) > (quick ? 30 : 110)) go(-Math.sign(pull.x));
  };
  const arrow = (path: string) => <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d={path} /></svg>;

  return (
    <div ref={root} className="nv-lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" tabIndex={-1} onKeyDown={onKeyDown} style={{ "--drop": Math.min(1, (pull?.y ?? 0) / 320) } as React.CSSProperties}>
      <style href="nv-lightbox" precedence="novara">{css}</style>
      <div className="nv-lightbox-top">
        <span aria-live="polite">{at + 1} of {photos.length}</span>
        <button type="button" className="nv-lightbox-key" aria-label="Close" onClick={close}><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" /></svg></button>
      </div>
      <div
        className="nv-lightbox-stage"
        onPointerDown={(event) => { from.current = { x: event.clientX, y: event.clientY, time: event.timeStamp }; }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={() => { from.current = null; setPull(null); }}
      >
        <div className="nv-lightbox-strip" data-held={pull ? true : undefined} style={{ "--at": at, "--x": `${pull?.x ?? 0}px`, "--y": `${pull?.y ?? 0}px` } as React.CSSProperties}>
          {photos.map((photo, index) => <figure key={photo.src + index} aria-hidden={index !== at}>{Math.abs(index - at) < 2 ? <img src={photo.src} alt={photo.alt} draggable={false} /> : null}</figure>)}
        </div>
        <button type="button" className="nv-lightbox-key nv-lightbox-side" style={{ left: "1rem" }} aria-label="Previous photo" disabled={at === 0} hidden={at === 0} onClick={() => go(-1)}>{arrow("M6 1L1 6l5 5M1 6h15")}</button>
        <button type="button" className="nv-lightbox-key nv-lightbox-side" style={{ right: "1rem" }} aria-label="Next photo" disabled={at === photos.length - 1} hidden={at === photos.length - 1} onClick={() => go(1)}>{arrow("M10 1l5 5-5 5M15 6H0")}</button>
      </div>
      <p className="nv-lightbox-caption">{photos[at]?.caption ?? ""}</p>
    </div>
  );
}
