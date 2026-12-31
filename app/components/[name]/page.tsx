import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { FAMILIES, familyOf, inFamily, isSection, ITEMS } from "../../../lib/catalogue";
import { jsx } from "../../../lib/code";
import { DOCS } from "../../../lib/docs";
import { highlight } from "../../../lib/highlight";
import { exportsOf, propTables } from "../../../lib/props";
import { sample } from "../../../lib/samples";
import { GITHUB_URL, installCommand } from "../../../lib/site";
import { CopyButton, Install } from "../../copy";
import { PreviewFrame } from "../../preview-frame";
import { Breadcrumbs } from "../../../src/components/breadcrumbs";

type Params = { params: Promise<{ name: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => ITEMS.map(({ name }) => ({ name }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { name } = await params;
  const item = ITEMS.find((entry) => entry.name === name);
  if (!item) return {};
  const title = `${item.title} React component`;
  const url = `/components/${name}`;
  return { title, description: item.description, alternates: { canonical: url }, openGraph: { title, description: item.description, url } };
}

async function Code({ code, language = "tsx", label }: { code: string; language?: string; label: string }) {
  return (
    <div className="code">
      <div className="code-bar"><span>{label}</span><CopyButton text={code} /></div>
      <div tabIndex={0} role="region" aria-label={label} dangerouslySetInnerHTML={{ __html: await highlight(code, language) }} />
    </div>
  );
}

/** Two of everything is enough to show the shape. */
const brief = (value: unknown): unknown =>
  Array.isArray(value) ? value.slice(0, 2).map(brief)
    : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, brief(entry)]))
      : value;

export default async function ComponentPage({ params }: Params) {
  const { name } = await params;
  const index = ITEMS.findIndex((entry) => entry.name === name);
  const item = ITEMS[index];
  const doc = DOCS[name];
  if (!item || !doc) notFound();
  const family = familyOf(item);
  const tables = doc.props ? [{ name: "Props", props: doc.props, also: undefined }] : name === "theme" ? [] : propTables(item.files[0]!);
  const parts = name === "theme" ? [] : exportsOf(item.files[0]!);
  const usage = doc.usage ?? jsx(name, brief(sample(name)) as Record<string, unknown>);
  const example = parts.length ? `import { ${parts.join(", ")} } from "@/components/ui/${name}";\n\n${usage}` : usage;
  const sources = await Promise.all(
    item.files.map(async (file) => ({ file, code: await readFile(path.join(process.cwd(), "src", file.replace(/^src\//, "")), "utf8") })),
  );
  const previous = ITEMS[index - 1];
  const next = ITEMS[index + 1];

  return (
    <div className="docs">
      <nav className="sidebar" aria-label="Components">
        <ul>
          {FAMILIES.map((entry) => (
            <li key={entry.slug} data-on={entry === family || undefined}>
              <Link href={`/${entry.slug}`}>{entry.label}</Link>
              {entry === family ? (
                <ul>{inFamily(entry.slug).map((other) => <li key={other.name}><Link href={`/components/${other.name}`} aria-current={other.name === name ? "page" : undefined}>{other.title}</Link></li>)}</ul>
              ) : null}
            </li>
          ))}
        </ul>
      </nav>
      <main id="main" className="doc">
        <Breadcrumbs linkAs={Link} items={[{ label: "All", href: "/" }, ...(family ? [{ label: family.label, href: `/${family.slug}` }] : []), { label: item.title }]} />
        <h1>{item.title}</h1>
        <p className="lead">{item.description}</p>
        <PreviewFrame name={name} section={isSection(item)} />

        <h2>Install</h2>
        <Install command={installCommand(name)} />

        <h2>Use</h2>
        <Code code={example} label="Example" />

        {tables.map((table, at) => (
          <section key={table.name} aria-label={table.name}>
            {at ? <h3><code>{table.name}</code></h3> : <h2>Props</h2>}
            <div className="props" tabIndex={0} role="region" aria-label={`${table.name} table`}>
              <table>
                <thead><tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">What it does</th></tr></thead>
                <tbody>
                  {table.props.map((prop) => (
                    <tr key={prop.name}>
                      <th scope="row"><code>{prop.name}</code></th>
                      <td><code>{prop.type}</code></td>
                      <td>{prop.fallback ? <code>{prop.fallback}</code> : "None"}</td>
                      <td>{prop.about}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {table.also ? <p className="quiet">{table.also}</p> : null}
          </section>
        ))}

        {doc.notes ? <><h2>Good to know</h2><ul className="notes">{doc.notes.map((note) => <li key={note}>{note}</li>)}</ul></> : null}

        <h2>Source</h2>
        {sources.map(({ file, code }) => <Code key={file} code={code} label={file.split("/").pop()!} language={file.endsWith(".css") ? "css" : "tsx"} />)}
        <p className="quiet"><a href={`${GITHUB_URL}/blob/main/${item.files[0]}`}>View {item.title} on GitHub</a></p>

        <nav className="pager" aria-label="More components">
          {previous ? <Link href={`/components/${previous.name}`} rel="prev"><span>Previous</span>{previous.title}</Link> : <span />}
          {next ? <Link href={`/components/${next.name}`} rel="next"><span>Next</span>{next.title}</Link> : <span />}
        </nav>
      </main>
    </div>
  );
}
