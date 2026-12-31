import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FAMILIES, inFamily } from "../../lib/catalogue";
import { installCommand } from "../../lib/site";
import { Install } from "../copy";
import { Gallery } from "../gallery";
import { Demo } from "../demos";

type Params = { params: Promise<{ family: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => FAMILIES.map(({ slug }) => ({ family: slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { family: slug } = await params;
  const family = FAMILIES.find((entry) => entry.slug === slug);
  if (!family) return {};
  const title = `React ${family.label === "FAQs" ? "FAQ sections" : family.label.toLowerCase()}`;
  const description = `${family.about} ${inFamily(slug).map((item) => item.title).join(", ")}. Free and open source.`;
  return { title, description, alternates: { canonical: `/${slug}` }, openGraph: { title, description, url: `/${slug}` } };
}

export default async function FamilyPage({ params }: Params) {
  const { family: slug } = await params;
  const index = FAMILIES.findIndex((entry) => entry.slug === slug);
  const family = FAMILIES[index];
  if (!family) notFound();
  const items = inFamily(slug);
  const previous = FAMILIES[index - 1];
  const next = FAMILIES[index + 1];
  return (
    <main id="main" className="family">
      <header>
        <h1>{family.label}</h1>
        <p className="lead">{family.about}</p>
        <Install command={installCommand(...items.map((item) => item.name))} />
      </header>
      {family.group === "sections" ? (
        <ul className="showcase">
          {items.map((item) => (
            <li key={item.name}>
              <Link href={`/components/${item.name}`}><strong>{item.title}</strong><span>{item.description}</span></Link>
              <Demo name={item.name} lazy />
            </li>
          ))}
        </ul>
      ) : <Gallery items={items} />}
      <nav className="pager" aria-label="More kinds">
        {previous ? <Link href={`/${previous.slug}`} rel="prev"><span>Previous</span>{previous.label}</Link> : <span />}
        {next ? <Link href={`/${next.slug}`} rel="next"><span>Next</span>{next.label}</Link> : <span />}
      </nav>
    </main>
  );
}
