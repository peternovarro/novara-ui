import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FONTS, face, lastResort, LICENCES, makers, nextName, pairsWith, sheets, stop, weightsOf } from "../../../lib/fonts";
import { KINDS } from "../../../lib/pairs";
import { Breadcrumbs } from "../../../src/components/breadcrumbs";
import { Code } from "../../code";
import { Tester } from "./tester";

type Params = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => FONTS.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const font = FONTS.find((entry) => entry.id === id);
  if (!font) return {};
  const title = `${font.name}, a free font by ${makers(font)}`;
  const description = `${font.note} Try it with your own words, read its licence and copy the code.`;
  return { title, description, alternates: { canonical: `/fonts/${id}` }, openGraph: { title, description, url: `/fonts/${id}` } };
}

const READING = "The evening ferry leaves at ten past six. If the wind is up, stand on the left side: that is where the dolphins come. Children go free, dogs go half price, and the tea is better than you would expect.";

export default async function FontPage({ params }: Params) {
  const { id } = await params;
  const index = FONTS.findIndex((entry) => entry.id === id);
  const font = FONTS[index];
  if (!font) notFound();
  const kind = KINDS.find((entry) => entry.value === font.kind)!;
  const licence = LICENCES[font.licence]!;
  const pairs = pairsWith(id);
  const previous = FONTS[index - 1];
  const next = FONTS[index + 1];
  const role = font.text ? "body" : "display";
  const imports = sheets(font).map((sheet) => `@import "${sheet}";`).join("\n");
  return (
    <main id="main" className="font">
      <Breadcrumbs items={[{ label: "Fonts", href: "/fonts" }, { label: kind.label, href: `/fonts#${kind.value}` }, { label: font.name }]} />
      <h1 style={{ fontFamily: face(font), fontWeight: font.main }}>{font.name}</h1>
      <p className="lead">{font.note}</p>
      <Tester face={face(font)} main={font.main} weights={font.weights} variable={Boolean(font.variable)} words={font.text ? READING : "Last boat home, ten past six"} size={font.text ? 24 : 56} />
      <p className="glyphs" style={{ fontFamily: face(font), fontWeight: font.main }} aria-hidden="true">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 £€$&amp;@?!</p>

      <div className="font-facts">
        <section aria-labelledby="credit">
          <h2 id="credit">Who made it</h2>
          <p>{font.name} was drawn by {makers(font)}{font.from ? <>, and published by {font.from}</> : null}{stop(font.from ?? font.by)}</p>
          <ul>
            <li><a href={font.home}>{font.google ? "See it on Google Fonts" : "Visit its home"}</a></li>
            {font.source !== font.home ? <li><a href={font.source}>Source files</a></li> : null}
            {font.dafont ? <li><a href={font.dafont}>Its page on DaFont</a></li> : null}
          </ul>
        </section>
        <section aria-labelledby="licence">
          <h2 id="licence">What you may do</h2>
          <p>{licence.short}</p>
          <ul><li><a href={`/fonts/licences/${id}.txt`}>{licence.name}</a></li></ul>
        </section>
        <section aria-labelledby="facts">
          <h2 id="facts">What you get</h2>
          <p>{weightsOf(font)}{font.italic ? ", with italics" : ""}. {font.text ? "Comfortable in a paragraph." : "Best at headline size."}</p>
        </section>
      </div>

      <section aria-labelledby="use">
        <h2 id="use">Use it</h2>
        <p className="quiet">Your site keeps its own copy of the font, so visitors never contact anybody else to see it.</p>
        <Code label="Install" language="bash" code={`npm install ${font.package}`} />
        <Code label="In your stylesheet" language="css" code={`${imports}\n\n:root {\n  /* Every Novara UI component reads this. */\n  --novara-font-${role}: "${font.family}", ${lastResort(font.kind)};\n}`} />
        {font.google ? <Code label="Or in a Next.js layout, without installing anything" code={`import { ${nextName(font)} } from "next/font/google";\n\nconst ${font.kind === "mono" ? "mono" : role} = ${nextName(font)}({ subsets: ["latin"]${font.variable ? "" : `, weight: "${font.main}"`}, variable: "--font-${id}" });`} /> : null}
      </section>

      {pairs.length ? (
        <section aria-labelledby="pairs">
          <h2 id="pairs">Already paired</h2>
          <ul className="font-pairs">{pairs.map((pair) => <li key={pair.id}><Link href={`/fonts/pairs#${pair.id}`}>{pair.name}</Link> <span className="quiet">{pair.display.name} with {pair.body.name}</span></li>)}</ul>
        </section>
      ) : null}
      <nav className="pager" aria-label="More fonts">
        {previous ? <Link href={`/fonts/${previous.id}`} rel="prev"><span>Previous</span>{previous.name}</Link> : <span />}
        {next ? <Link href={`/fonts/${next.id}`} rel="next"><span>Next</span>{next.name}</Link> : <span />}
      </nav>
    </main>
  );
}
