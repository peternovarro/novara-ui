import type { Metadata } from "next";
import Link from "next/link";
import { COUNT, FAMILIES, GROUPS, inFamily, ITEMS } from "../lib/catalogue";
import { FONTS, face } from "../lib/fonts";
import { PAIRS } from "../lib/pairs";
import { installCommand } from "../lib/site";
import { ContourField } from "../src/components/contour-field";
import { LinkButton } from "../src/components/button";
import { Install } from "./copy";
import { Gallery } from "./gallery";
import { Headline } from "./headline";

/** One from most families, in rows that fill the grid. */
const PICKS = [
  "split-flap", "rain-glass",
  "tear-ticket", "image-accordion",
  "coverflow", "toast-stack",
  "slide-confirm", "weight-wave", "caustics",
  "card-stack", "quote-spotlight",
  "marker", "range-slider",
];
const WIDE = ["split-flap", "image-accordion", "coverflow", "quote-spotlight", "marker"];

/** A few names that look good shouting over each other. */
const WALL = ["fraunces", "anton", "caveat", "unbounded", "bodoni-moda", "chomsky", "bagel-fat-one", "instrument-serif", "pixelify-sans", "shrikhand", "syne", "limelight", "ortica-linear", "rye"];

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

export default function HomePage() {
  return (
    <main id="main">
      <section className="intro">
        <div className="intro-field" aria-hidden="true"><ContourField /></div>
        <Headline />
        <p>
          {COUNT} open-source pieces, from a single toast to a whole footer. Add one and its source is yours: plain React and CSS,
          with no animation library behind it.
        </p>
        <Install command={installCommand("split-flap")} />
      </section>

      <nav className="directory" aria-label="Browse by kind">
        {GROUPS.map((group) => (
          <section key={group.value} data-group={group.value}>
            <h2>{group.label}</h2>
            <p className="quiet">{group.about}</p>
            <ul>
              {FAMILIES.filter((family) => family.group === group.value).map((family) => (
                <li key={family.slug}><Link href={`/${family.slug}`}>{family.label}<span aria-label={`${inFamily(family.slug).length} components`}>{inFamily(family.slug).length}</span></Link></li>
              ))}
            </ul>
          </section>
        ))}
      </nav>

      <section className="picks" aria-labelledby="picks">
        <h2 id="picks">Try a few</h2>
        <Gallery items={PICKS.map((name) => ITEMS.find((item) => item.name === name)!)} wide={WIDE} />
      </section>

      <section className="type-wall" aria-labelledby="type-wall">
        <link rel="stylesheet" href="/fonts/faces.css" precedence="default" />
        <h2 id="type-wall">{FONTS.length} fonts to go with them</h2>
        <ul>{WALL.map((id) => FONTS.find((font) => font.id === id)!).map((font) => <li key={font.id}><Link href={`/fonts/${font.id}`} style={{ fontFamily: face(font), fontWeight: font.main }}>{font.name}</Link></li>)}</ul>
        <div className="row start">
          <LinkButton href="/fonts" variant="secondary">Try them with your own words</LinkButton>
          <LinkButton href="/fonts/pairs" variant="ghost">See {PAIRS.length} pairs</LinkButton>
        </div>
      </section>

      <section className="promo" data-novara-theme="dark" aria-labelledby="promo">
        <img src="/demo/harbour.webp" alt="" loading="lazy" />
        <div>
          <h2 id="promo">Put a whole page together</h2>
          <p>Pick a header, a hero and whatever comes next. Change the words, see it at phone width, then take the code.</p>
          <LinkButton href="/builder" size="lg">Open the page builder</LinkButton>
        </div>
      </section>
    </main>
  );
}
