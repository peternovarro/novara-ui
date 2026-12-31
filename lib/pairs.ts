import type { CSSProperties } from "react";
import pairs from "../pairs.json";

interface PairFont {
  id: string;
  name: string;
  /** What to fall back on. */
  last: string;
}
export interface Pair {
  id: string;
  name: string;
  display: PairFont;
  body: PairFont;
  /** Headlines, then small titles. */
  weights: number[];
  suits: string;
  about: string;
}

export const PAIRS: Pair[] = pairs;
/** The fonts this site and every sample start with. */
export const HOUSE = "house";
export const pairOf = (id?: string) => PAIRS.find((pair) => pair.id === id);

/** public/fonts/faces.css gives every font here a name starting with nf. */
export const stack = ({ id, last }: Pick<PairFont, "id" | "last">) => `"nf-${id}", ${last}`;
/** Dresses everything inside an element in a pair. */
export const wear = (pair: Pair) => ({
  "--novara-font-display": stack(pair.display),
  "--novara-font-body": stack(pair.body),
  "--novara-weight-display": pair.weights[0],
  "--novara-weight-title": pair.weights[1],
  fontFamily: "var(--novara-font-body)",
}) as CSSProperties;

export const KINDS = [
  { value: "serif", label: "Serif", about: "Letters with feet, from book faces to front pages." },
  { value: "sans", label: "Sans", about: "Plain letters for interfaces, signs and most websites." },
  { value: "loud", label: "Headline", about: "For a few big words. Pair them with something quiet." },
  { value: "script", label: "Handwritten", about: "Pens, brushes and signatures." },
  { value: "mono", label: "Monospaced", about: "Typewriters and code. Every letter takes the same width." },
  { value: "gothic", label: "Blackletter", about: "Medieval, by way of newspapers and guitar amps." },
  { value: "pixel", label: "Pixel", about: "Drawn on a grid, for screens that remember 1985." },
] as const;
