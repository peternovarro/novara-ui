"use client";

import * as React from "react";

export interface HoldButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  /** Runs once the button has been held for the full duration. */
  onComplete: () => void;
  /** Milliseconds to hold. */
  duration?: number;
  /** Shown while holding. */
  holdingLabel?: string;
  /** Shown for a moment after completing. */
  doneLabel?: string;
  tone?: "accent" | "danger";
}

const css = `
.nv-hold {
  --tone: var(--novara-color-accent);
  position: relative; display: inline-grid; box-sizing: border-box; min-height: 3.25rem; padding: 0; overflow: hidden;
  border: 1px solid var(--tone); border-radius: var(--novara-radius-md); background: var(--novara-color-surface); color: var(--novara-color-text);
  font: 600 var(--novara-text-base)/1 var(--novara-font-body); cursor: pointer; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; touch-action: manipulation;
  transition: transform 320ms var(--novara-ease);
}
.nv-hold[data-tone="danger"] { --tone: var(--novara-color-danger); }
.nv-hold[data-state="holding"] { transform: scale(0.97); }
.nv-hold:focus-visible { outline: 2px solid var(--tone); outline-offset: 3px; }
.nv-hold:disabled { opacity: 0.45; pointer-events: none; }
.nv-hold-face { grid-area: 1 / 1; display: grid; place-items: center; padding: 0 1.5rem; }
.nv-hold-face span { grid-area: 1 / 1; opacity: 0; transition: opacity 160ms; }
.nv-hold-face span[data-on] { opacity: 1; }
.nv-hold-fill { background: var(--tone); color: var(--novara-color-bg); clip-path: inset(0 100% 0 0); transition: clip-path 260ms var(--novara-ease); }
.nv-hold[data-state="holding"] .nv-hold-fill { clip-path: inset(0); transition: clip-path var(--hold) linear; }
.nv-hold[data-state="done"] .nv-hold-fill { clip-path: inset(0); transition: none; }
@media (prefers-reduced-motion: reduce) { .nv-hold { transition: none; } .nv-hold[data-state="holding"] { transform: none; } }`;

/**
 * For actions that deserve a second thought. Hold with a pointer, Enter or Space; let go early and nothing happens.
 * Assistive technology that sends a plain click completes straight away.
 */
export function HoldButton({
  onComplete, duration = 1100, holdingLabel = "Keep holding", doneLabel = "Done", tone = "accent", className = "", style, children, ...rest
}: HoldButtonProps) {
  const [state, setState] = React.useState<"idle" | "holding" | "done">("idle");
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const finish = () => {
    window.clearTimeout(timer.current);
    setState("done");
    onComplete();
    timer.current = window.setTimeout(() => setState("idle"), 1400);
  };
  const start = () => {
    if (state !== "idle") return;
    setState("holding");
    timer.current = window.setTimeout(finish, duration);
  };
  const cancel = () => {
    if (state !== "holding") return;
    window.clearTimeout(timer.current);
    setState("idle");
  };
  const isPress = (event: React.KeyboardEvent) => event.key === "Enter" || event.key === " ";
  const labels = (
    <>
      <span data-on={state === "idle" || undefined}>{children}</span>
      <span data-on={state === "holding" || undefined}>{holdingLabel}</span>
      <span data-on={state === "done" || undefined}>{doneLabel}</span>
    </>
  );

  return (
    <>
      <style href="nv-hold-button" precedence="novara">{css}</style>
      <button
        type="button"
        aria-label={typeof children === "string" ? `${children} (press and hold)` : undefined}
        {...rest}
        className={`nv-hold ${className}`}
        data-state={state}
        data-tone={tone}
        style={{ ...style, "--hold": `${duration}ms` } as React.CSSProperties}
        onPointerDown={(event) => event.button === 0 && start()}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (!isPress(event)) return;
          event.preventDefault();
          if (!event.repeat) start();
        }}
        onKeyUp={(event) => {
          if (!isPress(event)) return;
          event.preventDefault();
          cancel();
        }}
        onBlur={cancel}
        onClick={(event) => event.detail === 0 && state === "idle" && finish()}
      >
        <span className="nv-hold-face">{labels}</span>
        <span className="nv-hold-face nv-hold-fill" aria-hidden="true">{labels}</span>
      </button>
      <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>
        {state === "done" ? doneLabel : ""}
      </span>
    </>
  );
}
