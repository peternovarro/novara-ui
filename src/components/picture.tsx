"use client";

import * as React from "react";

export interface PictureProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "placeholder"> {
  src: string;
  /** What is in the picture, for anyone who cannot see it. Empty if it is only decoration. */
  alt: string;
  /** Width against height, such as 3 / 2. Keeps its place on the page while it loads. */
  ratio?: string;
  /** A tiny copy of it, twenty pixels or so across, shown blurred until the real one is here. */
  tiny?: string;
  /** Any CSS colour to start from, when there is no tiny copy. */
  colour?: string;
}

const css = `
.nv-picture { position: relative; display: block; width: 100%; overflow: hidden; border-radius: var(--novara-radius-lg); background: var(--nv-picture-colour, color-mix(in oklab, var(--novara-color-text) 12%, var(--novara-color-bg))); color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-picture > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.nv-picture-tiny { filter: blur(18px); transform: scale(1.12); }
.nv-picture-real { transition: opacity 620ms, filter 900ms, scale 900ms var(--novara-ease); }
.nv-picture[data-state="wait"] .nv-picture-real { opacity: 0; filter: blur(14px); scale: 1.04; }
.nv-picture[data-state="broken"] .nv-picture-real { display: none; }
.nv-picture[data-state="wait"]::after { content: ""; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 32%, rgb(255 255 255 / 0.2) 50%, transparent 68%); transform: translateX(-100%); animation: nv-picture-wait 1.7s 300ms infinite; }
.nv-picture-broken { position: absolute; inset: 0; display: grid; align-content: center; justify-items: center; gap: 0.5rem; padding: 1rem; background: color-mix(in oklab, var(--novara-color-text) 9%, var(--novara-color-bg)); font-size: var(--novara-text-sm); font-weight: 600; line-height: 1.45; text-align: center; }
.nv-picture-broken span { max-width: 32ch; }
.nv-picture-broken button { min-height: 2.75rem; padding: 0 1rem; border: 1px solid var(--novara-color-borderStrong); border-radius: var(--novara-radius-md); background: none; color: inherit; font: inherit; cursor: pointer; }
.nv-picture-broken button:hover { border-color: currentColor; }
.nv-picture-broken button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; }
@keyframes nv-picture-wait { 60%, 100% { transform: translateX(100%); } }
@media (prefers-reduced-motion: reduce) { .nv-picture-real { transition: none; } .nv-picture::after { animation: none !important; } }`;

/** A photograph that holds its place, comes into focus when it is ready, and says so when it cannot be fetched. */
export function Picture({ src, alt, ratio = "3 / 2", tiny, colour, className = "", style, onLoad, onError, ...rest }: PictureProps) {
  const [state, setState] = React.useState<"wait" | "ready" | "broken">("wait");
  const [tries, setTries] = React.useState(0);
  const image = React.useRef<HTMLImageElement>(null);
  React.useEffect(() => {
    // It may have finished, or failed, before this page woke up.
    const { complete, naturalWidth } = image.current!;
    setState(complete ? (naturalWidth ? "ready" : "broken") : "wait");
  }, [src, tries]);
  return (
    <span className={`nv-picture ${className}`} data-state={state} style={{ aspectRatio: ratio, "--nv-picture-colour": colour, ...style } as React.CSSProperties}>
      <style href="nv-picture" precedence="novara">{css}</style>
      {tiny && state !== "broken" ? <img className="nv-picture-tiny" src={tiny} alt="" aria-hidden="true" /> : null}
      <img
        loading="lazy"
        {...rest}
        key={`${src}${tries}`}
        ref={image}
        className="nv-picture-real"
        src={src}
        alt={alt}
        onLoad={(event) => {
          setState("ready");
          onLoad?.(event);
        }}
        onError={(event) => {
          setState("broken");
          onError?.(event);
        }}
      />
      {state === "broken" ? (
        <span className="nv-picture-broken" role="group" aria-label="Picture missing">
          <span>This picture did not arrive.{alt ? ` It shows: ${alt}` : ""}</span>
          <button type="button" onClick={() => { setState("wait"); setTries(tries + 1); }}>Try again</button>
        </span>
      ) : null}
    </span>
  );
}
