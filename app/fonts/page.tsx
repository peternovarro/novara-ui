import type { Metadata } from "next";
import { FONTS, face, makers, weightsOf } from "../../lib/fonts";
import { PAIRS } from "../../lib/pairs";
import { LinkButton } from "../../src/components/button";
import { Specimens } from "./specimens";

const title = "Free fonts for websites";
const description = `${FONTS.length} free fonts to try with your own words, from Google Fonts and independent makers. Each one is credited, with its licence.`;
export const metadata: Metadata = { title, description, alternates: { canonical: "/fonts" }, openGraph: { title, description, url: "/fonts" } };

export default function FontsPage() {
  return (
    <main id="main" className="family fonts">
      <header>
        <h1>Fonts</h1>
        <p className="lead">{FONTS.length} free typefaces, each credited to the people who drew it. You can use all of them on a business website.</p>
        <div className="row start">
          <LinkButton href="/fonts/pairs">See {PAIRS.length} ready-made pairs</LinkButton>
          <LinkButton href="/fonts/try" variant="secondary">Try a font of your own</LinkButton>
        </div>
      </header>
      <Specimens
        fonts={FONTS.map((font) => ({
          id: font.id, name: font.name, kind: font.kind, face: face(font), weight: font.main, by: makers(font),
          facts: `${weightsOf(font)}${font.italic ? ", italic" : ""}`, text: Boolean(font.text), source: font.google ? "google" : "maker", dafont: Boolean(font.dafont),
        }))}
      />
    </main>
  );
}
