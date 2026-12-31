// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { deflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { inspect, judge, unpack, weigh } from "../lib/font-file";
import { FONTS, LICENCES, sheets } from "../lib/fonts";
import { PAIR_SAMPLES } from "../lib/pair-samples";
import { HOUSE, PAIRS } from "../lib/pairs";
import registry from "../registry.json";

describe("fonts", () => {
  it("credits every maker, under a licence that allows paid work", () => {
    for (const font of FONTS) {
      expect(font.by, font.id).toBeTruthy();
      expect(font.home, font.id).toMatch(/^https:\/\//);
      expect(LICENCES, font.id).toHaveProperty([font.licence]);
      expect(font.note, font.id).toBeTruthy();
    }
    expect(new Set(FONTS.map((font) => font.id)).size).toBe(FONTS.length);
  });

  it("serves every font with its licence beside it", () => {
    const faces = readFileSync("public/fonts/faces.css", "utf8");
    for (const font of FONTS) {
      expect(existsSync(`public/fonts/licences/${font.id}.txt`), `licence for ${font.id}`).toBe(true);
      expect(font.files.length, font.id).toBeGreaterThan(0);
      for (const { file } of font.files) {
        expect(existsSync(`public/fonts/${file}`), file).toBe(true);
        expect(faces).toContain(file);
      }
      expect(sheets(font).length, font.id).toBeGreaterThan(0);
    }
    // A visitor should never be sent to somebody else's server for a font.
    expect(faces).not.toMatch(/https?:/);
  });
});

describe("pairs", () => {
  it.each(PAIRS.map((pair) => pair.id))("%s has a sample, a stylesheet and an install that brings both fonts", (id) => {
    const pair = PAIRS.find((entry) => entry.id === id)!;
    const fonts = [pair.display.id, pair.body.id].map((name) => FONTS.find((font) => font.id === name)!);
    expect(fonts.every(Boolean)).toBe(true);
    expect(fonts[1]!.text, `${fonts[1]!.name} is set for reading`).toBe(true);
    expect(PAIR_SAMPLES).toHaveProperty(id);
    const item = registry.items.find((entry) => entry.name === `type-${id}`)! as { dependencies: string[]; files: { path: string; target: string }[] };
    const css = readFileSync(item.files[0]!.path, "utf8");
    for (const font of fonts) {
      const asked = css.split("\n").filter((line) => line.startsWith("@import") && line.includes(`"${font.package}`));
      expect(asked.length, font.name).toBeGreaterThan(0);
      expect(item.dependencies.some((entry) => entry.startsWith(font.package))).toBe(true);
      expect(css).toContain(font.family);
    }
    for (const token of ["font-display", "font-body", "weight-display", "weight-title"]) expect(css).toContain(`--novara-${token}:`);
  });

  it("starts with the house pair, and shows every pair once", () => {
    expect(PAIRS[0]!.id).toBe(HOUSE);
    expect(Object.keys(PAIR_SAMPLES).sort()).toEqual(PAIRS.map((pair) => pair.id).sort());
  });

  it("leaves no hole in the grid", () => {
    let open = 0;
    for (const [id, { wide }] of Object.entries(PAIR_SAMPLES)) {
      if (wide) expect(open % 2, `${id} is wide and follows a half-filled row`).toBe(0);
      else open++;
    }
    expect(open % 2).toBe(0);
  });
});

/** The smallest file with a name table that the reader accepts. */
function font(names: Record<number, string>, embedding = 0) {
  const texts = Object.entries(names).map(([id, text]) => ({ id: Number(id), bytes: Buffer.from(text, "utf16le").swap16() }));
  const table = Buffer.alloc(6 + texts.length * 12);
  table.writeUInt16BE(texts.length, 2);
  table.writeUInt16BE(table.length, 4);
  let offset = 0;
  texts.forEach(({ id, bytes }, index) => {
    [3, 1, 0x409, id, bytes.length, offset].forEach((value, column) => table.writeUInt16BE(value, 6 + index * 12 + column * 2));
    offset += bytes.length;
  });
  const metrics = Buffer.alloc(10);
  metrics.writeUInt16BE(embedding, 8);
  const tables: [string, Buffer][] = [["OS/2", metrics], ["name", Buffer.concat([table, ...texts.map((text) => text.bytes)])]];
  const head = Buffer.alloc(12 + tables.length * 16);
  head.writeUInt32BE(0x00010000, 0);
  head.writeUInt16BE(tables.length, 4);
  let at = head.length;
  tables.forEach(([tag, bytes], index) => {
    head.write(tag, 12 + index * 16, "latin1");
    head.writeUInt32BE(at, 20 + index * 16);
    head.writeUInt32BE(bytes.length, 24 + index * 16);
    at += bytes.length;
  });
  return Buffer.concat([head, ...tables.map(([, bytes]) => bytes)]);
}
const exact = (bytes: Buffer) => new Uint8Array(bytes).buffer as ArrayBuffer;

function zip(files: [string, Buffer][]) {
  const local: Buffer[] = [], central: Buffer[] = [];
  let at = 0;
  files.forEach(([name, bytes], index) => {
    const packed = index % 2 ? bytes : deflateRawSync(bytes);
    const shared = Buffer.alloc(26);
    shared.writeUInt16LE(index % 2 ? 0 : 8, 4);
    shared.writeUInt32LE(packed.length, 14);
    shared.writeUInt32LE(bytes.length, 18);
    shared.writeUInt16LE(Buffer.byteLength(name), 22);
    const row = Buffer.concat([Buffer.from("PK\x01\x02\0\0", "latin1"), shared, Buffer.alloc(14)]);
    row.writeUInt32LE(at, 42);
    const entry = Buffer.concat([Buffer.from("PK\x03\x04", "latin1"), shared, Buffer.from(name), packed]);
    local.push(entry);
    central.push(row, Buffer.from(name));
    at += entry.length;
  });
  const end = Buffer.alloc(22);
  end.write("PK\x05\x06", "latin1");
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(at, 16);
  return Buffer.concat([...local, ...central, end]);
}

describe("a visitor's own font", () => {
  it("reads who made it and what the file allows", async () => {
    expect(await inspect(exact(font({ 4: "Harbour Bold", 9: "Ida Vane", 13: "This Font Software is licensed under the SIL Open Font License, Version 1.1." })))).toMatchObject({ name: "Harbour Bold", maker: "Ida Vane", verdict: "open" });
    expect(await inspect(exact(font({ 4: "Harbour", 0: "Free for personal use only" })))).toMatchObject({ verdict: "closed" });
    expect(await inspect(exact(font({ 4: "Harbour" }, 2)))).toMatchObject({ verdict: "closed" });
    expect(await inspect(exact(font({ 4: "Harbour" })))).toMatchObject({ verdict: "unknown" });
    await expect(inspect(exact(Buffer.from("this is a letter to my aunt")))).rejects.toThrow("not a font file");
  });

  it.each([
    ["Free for personal use only. For commercial use, buy a licence.", "closed"],
    ["This font is free for PERSONAL USE.", "closed"],
    ["Free for personal and non-commercial use", "closed"],
    ["Free for personal and commercial use", "unknown"],
    ["Free for personal use and commercial use requires a licence", "unknown"],
    ["Released under the OFL", "open"],
    ["SIL OPEN FONT LICENSE Version 1.1 ... PERMISSION & CONDITIONS ... no trial or demo", "open"],
    ["Thank you for downloading my font!", undefined],
  ])("judges “%s”", (words, verdict) => expect(judge(words, "readme.txt")?.verdict).toBe(verdict));

  it("opens the ZIP it came in, and lets the readme overrule the font", async () => {
    const quiet = font({ 4: "Harbour" }), free = font({ 4: "Harbour", 13: "OFL" });
    const box = await unpack(exact(zip([["harbour/Harbour.ttf", quiet], ["harbour/read me.txt", Buffer.from("Caf\xe9: free for personal use", "latin1")], ["__MACOSX/harbour/._Harbour.ttf", quiet], ["harbour/Licence.pdf", Buffer.from("%PDF")], ["Harbour Bold.OTF", free], ["web/harbour.woff", quiet], ["Terms.rtf", Buffer.from("{\\rtf1{\\fonttbl{\\f0 Arial;}}\\f0 Hello\\par Not for sale}")], ["terms.html", Buffer.from("<head><title>x</title></head><p>Ask <b>first</b></p>")]])));
    expect(box.fonts.map((entry) => entry.name)).toEqual(["Harbour.ttf", "Harbour Bold.OTF"]);
    expect(box.notes).toEqual([{ name: "read me.txt", text: "Café: free for personal use" }, { name: "Terms.rtf", text: "Hello\nNot for sale" }, { name: "terms.html", text: expect.stringMatching(/^Ask\s+first$/) }]);
    expect(box.unread).toEqual(["Licence.pdf"]);
    expect(Buffer.from(box.fonts[0]!.bytes)).toEqual(quiet);
    expect(weigh(await inspect(box.fonts[1]!.bytes), box.notes)).toMatchObject({ verdict: "closed", why: expect.stringContaining("read me.txt") });
    expect(weigh(await inspect(box.fonts[1]!.bytes), [])).toMatchObject({ verdict: "open" });
    await expect(unpack(exact(zip([["readme.txt", Buffer.from("hi")]])))).rejects.toThrow("no TTF");
    await expect(unpack(exact(Buffer.concat([Buffer.from("PK\x03\x04", "latin1"), Buffer.alloc(60)])))).rejects.toThrow("damaged");
  });
});
