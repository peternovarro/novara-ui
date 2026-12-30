import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { CATEGORIES, ITEMS } from "../../../lib/catalogue";
import { DOCS } from "../../../lib/docs";
import { highlight } from "../../../lib/highlight";
import { GITHUB_URL, installCommand } from "../../../lib/site";
import { CopyButton, Install } from "../../copy";
import { Demo } from "../../demos";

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

export default async function ComponentPage({ params }: Params) {
  const { name } = await params;
  const index = ITEMS.findIndex((entry) => entry.name === name);
  const item = ITEMS[index];
  const doc = DOCS[name];
  if (!item || !doc) notFound();
  const sources = await Promise.all(
    item.files.map(async (file) => ({ file, code: await readFile(path.join(process.cwd(), "src", file.replace(/^src\//, "")), "utf8") })),
  );
  const previous = ITEMS[index - 1];
  const next = ITEMS[index + 1];

  return (
    <div className="docs">
      <nav className="sidebar" aria-label="Components">
        {CATEGORIES.map((category) => (
          <div key={category.value}>
            <p>{category.label}</p>
            <ul>
              {ITEMS.filter((entry) => entry.category === category.value).map((entry) => (
                <li key={entry.name}><Link href={`/components/${entry.name}`} aria-current={entry.name === name ? "page" : undefined}>{entry.title}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <main id="main" className="doc">
        <h1>{item.title}</h1>
        <p className="lead">{item.description}</p>
        <div id="preview" className="preview"><Demo name={name} /></div>

        <h2>Install</h2>
        <Install command={installCommand(name)} />

        <h2>Use</h2>
        <Code code={doc.usage} label="Example" />

        {doc.props ? (
          <>
            <h2>Props</h2>
            <div className="props" tabIndex={0} role="region" aria-label="Props">
              <table>
                <thead><tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">What it does</th></tr></thead>
                <tbody>
                  {doc.props.map((prop) => (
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
          </>
        ) : null}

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
