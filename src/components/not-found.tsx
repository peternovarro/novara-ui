import * as React from "react";

export interface NotFoundProps {
  headline?: string;
  text?: string;
  /** Places to go instead, three to six. They turn up as dots on the radar. */
  links: readonly { label: string; href: string }[];
  as?: "h1" | "h2";
}

const css = `
.nv-lost { container-type: inline-size; width: 100%; overflow: hidden; background: #06110f; color: #e9f6f0; font-family: var(--novara-font-body); }
.nv-lost-in { display: grid; align-items: center; gap: 2.5rem; box-sizing: border-box; min-height: min(100vh, 52rem); padding: clamp(3rem, 7cqw, 5rem) var(--novara-gutter, 1.25rem); }
.nv-lost-title { margin: 0; font: var(--novara-weight-display, 300) clamp(2.75rem, 8cqw, 5.5rem)/1.04 var(--novara-font-display); text-wrap: balance; }
.nv-lost-text { max-width: 40ch; margin: 1.25rem 0 0; color: #a9c8bb; font-size: var(--novara-text-lg); font-weight: 500; line-height: 1.6; text-wrap: pretty; }
.nv-lost-scope { position: relative; justify-self: center; width: min(100cqw - 1rem, 34rem); margin-inline: calc(var(--novara-gutter, 1.25rem) * -1); aspect-ratio: 1; border-radius: 50%; background: repeating-radial-gradient(circle, transparent 0 calc(12.5% - 1px), rgb(120 232 184 / 0.26) calc(12.5% - 1px) 12.5%), linear-gradient(90deg, transparent calc(50% - 0.5px), rgb(120 232 184 / 0.2) calc(50% - 0.5px) calc(50% + 0.5px), transparent calc(50% + 0.5px)), linear-gradient(transparent calc(50% - 0.5px), rgb(120 232 184 / 0.2) calc(50% - 0.5px) calc(50% + 0.5px), transparent calc(50% + 0.5px)), radial-gradient(circle, #0e2a22, #081b16 70%); box-shadow: inset 0 0 0 1px rgb(120 232 184 / 0.5), inset 0 0 5rem rgb(0 0 0 / 0.6), 0 0 5rem -1rem rgb(70 220 160 / 0.22); }
.nv-lost-sweep { position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(transparent 0 62%, rgb(104 240 180 / 0.06) 66%, rgb(104 240 180 / 0.48) 99.6%, #b9ffe0 99.7% 100%); animation: nv-lost-sweep 6s linear infinite; }
.nv-lost-scope ul { margin: 0; padding: 0; list-style: none; }
.nv-lost-scope li { position: absolute; top: calc(50% - var(--y) * 50%); left: calc(50% + var(--x) * 50%); }
.nv-lost-scope a { position: absolute; top: -1.375rem; left: -1.375rem; display: flex; align-items: center; height: 2.75rem; padding-right: 0.5rem; border-radius: 1.375rem; color: inherit; font-size: 0.9375rem; font-weight: 700; line-height: 1.2; text-decoration: none; white-space: nowrap; }
.nv-lost-scope li[data-left] a { right: -1.375rem; left: auto; flex-direction: row-reverse; padding: 0 0 0 0.5rem; }
.nv-lost-scope i { position: relative; flex: none; width: 2.75rem; height: 2.75rem; }
.nv-lost-scope i::before, .nv-lost-scope i::after { content: ""; position: absolute; top: 50%; left: 50%; width: 0.75rem; height: 0.75rem; margin: -0.375rem; border-radius: 50%; background: #8dffcf; }
.nv-lost-scope i::after { background: none; box-shadow: 0 0 0 2px #8dffcf; opacity: 0; animation: nv-lost-ping 6s calc(var(--turn) * 6s) infinite; }
.nv-lost-scope span { text-decoration: underline transparent 2px; text-underline-offset: 0.3em; text-shadow: 0 0 6px #081b16, 0 0 2px #081b16; transition: text-decoration-color 180ms; animation: nv-lost-lit 6s calc(var(--turn) * 6s) infinite; }
.nv-lost-scope a:is(:hover, :focus-visible) span { text-decoration-color: currentColor; }
.nv-lost-scope a:focus-visible { outline: 2px solid #8dffcf; outline-offset: 0; }
@keyframes nv-lost-sweep { to { transform: rotate(1turn); } }
@keyframes nv-lost-ping { 0% { opacity: 1; transform: scale(1); } 26%, 100% { opacity: 0; transform: scale(3.4); } }
@keyframes nv-lost-lit { 0% { color: #fff; } 2% { color: #c9ffe8; } 60%, 100% { color: #b4d5c7; } }
@container (min-width: 24rem) { .nv-lost-scope a { font-size: 1rem; } }
@container (min-width: 52rem) { .nv-lost-in { grid-template-columns: 1fr 1.1fr; gap: 4rem; } .nv-lost-scope { width: min(100%, 34rem); margin-inline: 0; } }
@media (prefers-reduced-motion: reduce) { .nv-lost * { animation: none !important; } .nv-lost-sweep { transform: rotate(0.14turn); } }`;

/** Dealt round the scope so that no two can be pressed at once, with words kept inside the glass. */
const SPOTS = [[0.14, 0.62], [-0.2, 0.34], [0.14, 0.09], [-0.24, -0.17], [0.16, -0.43], [-0.3, -0.78]] as const;

/** For the page that is not there. A radar goes looking, and everywhere they might have meant turns up on it. */
export function NotFound({ headline = "We have looked everywhere", text = "There is no page at this address. It may have moved, or the link may have lost a letter on the way.", links, as: Title = "h1" }: NotFoundProps) {
  return (
    <section className="nv-lost">
      <style href="nv-not-found" precedence="novara">{css}</style>
      <div className="nv-lost-in">
        <div>
          <Title className="nv-lost-title">{headline}</Title>
          <p className="nv-lost-text">{text}</p>
        </div>
        <nav className="nv-lost-scope" aria-label="Try one of these">
          <div className="nv-lost-sweep" aria-hidden="true" />
          <ul>
            {links.slice(0, SPOTS.length).map((link, index) => {
              const [x, y] = SPOTS[index]!;
              // How far round the sweep is when it passes this dot, starting from the top.
              const turn = (Math.atan2(x, y) / (2 * Math.PI) + 1) % 1;
              return <li key={link.href} data-left={x < 0 && index !== 5 ? "" : undefined} style={{ "--x": x, "--y": y, "--turn": turn - 1 } as React.CSSProperties}><a href={link.href}><i aria-hidden="true" /><span>{link.label}</span></a></li>;
            })}
          </ul>
        </nav>
      </div>
    </section>
  );
}
