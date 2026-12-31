export interface Verdict {
  verdict: "open" | "closed" | "unknown";
  why: string;
}
export interface FontDetails extends Verdict {
  name?: string;
  maker?: string;
  copyright?: string;
  licence?: string;
  licenceUrl?: string;
}
export interface Unpacked {
  fonts: { name: string; bytes: ArrayBuffer }[];
  notes: { name: string; text: string }[];
  /** Papers in formats this cannot read, such as a PDF. */
  unread: string[];
}

const NAMES = { copyright: 0, name: 4, maker: 9, foundry: 8, licence: 13, licenceUrl: 14 };

async function inflate(bytes: Uint8Array, format: CompressionFormat) {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream(format));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** One table out of a TTF, OTF or WOFF file. */
async function table(view: DataView, wanted: string) {
  const web = view.getUint32(0) === 0x774f4646;
  const count = view.getUint16(web ? 12 : 4);
  for (let row = web ? 44 : 12, index = 0; index < count; index++, row += web ? 20 : 16) {
    const tag = String.fromCharCode(...new Uint8Array(view.buffer, view.byteOffset + row, 4));
    if (tag !== wanted) continue;
    const at = view.getUint32(row + (web ? 4 : 8));
    const length = view.getUint32(row + (web ? 8 : 12));
    const bytes = new Uint8Array(view.buffer, view.byteOffset + at, length);
    const plain = web && length < view.getUint32(row + 12) ? await inflate(bytes, "deflate") : bytes;
    return new DataView(plain.buffer, plain.byteOffset, plain.byteLength);
  }
  return null;
}

function texts(view: DataView) {
  const found: Record<number, string> = {};
  const start = view.getUint16(4);
  for (let index = 0; index < view.getUint16(2); index++) {
    const row = 6 + index * 12;
    const platform = view.getUint16(row);
    const bytes = new Uint8Array(view.buffer, view.byteOffset + start + view.getUint16(row + 10), view.getUint16(row + 8));
    const text = new TextDecoder(platform === 1 ? "macintosh" : "utf-16be").decode(bytes).trim();
    // English for Windows is the most carefully filled in.
    if (text && (platform === 3 && view.getUint16(row + 4) === 0x409 || !(view.getUint16(row + 6) in found))) found[view.getUint16(row + 6)] = text;
  }
  return found;
}

/** Reads what a font file says about itself. It is a first check, not legal advice: the file can be wrong or silent. */
export async function inspect(file: ArrayBuffer): Promise<FontDetails> {
  const view = new DataView(file);
  const kind = view.byteLength > 12 ? view.getUint32(0) : 0;
  if (kind === 0x774f4632) return { verdict: "unknown", why: "WOFF2 files keep their details packed away. Drop the TTF or OTF from the same download to see who made it." };
  if (![0x00010000, 0x4f54544f, 0x74727565, 0x774f4646].includes(kind)) throw new Error("That is not a font file. Look for one ending in .ttf, .otf, .woff or .woff2.");
  const [name, metrics] = await Promise.all([table(view, "name"), table(view, "OS/2")]);
  const say = name ? texts(name) : {};
  const details = { name: say[NAMES.name], maker: say[NAMES.maker] ?? say[NAMES.foundry], copyright: say[NAMES.copyright], licence: say[NAMES.licence], licenceUrl: say[NAMES.licenceUrl] };
  const said = judge([details.name, details.copyright, details.licence, details.licenceUrl].join(" "), "The font file");
  if (said) return { ...details, ...said };
  if (metrics && metrics.byteLength > 9 && (metrics.getUint16(8) & 0xf) === 2) return { ...details, verdict: "closed", why: "The file is marked as not to be embedded, and a website embeds its fonts. Ask the maker first." };
  return { ...details, verdict: "unknown", why: "The file does not say what you may do. Look for a readme in the download, or ask the maker." };
}

/** What a piece of writing allows, or null when it does not say. When in doubt, the answer is no or ask. */
export function judge(words: string, where: string): Verdict | null {
  // The whole licence was included, so nothing in it needs guessing.
  if (/SIL OPEN FONT LICEN[SC]E\s+Version 1\.\d[\s\S]*PERMISSION & CONDITIONS/i.test(words)) return { verdict: "open", why: `${where} carries the whole SIL Open Font License, which allows websites and paid work.` };
  if (/personal use only|only (?:free )?for personal|non-?\s?commercial|\bdemo\b|\btrial\b|shareware|evaluation/i.test(words)) return { verdict: "closed", why: `${where} limits it to personal or non-commercial use, or calls it a demo. Buy a licence or ask the maker before it goes on a business website.` };
  if (/personal(?: use)?\s*(?:and|or|&|\/|\+)\s*commercial/i.test(words)) return { verdict: "unknown", why: `${where} mentions both personal and commercial use. Read the exact words before you use it for business.` };
  if (/personal use/i.test(words)) return { verdict: "closed", why: `${where} says it is for personal use. Buy a licence or ask the maker before it goes on a business website.` };
  if (/open font licen[sc]e|\bOFL\b|scripts\.sil\.org|openfontlicense|apache licen[sc]e|public domain|\bCC0\b/i.test(words)) return { verdict: "open", why: `${where} names an open licence, which allows websites and paid work. Read the licence in the download to be sure.` };
  return null;
}

/** The font's own words and the papers it came with, taken together. A no from either is a no. */
export function weigh(font: Verdict, notes: Unpacked["notes"]): Verdict {
  if (font.verdict === "closed") return font;
  const said = notes.map((note) => judge(note.text, note.name)).filter((verdict) => verdict !== null);
  return said.find((entry) => entry.verdict === "closed") ?? said.find((entry) => entry.verdict === "unknown") ?? said[0] ?? font;
}

const stem = (name: string) => name.replace(/\.\w+$/, "").toLowerCase();
export const isZip = (file: ArrayBuffer) => file.byteLength > 4 && new DataView(file).getUint32(0) === 0x504b0304;

/** The fonts and text files inside a ZIP, which is how DaFont and most makers send them. */
export async function unpack(file: ArrayBuffer): Promise<Unpacked> {
  const view = new DataView(file);
  const found: Unpacked = { fonts: [], notes: [], unread: [] };
  let end = view.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("That ZIP is damaged. Try downloading it again.");
  let row = view.getUint32(end + 16, true);
  for (let left = view.getUint16(end + 10, true); left > 0; left--) {
    const [packing, size, path, extra, comment, at] = [view.getUint16(row + 10, true), view.getUint32(row + 20, true), view.getUint16(row + 28, true), view.getUint16(row + 30, true), view.getUint16(row + 32, true), view.getUint32(row + 42, true)];
    const full = new TextDecoder().decode(new Uint8Array(file, row + 46, path));
    row += 46 + path + extra + comment;
    const name = full.split("/").pop()!;
    // Macs leave a shadow of every file in here.
    if (full.startsWith("__MACOSX") || name.startsWith("._")) continue;
    if (/\.(pdf|docx?)$/i.test(name)) found.unread.push(name);
    if (!/\.(ttf|otf|woff|txt|rtf|html?)$/i.test(name) || ![0, 8].includes(packing)) continue;
    // The same font often comes as a TTF, an OTF and a WOFF.
    if (found.fonts.some((font) => stem(font.name) === stem(name))) continue;
    const packed = new Uint8Array(file, at + 30 + view.getUint16(at + 26, true) + view.getUint16(at + 28, true), size);
    const bytes = packing ? await inflate(packed, "deflate-raw") : packed.slice();
    if (/\.(ttf|otf|woff)$/i.test(name)) found.fonts.push({ name, bytes: bytes.buffer });
    else found.notes.push({ name, text: plain(name, bytes) });
  }
  if (!found.fonts.length) throw new Error("That ZIP has no TTF, OTF or WOFF font in it.");
  return found;
}

/** Just the words. Older readmes were saved before everybody agreed on UTF-8. */
function plain(name: string, bytes: Uint8Array) {
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    text = new TextDecoder("windows-1252").decode(bytes);
  }
  if (/\.rtf$/i.test(name)) text = text.replace(/\{\\(?:fonttbl|colortbl|stylesheet|info|\*)(?:[^{}]|\{[^{}]*\})*\}/g, "").replace(/\\(?:\r?\n|(?:par|line)\b ?)/g, "\n").replace(/\\'[\da-f]{2}/gi, "’").replace(/\\[a-z]+-?\d* ?|[{}]/gi, "");
  if (/\.html?$/i.test(name)) text = text.replace(/<(head|style|script)\b[\s\S]*?<\/\1>/gi, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
  return text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
