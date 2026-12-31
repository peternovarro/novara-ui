import type { Metadata } from "next";
import Link from "next/link";
import { FONTS, face, makers } from "../../../lib/fonts";
import { TryFont } from "./try";

const title = "Try your own font file";
const description = "Drop in a font from DaFont or anywhere else. See it on a page, who made it and whether its licence allows a business website. Nothing is uploaded.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/fonts/try" }, openGraph: { title, description, url: "/fonts/try" } };

export default function TryPage() {
  const partners = ["figtree", "instrument-sans", "albert-sans", "jura", "newsreader", "literata", "eb-garamond", "dm-mono"].map((id) => FONTS.find((font) => font.id === id)!);
  return (
    <main id="main" className="family fonts">
      <header>
        <h1>Try your own</h1>
        <p className="lead">Found something on DaFont or bought a font years ago? Drop the download here to see it on a page and read what it says about its licence.</p>
      </header>
      <TryFont partners={partners.map((font) => ({ value: font.id, label: font.name, face: face(font) }))} />
      <section className="dafont" aria-labelledby="dafont">
        <h2 id="dafont">Using DaFont</h2>
        <div>
          <p>Every font on DaFont belongs to the person who made it, and the licence shown above its download button is, in DaFont’s own words, <a href="https://www.dafont.com/faq.php#copyright">just an indication</a>. So check each one before it goes on a business website.</p>
          <ul className="notes">
            <li>Read the text file inside the download. That is the real licence. Drop the whole ZIP above and we open it for you.</li>
            <li>“Free for personal use” does not cover a business website, even a small one.</li>
            <li>The label can be wrong. DaFont lists <a href="https://www.dafont.com/cinzel.font">Cinzel</a> for personal use, but the files in that download carry the open licence, and so does <Link href="/fonts/cinzel">the Google Fonts release</Link>.</li>
          </ul>
          <p>We checked these in December 2026. On DaFont they have the same maker as here and an open or free licence, and we serve them from their open release:</p>
          <ul className="dafont-list">{FONTS.filter((font) => font.dafont).map((font) => <li key={font.id}><Link href={`/fonts/${font.id}`} style={{ fontFamily: face(font), fontWeight: font.main }}>{font.name}</Link><span className="quiet">{makers(font)}</span></li>)}</ul>
        </div>
      </section>
    </main>
  );
}
