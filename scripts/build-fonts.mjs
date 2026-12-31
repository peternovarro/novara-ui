/**
 * Reads fonts/list.mjs and fetches everything else about each font: who made it, its licence, the weights it
 * has and one file to show it with. Writes fonts.json, pairs.json, public/fonts and the stylesheets in
 * src/styles/type. Run it with `npm run fonts` after changing the list. It needs the internet, so it is
 * not part of the build.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import { FONTS, MAKERS, PAIRS } from "../fonts/list.mjs";

const OPEN = { "OFL-1.1": /SIL Open Font License/i, "Apache-2.0": /Apache License/i, "CC0-1.0": /CC0|public domain/i, Unlicense: /unlicense|public domain/i };
const fresh = process.argv.includes("--fresh");
const old = !fresh && existsSync("fonts.json") ? Object.fromEntries(JSON.parse(readFileSync("fonts.json", "utf8")).map((font) => [font.id, font])) : {};

async function get(url, as = "text") {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url).catch(() => null);
    if (response?.ok) return as === "bytes" ? Buffer.from(await response.arrayBuffer()) : response[as]();
    if (response?.status === 404 || attempt === 3) throw new Error(`${response?.status ?? "No answer"} from ${url}`);
    await new Promise((done) => setTimeout(done, 600 * 2 ** attempt));
  }
}
const quoted = (text, key) => text.match(new RegExp(`^\\s*${key}: "([^"]+)"`, "m"))?.[1];

/** The copyright line stored inside a woff2 file, for fonts whose licence file does not name a person. */
function signed(bytes) {
  let at = 48;
  const number = () => {
    for (let value = 0; ; ) {
      const byte = bytes[at++];
      value = (value << 7) | (byte & 127);
      if (!(byte & 128)) return value;
    }
  };
  let before = 0;
  let name;
  for (let table = bytes.readUInt16BE(12); table--; ) {
    const flags = bytes[at++];
    const tag = flags & 63;
    if (tag === 63) at += 4;
    const plain = number();
    // glyf and loca are packed unless they say otherwise. Every other table is the other way round.
    const packed = tag === 10 || tag === 11 ? flags >> 6 !== 3 : flags >> 6 !== 0;
    const length = packed ? number() : plain;
    if (tag === 5) name = [before, before + length];
    before += length;
  }
  if (!name) return "";
  const table = brotliDecompressSync(bytes.subarray(at, at + bytes.readUInt32BE(20))).subarray(...name);
  const texts = table.readUInt16BE(4);
  return Array.from({ length: table.readUInt16BE(2) }, (_, index) => 6 + index * 12)
    .filter((row) => table.readUInt16BE(row + 6) === 0)
    .map((row) => table.subarray(texts + table.readUInt16BE(row + 10)).subarray(0, table.readUInt16BE(row + 8)))
    .map((text) => (text[0] === 0 ? Buffer.from(text).swap16().toString("utf16le") : text.toString("latin1")))
    .join(" ");
}

const simple = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** Every part of every name has to be there. */
const credited = (by, proof) => simple(by).split(/[\s,]+/).every((part) => simple(proof).includes(part));

async function google(id) {
  const folder = id.replaceAll("-", "");
  for (const licence of ["ofl", "apache"]) {
    try {
      return await get(`https://raw.githubusercontent.com/google/fonts/main/${licence}/${folder}/METADATA.pb`);
    } catch (error) {
      if (!String(error).includes("404")) throw error;
    }
  }
  throw new Error(`${id}: not in the Google Fonts repository`);
}

/** The most useful cut of a variable font: optical sizes when it has them, then weight, then everything. */
const CUTS = ["opsz", "wght", "wdth", "standard", "full"];

async function build(id, kind, note, extra, entry) {
  const base = `@fontsource${entry.variable ? "-variable" : ""}/${id}`;
  const { version } = await get(`https://data.jsdelivr.com/v1/packages/npm/${base}/resolved`, "json");
  const root = `https://cdn.jsdelivr.net/npm/${base}@${version}`;
  const paths = (await get(`https://data.jsdelivr.com/v1/packages/npm/${base}@${version}?structure=flat`, "json")).files.map((file) => file.name);
  const text = await get(`${root}/LICENSE`);
  if (!OPEN[entry.license]?.test(text)) throw new Error(`${id}: the licence file does not say ${entry.license}`);

  const credit = {};
  if (entry.type === "google") {
    const meta = await google(id);
    credit.by = quoted(meta, "designer");
    credit.home = `https://fonts.google.com/specimen/${entry.family.replaceAll(" ", "+")}`;
    credit.source = quoted(meta, "repository_url") ?? entry.source;
  } else {
    credit.by = extra.by;
    credit.home = credit.source = MAKERS[id] ?? (await get(`https://api.fontsource.org/v1/fonts/${id}`, "json")).source;
  }
  if (!credit.by) throw new Error(`${id}: nobody is credited`);

  const cut = CUTS.find((name) => paths.includes(`/files/${id}-latin-${name}-normal.woff2`));
  if (extra.weight && !entry.weights.includes(extra.weight)) throw new Error(`${id} comes in ${entry.weights.join(", ")}, not ${extra.weight}`);
  const main = extra.weight ?? (entry.weights.includes(400) ? 400 : entry.weights[0]);
  const names = entry.variable ? [[main, `${id}-latin-${cut}-normal.woff2`]] : [...new Set([main, ...(extra.text && entry.weights.includes(700) ? [700] : [])])].map((weight) => [weight, `${id}-latin-${weight}-normal.woff2`]);
  const files = [];
  for (const [weight, name] of names) {
    const file = `${id}${files.length ? `-${weight}` : ""}.woff2`;
    writeFileSync(`public/fonts/${file}`, await get(`${root}/files/${name}`, "bytes"));
    files.push({ weight, file });
  }
  if (entry.type !== "google" && !MAKERS[id] && !credited(credit.by, text + signed(readFileSync(`public/fonts/${files[0].file}`)))) throw new Error(`${id}: neither the licence nor the font names ${credit.by}`);
  writeFileSync(`public/fonts/licences/${id}.txt`, text);
  const sheet = entry.variable && cut !== "wght" ? `/${cut}.css` : "";
  const family = (await get(`${root}${sheet || "/index.css"}`)).match(/font-family:\s*['"]([^'"]+)/)[1];
  return {
    id, name: entry.family, kind, note, text: extra.text, main, ...credit, from: extra.from, licence: entry.license, google: entry.type === "google" || undefined,
    dafont: extra.dafont && `https://www.dafont.com/${extra.dafont}.font`,
    weights: entry.weights, variable: entry.variable || undefined, italic: entry.styles.includes("italic") || undefined,
    package: base, version, sheet: sheet || undefined, family, files,
  };
}

mkdirSync("public/fonts/licences", { recursive: true });
const database = Object.fromEntries((await get("https://api.fontsource.org/v1/fonts", "json")).map((entry) => [entry.id, entry]));
const jobs = Object.entries(FONTS).flatMap(([kind, list]) => list.map(([id, note, extra = {}]) => ({ id, kind, note, extra })));
const fonts = [];
const problems = [];
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let job; (job = jobs.shift()); ) {
    const at = fonts.push(null) - 1;
    try {
      if (!database[job.id]) throw new Error(`${job.id}: not in the font database`);
      fonts[at] = await build(job.id, job.kind, job.note, job.extra, database[job.id]);
    } catch (error) {
      problems.push(error.message);
    }
  }
}));
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
const find = (id) => fonts.find((font) => font.id === id) ?? problems.push(`${id} is in a pair but not in the list`);
const LAST = { serif: "Georgia, serif", sans: "system-ui, sans-serif", loud: "Impact, sans-serif", script: "cursive", mono: "ui-monospace, monospace", gothic: "serif", pixel: "ui-monospace, monospace" };
/** Fontsource keeps one stylesheet per weight for fonts that are not variable. */
const sheets = (font, weights) => (font.variable ? [`${font.package}${font.sheet ?? ""}`] : font.weights.filter((weight) => weights.includes(weight)).map((weight) => `${font.package}/${weight}.css`));
const LICENCES = { "OFL-1.1": "SIL Open Font License 1.1", "Apache-2.0": "Apache License 2.0", "CC0-1.0": "CC0, public domain", Unlicense: "Unlicense, public domain" };

mkdirSync("src/styles/type", { recursive: true });
const registry = JSON.parse(readFileSync("registry.json", "utf8"));
const short = (font) => ({ id: font.id, name: font.name, last: LAST[font.kind] });
registry.items = registry.items.filter((item) => item.categories[0] !== "fonts");
for (const pair of PAIRS) {
  const [display, body] = [find(pair.display), find(pair.body)];
  for (const weight of pair.weights) if (!display.weights?.includes(weight)) problems.push(`${pair.id}: ${display.name} has no ${weight}`);
  const credit = (font) => `   ${font.name} by ${font.by.replace(/\.$/, "")}. ${LICENCES[font.licence]}.\n   ${font.home}\n`;
  const css = `/* ${pair.name}: ${display.name} with ${body.name}.\n${credit(display)}${credit(body)}   The files come from the Fontsource packages, so visitors never contact Google. */\n${[...new Set([...sheets(display, pair.weights), ...sheets(body, [400, 500, 600, 700])])].map((sheet) => `@import "${sheet}";`).join("\n")}

/* Twice, so it wins over novara.css in whichever order you import them. */
:root:root {
  --novara-font-display: "${display.family}", ${LAST[display.kind]};
  --novara-font-body: "${body.family}", ${LAST[body.kind]};
  --novara-weight-display: ${pair.weights[0]};
  --novara-weight-title: ${pair.weights[1]};
}
`;
  writeFileSync(`src/styles/type/${pair.id}.css`, css);
  registry.items.push({
    name: `type-${pair.id}`,
    type: "registry:item",
    title: `${pair.name} fonts`,
    categories: ["fonts"],
    description: `${display.name} with ${body.name}. ${pair.about}`,
    dependencies: [...new Set([display, body].map((font) => font.package))],
    files: [{ path: `src/styles/type/${pair.id}.css`, type: "registry:file", target: "~/novara-type.css" }],
    docs: 'Import "./novara-type.css" beside "./novara.css". Both fonts are free for commercial use. Their makers are named in the file.',
  });
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
writeFileSync("pairs.json", `[\n${PAIRS.map((pair) => JSON.stringify({ ...pair, display: short(find(pair.display)), body: short(find(pair.body)) })).join(",\n")}\n]\n`);
writeFileSync("registry.json", `${JSON.stringify(registry, null, 2)}\n`);

// One rule per file, for this website only. The names are our own so they never clash with an installed copy.
const faces = fonts.flatMap((font) => font.files.map(({ weight, file }) => `@font-face{font-family:"nf-${font.id}";src:url(/fonts/${file}) format("woff2");font-weight:${font.variable && font.weights.length > 1 ? `${font.weights[0]} ${font.weights.at(-1)}` : weight};font-display:block}`));
writeFileSync("public/fonts/faces.css", `${faces.join("\n")}\n`);

const kept = new Set(fonts.flatMap((font) => font.files.map(({ file }) => file)));
for (const file of readdirSync("public/fonts")) if (file.endsWith(".woff2") && !kept.has(file)) unlinkSync(`public/fonts/${file}`);
for (const file of readdirSync("public/fonts/licences")) if (!fonts.some((font) => `${font.id}.txt` === file)) unlinkSync(`public/fonts/licences/${file}`);
writeFileSync("fonts.json", `[\n${fonts.map((font) => JSON.stringify(font)).join(",\n")}\n]\n`);
console.log(`${fonts.length} fonts, ${PAIRS.length} pairs, ${Object.keys(old).length ? `${fonts.filter((font) => !old[font.id]).length} new` : "all new"}`);
