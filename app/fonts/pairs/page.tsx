import type { Metadata } from "next";
import Link from "next/link";
import { FONTS, makers, stop } from "../../../lib/fonts";
import { PAIR_SAMPLES } from "../../../lib/pair-samples";
import { pairOf, PAIRS, wear } from "../../../lib/pairs";
import { installCommand } from "../../../lib/site";
import { Button } from "../../../src/components/button";
import { Install } from "../../copy";

const title = "Font pairs for websites";
const description = `${PAIRS.length} pairs of free fonts for restaurants, trades, salons, studios and more. Each installs with one command and restyles every component.`;
export const metadata: Metadata = { title, description, alternates: { canonical: "/fonts/pairs" }, openGraph: { title, description, url: "/fonts/pairs" } };

const credit = (id: string) => makers(FONTS.find((font) => font.id === id)!);

export default function PairsPage() {
  return (
    <main id="main" className="family fonts">
      <header>
        <h1>Font pairs</h1>
        <p className="lead">One font for headlines, one for reading. Install a pair and every component changes with it.</p>
        <Install command={installCommand("type-table")} />
      </header>
      <ul className="pairs">
        {Object.entries(PAIR_SAMPLES).map(([id, sample]) => {
          const pair = pairOf(id)!;
          return (
            <li key={pair.id} id={pair.id} data-wide={sample.wide}>
              <div className="pair" style={{ ...wear(pair), "--fit": sample.fit } as React.CSSProperties} data-novara-theme={sample.theme} data-photo={sample.photo ? "" : undefined} data-pair={pair.id}>
                {sample.photo ? <img src={sample.photo.src} alt="" loading="lazy" /> : null}
                <p className="pair-headline">{sample.headline}</p>
                <div>
                  <p>{sample.text}</p>
                  {sample.list ? <dl>{sample.list.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl> : null}
                  {/* Part of the picture, so it is not a control. */}
                  {sample.button ? <span inert><Button tabIndex={-1}>{sample.button}</Button></span> : null}
                </div>
              </div>
              <div className="pair-about">
                <h2>{pair.name}</h2>
                <p>{pair.suits}. {pair.about}</p>
                <p className="quiet"><Link href={`/fonts/${pair.display.id}`}>{pair.display.name}</Link> by {credit(pair.display.id)}, with <Link href={`/fonts/${pair.body.id}`}>{pair.body.name}</Link> by {credit(pair.body.id)}{stop(credit(pair.body.id))}</p>
                <div className="pair-take">
                  <Install command={installCommand(`type-${pair.id}`)} />
                  <Link href={`/builder?fonts=${pair.id}`}>Try it on a page</Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
