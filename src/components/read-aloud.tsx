"use client";

import * as React from "react";

export interface ReadAloudProps {
  title?: string;
  /** One string for each paragraph. */
  paragraphs: readonly string[];
  /** The language it is written in, such as en-GB. It decides which voice is used. */
  lang?: string;
  /** How fast to start at. 1 is an ordinary speaking voice. */
  speed?: number;
  className?: string;
}

const css = `
.nv-aloud { container-type: inline-size; width: 100%; max-width: 44rem; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-aloud h2 { margin: 0 0 1.25rem; font: var(--novara-weight-display, 300) clamp(2.25rem, 7cqw, 3.5rem)/1.08 var(--novara-font-display); text-wrap: balance; }
.nv-aloud-bar { position: sticky; z-index: 2; top: var(--nv-aloud-top, 0.75rem); display: flex; align-items: center; gap: 0.25rem 1rem; margin-bottom: 1.75rem; padding: 0.375rem 0.75rem 0.375rem 0.375rem; border: 1px solid var(--novara-color-border); border-radius: 2rem; background: var(--novara-color-surface); box-shadow: 0 10px 28px -20px rgb(0 0 0 / 0.5); }
.nv-aloud-bar button { min-height: 2.75rem; padding: 0; border: 0; background: none; color: inherit; font: 700 1rem/1.2 var(--novara-font-body); cursor: pointer; }
.nv-aloud-bar .nv-aloud-play { display: inline-flex; align-items: center; gap: 0.75rem; padding-right: 0.5rem; }
.nv-aloud-play > span:first-child { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 50%; background: var(--novara-color-accent); color: var(--novara-color-bg); }
.nv-aloud-far { flex: 1; min-width: 2rem; height: 3px; overflow: hidden; border-radius: 2px; background: var(--novara-color-border); }
.nv-aloud-far i { display: block; height: 100%; background: var(--novara-color-accent); transform-origin: 0 50%; transition: transform 420ms var(--novara-ease); }
.nv-aloud-bar .nv-aloud-speed { min-width: 3.25rem; font-variant-numeric: tabular-nums; }
.nv-aloud button:focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: 2px; border-radius: 1.5rem; }
.nv-aloud p { margin: 0 0 1.25em; font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.75; text-wrap: pretty; }
.nv-aloud-line { border-radius: 3px; background: linear-gradient(color-mix(in oklab, var(--novara-color-accent) 30%, transparent) 0 0) 0 0 / 0% 100% no-repeat; -webkit-box-decoration-break: clone; box-decoration-break: clone; transition: color 260ms; }
.nv-aloud-line[data-on] { background-size: 100% 100%; transition: color 260ms, background-size 520ms ease-out; }
.nv-aloud[data-going] .nv-aloud-line { cursor: pointer; }
.nv-aloud[data-going] .nv-aloud-line:not([data-on]) { color: var(--novara-color-textMuted); }
.nv-aloud-note { margin: -1rem 0 1.5rem; color: var(--novara-color-textMuted); font-weight: 600; line-height: 1.5; }
@media (prefers-reduced-motion: reduce) { .nv-aloud * { transition: none !important; } }
@media print { .nv-aloud-bar { display: none; } }`;

/** Splits a paragraph where somebody reading it would stop for breath. The pieces joined up are the paragraph again. */
export function sentences(text: string, lang = "en-GB"): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) return Array.from(new Intl.Segmenter(lang, { granularity: "sentence" }).segment(text), (part) => part.segment);
  return text.match(/[^.!?]+(?:[.!?]+["'”’)]*\s*|$)/g) ?? [text];
}

const SPEEDS = [1, 1.25, 1.5, 0.8];

/** Reads an article out with the voice the device already has, marking each sentence as it goes. Press a sentence to start from there. */
export function ReadAloud({ title, paragraphs, lang = "en-GB", speed = 1, className = "" }: ReadAloudProps) {
  const [can, setCan] = React.useState(false);
  const [going, setGoing] = React.useState(false);
  const [at, setAt] = React.useState<number | null>(null);
  const [rate, setRate] = React.useState(speed);
  const [note, setNote] = React.useState("");
  const root = React.useRef<HTMLDivElement>(null);
  // Goes up every time it is told to do something else, so a sentence that was stopped does not start the next one.
  const turn = React.useRef(0);

  const parts = React.useMemo(() => paragraphs.map((text) => sentences(text, lang)), [paragraphs, lang]);
  const lines = React.useMemo(() => [...(title ? [title] : []), ...parts.flat()], [parts, title]);
  const offset = title ? 1 : 0;

  React.useEffect(() => {
    setCan("speechSynthesis" in window);
    const quiet = () => window.speechSynthesis?.cancel();
    window.addEventListener("pagehide", quiet);
    return () => {
      turn.current += 1;
      window.removeEventListener("pagehide", quiet);
      quiet();
    };
  }, []);

  const read = (index: number, pace = rate) => {
    const mine = ++turn.current;
    window.speechSynthesis.cancel();
    if (index >= lines.length) {
      setGoing(false);
      setAt(null);
      return;
    }
    setNote("");
    setGoing(true);
    setAt(index);
    // One sentence at a time. Long ones are cut off part way by some browsers, and pausing is not to be trusted on phones.
    const words = new SpeechSynthesisUtterance(lines[index]!.trim());
    words.lang = lang;
    words.rate = pace;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((entry) => entry.lang.replace("_", "-") === lang && entry.localService) ?? voices.find((entry) => entry.lang.replace("_", "-") === lang) ?? voices.find((entry) => entry.lang.startsWith(lang.slice(0, 2)));
    if (voice) words.voice = voice;
    words.onend = () => mine === turn.current && read(index + 1, pace);
    words.onerror = (event) => {
      if (mine !== turn.current || event.error === "interrupted" || event.error === "canceled") return;
      setGoing(false);
      setNote(voices.length ? "It stopped. Press Listen to carry on." : "This device has no voice to read with.");
    };
    window.speechSynthesis.speak(words);
  };
  const stop = () => {
    turn.current += 1;
    window.speechSynthesis.cancel();
    setGoing(false);
  };
  // Keeps up with the voice, unless they have scrolled off to look at something else.
  const before = React.useRef<number | null>(null);
  React.useEffect(() => {
    const line = (index: number | null) => (index === null ? null : root.current!.querySelector(`[data-line="${index}"]`)?.getBoundingClientRect());
    const [was, now] = [line(before.current), line(at)];
    before.current = at;
    if (!going || !now || !was) return;
    const seen = was.bottom > 0 && was.top < window.innerHeight;
    if (seen && (now.bottom > window.innerHeight - 40 || now.top < 90)) window.scrollBy({ top: now.top - window.innerHeight * 0.35, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [at, going]);

  let count = offset;
  return (
    <div ref={root} className={`nv-aloud ${className}`} data-going={going || undefined}>
      <style href="nv-read-aloud" precedence="novara">{css}</style>
      {title ? <h2 lang={lang}><span className="nv-aloud-line" data-line={0} data-on={at === 0 || undefined}>{title}</span></h2> : null}
      {can ? (
        <div className="nv-aloud-bar" role="group" aria-label="Listen to this">
          <button type="button" className="nv-aloud-play" onClick={() => (going ? stop() : read(at ?? 0))}>
            <span aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d={going ? "M3 2h3.6v12H3zM9.4 2H13v12H9.4z" : "M4 1.6l10 6.4-10 6.4z"} /></svg></span>
            <span>{going ? "Pause" : at === null ? "Listen" : "Carry on"}</span>
          </button>
          <span className="nv-aloud-far" aria-hidden="true"><i style={{ transform: `scaleX(${at === null ? 0 : (at + 1) / lines.length})` }} /></span>
          <button
            type="button"
            className="nv-aloud-speed"
            aria-label={`Speed, ${rate} times`}
            onClick={() => {
              const next = SPEEDS[(SPEEDS.indexOf(rate) + 1) % SPEEDS.length]!;
              setRate(next);
              if (going) read(at ?? 0, next);
            }}
          >
            {rate}×
          </button>
        </div>
      ) : null}
      {note ? <p className="nv-aloud-note" role="status">{note}</p> : null}
      {parts.map((pieces, paragraph) => (
        <p key={paragraph} lang={lang}>
          {pieces.map((piece) => {
            const index = count++;
            return <span key={index} className="nv-aloud-line" data-line={index} data-on={at === index || undefined} onClick={() => going && !window.getSelection()?.toString() && read(index)}>{piece}</span>;
          })}
        </p>
      ))}
    </div>
  );
}
