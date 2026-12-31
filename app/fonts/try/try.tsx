"use client";

import * as React from "react";
import { type FontDetails, inspect, isZip, type Unpacked, unpack, weigh } from "../../../lib/font-file";
import { Button } from "../../../src/components/button";
import { FileDrop } from "../../../src/components/file-drop";
import { Input } from "../../../src/components/input";
import { Select } from "../../../src/components/select";

const EMPTY: Unpacked = { fonts: [], notes: [], unread: [] };
const VERDICTS = { open: "Looks open", closed: "Not for business use", unknown: "The file does not say" };

/** Shows a font from the visitor's own disk. The file never leaves the browser. */
export function TryFont({ partners }: { partners: { value: string; label: string; face: string }[] }) {
  const [font, setFont] = React.useState<(FontDetails & { family: string }) | null>(null);
  const [box, setBox] = React.useState<Unpacked>(EMPTY);
  const [chosen, setChosen] = React.useState("0");
  const [error, setError] = React.useState("");
  const [words, setWords] = React.useState("Last boat home, ten past six");
  const [partner, setPartner] = React.useState(partners[0]!.value);
  const added = React.useRef<FontFace | null>(null);
  React.useEffect(() => () => void (added.current && document.fonts.delete(added.current)), []);

  const attempt = async (work: () => Promise<void>) => {
    setError("");
    try {
      await work();
    } catch (problem) {
      setFont(null);
      setBox(EMPTY);
      setError(problem instanceof Error && problem.message.startsWith("That ") ? problem.message : "This browser could not read that file. It may be damaged.");
    }
  };
  const wear = async (from: Unpacked, index: number) => {
    const { bytes } = from.fonts[index]!;
    const details = await inspect(bytes);
    const family = `own-${Date.now().toString(36)}`;
    const face = await new FontFace(family, bytes).load();
    if (added.current) document.fonts.delete(added.current);
    document.fonts.add(face);
    added.current = face;
    setBox(from);
    setChosen(String(index));
    setFont({ ...details, ...weigh(details, from.notes), family });
    if (details.name) setWords(details.name);
  };
  const load = (files: File[]) => attempt(async () => {
    const file = files.at(-1);
    if (!file) {
      setFont(null);
      return setBox(EMPTY);
    }
    const bytes = await file.arrayBuffer();
    const from = isZip(bytes) ? await unpack(bytes) : { ...EMPTY, fonts: [{ name: file.name, bytes }] };
    // Start with the plainest one, not whichever came first in the alphabet.
    await wear(from, Math.max(0, from.fonts.findIndex(({ name }) => /regular|book|roman/i.test(name))));
  });

  return (
    <div className="try">
      <div className="try-side">
        <FileDrop label="Drop a font file" hint="A ZIP from DaFont, or a TTF, OTF or WOFF. It stays on your device." accept=".zip,.ttf,.otf,.woff,.woff2,application/zip,font/ttf,font/otf,font/woff,font/woff2" maxSize={40} multiple={false} onFilesChange={load} />
        {error ? <p role="alert" className="try-error">{error}</p> : null}
        {font ? (
          <div className="try-verdict" data-verdict={font.verdict} role="status">
            <strong>{VERDICTS[font.verdict]}</strong>
            <p>{font.why}</p>
            <dl>
              {([["Font", font.name], ["Made by", font.maker], ["Copyright", font.copyright], ["Licence", font.licence], ["Licence page", font.licenceUrl]] as const).map(([label, value]) => value ? <div key={label}><dt>{label}</dt><dd>{value}</dd></div> : null)}
            </dl>
            {box.notes.map((note) => (
              <details key={note.name}>
                <summary>Read {note.name}</summary>
                <pre tabIndex={0}>{note.text}</pre>
              </details>
            ))}
            {box.unread.length ? <p className="quiet">Also in the download, and worth reading: {box.unread.join(", ")}.</p> : null}
          </div>
        ) : null}
        {box.fonts.length > 1 ? <Select id="which" label="Which one" value={chosen} onChange={(event) => void attempt(() => wear(box, Number(event.target.value)))} options={box.fonts.map(({ name }, index) => ({ value: String(index), label: name.replace(/\.\w+$/, "") }))} /> : null}
        <Input id="own-words" label="Your words" value={words} maxLength={80} onChange={(event) => setWords(event.target.value)} />
        <Select id="partner" label="With this for the text" value={partner} onChange={(event) => setPartner(event.target.value)} options={partners} />
      </div>
      <div className="pair try-page" data-novara-theme="light" style={{ "--novara-font-display": font ? `"${font.family}", serif` : undefined, "--novara-font-body": partners.find((entry) => entry.value === partner)!.face, "--novara-weight-display": 400 } as React.CSSProperties}>
        <p className="pair-headline">{words || "Your words"}</p>
        <div>
          <p>The evening ferry leaves at ten past six. If the wind is up, stand on the left side: that is where the dolphins come.</p>
          <dl><div><dt>Adult</dt><dd>£14</dd></div><div><dt>Child</dt><dd>Free</dd></div></dl>
          <span inert><Button tabIndex={-1}>Book a crossing</Button></span>
        </div>
      </div>
    </div>
  );
}
