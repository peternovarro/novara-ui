"use client";

import Link from "next/link";
import * as React from "react";
import { KINDS } from "../../lib/pairs";
import { Input } from "../../src/components/input";
import { Select } from "../../src/components/select";
import { Slider } from "./slider";

export interface Specimen {
  id: string;
  name: string;
  kind: string;
  /** The whole font-family value. */
  face: string;
  weight: number;
  by: string;
  facts: string;
  text: boolean;
  source: "google" | "maker";
  dafont: boolean;
}

const SOURCES = [
  { value: "all", label: "Everywhere" },
  { value: "google", label: "Google Fonts" },
  { value: "maker", label: "Independent makers" },
  { value: "dafont", label: "Also on DaFont" },
];

/** Every font as one line. Each fetches its file only when it is about to be seen. */
export function Specimens({ fonts }: { fonts: readonly Specimen[] }) {
  const [words, setWords] = React.useState("");
  const [size, setSize] = React.useState(64);
  const [kind, setKind] = React.useState("all");
  const [source, setSource] = React.useState("all");
  const list = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (innerWidth < 700) setSize(44);
    const watch = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        (target as HTMLElement).dataset.near = "";
        watch.unobserve(target);
      }
    }, { rootMargin: "500px 0px" });
    list.current?.querySelectorAll("li").forEach((row) => watch.observe(row));
    return () => watch.disconnect();
  }, []);

  const fits = (font: Specimen) => (kind === "all" || font.kind === kind || (kind === "text" && font.text)) && (source === "all" || font.source === source || (source === "dafont" && font.dafont));
  const shown = fonts.filter(fits).length;
  return (
    <>
      <div className="tester">
        <div className="tester-words">
          <Input id="words" label="Your words" placeholder="Type your business name" value={words} maxLength={80} autoComplete="off" onChange={(event) => setWords(event.target.value)} />
        </div>
        <div className="tester-more">
          <Select id="kind" label="Kind" value={kind} onChange={(event) => setKind(event.target.value)} options={[{ value: "all", label: "Every kind" }, { value: "text", label: "Good for paragraphs" }, ...KINDS.map(({ value, label }) => ({ value, label }))]} />
          <Select id="source" label="From" value={source} onChange={(event) => setSource(event.target.value)} options={SOURCES} />
          <Slider id="size" label="Size" min={24} max={160} step={4} value={size} onChange={setSize} />
          <p role="status" className="quiet">{shown === 1 ? "1 font" : `${shown} fonts`}</p>
        </div>
      </div>
      <div ref={list} style={{ "--size": `${size}px` } as React.CSSProperties}>
        {KINDS.map((group) => {
          const rows = fonts.filter((font) => font.kind === group.value);
          return (
            <section key={group.value} id={group.value} className="specimens" aria-labelledby={`${group.value}-title`} hidden={!rows.some(fits)}>
              <h2 id={`${group.value}-title`}>{group.label}</h2>
              <p className="quiet">{group.about}</p>
              <ul>
                {rows.map((font) => (
                  <li key={font.id} hidden={!fits(font)}>
                    <Link href={`/fonts/${font.id}`} prefetch={false}>
                      <span className="specimen" style={{ "--face": font.face, fontWeight: font.weight } as React.CSSProperties}>{words.trim() ? words : font.name}</span>
                      <span className="specimen-about"><strong>{font.name}</strong><span>{font.by}</span><span>{font.facts}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        {shown ? null : <p className="quiet specimens-none">Nothing matches both. Try a different kind, or take fonts from everywhere.</p>}
      </div>
    </>
  );
}
