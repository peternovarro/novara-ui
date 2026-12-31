import fonts from "../fonts.json";
import { KINDS, PAIRS } from "./pairs";

export interface Font {
  id: string;
  name: string;
  kind: (typeof KINDS)[number]["value"];
  note: string;
  /** Comfortable in a paragraph. */
  text?: boolean;
  /** The weight to show it in. */
  main: number;
  by: string;
  from?: string;
  licence: string;
  home: string;
  source: string;
  google?: boolean;
  dafont?: string;
  weights: number[];
  variable?: boolean;
  italic?: boolean;
  package: string;
  sheet?: string;
  family: string;
  files: { weight: number; file: string }[];
}

export const FONTS = fonts as Font[];
export const LICENCES: Record<string, { name: string; short: string }> = {
  "OFL-1.1": { name: "SIL Open Font License 1.1", short: "Use it anywhere, including work you are paid for. Do not sell the font files on their own." },
  "Apache-2.0": { name: "Apache License 2.0", short: "Use it anywhere, including work you are paid for. Keep the licence with the files if you pass them on." },
  "CC0-1.0": { name: "CC0, public domain", short: "The maker gave up all rights. A credit is still kind." },
  Unlicense: { name: "Unlicense, public domain", short: "The maker gave up all rights. A credit is still kind." },
};
export const makers = (font: Pick<Font, "by">) => font.by.replace(/, ([^,]+)$/, " and $1");
/** The full stop after a name, unless the name already ends in one, as Co. does. */
export const stop = (name: string) => (name.endsWith(".") ? "" : ".");
export const lastResort = (kind: Font["kind"]) => ({ serif: "serif", sans: "sans-serif", loud: "sans-serif", script: "cursive", mono: "monospace", gothic: "serif", pixel: "monospace" })[kind];
export const face = (font: Pick<Font, "id" | "kind">) => `"nf-${font.id}", ${lastResort(font.kind)}`;
export const pairsWith = (id: string) => PAIRS.filter((pair) => pair.display.id === id || pair.body.id === id);
export const inKind = (kind: string) => FONTS.filter((font) => font.kind === kind);

/** The stylesheets to import. Fonts that are not variable have one for each weight. */
export const sheets = (font: Font) => (font.variable ? [`${font.package}${font.sheet ?? ""}`] : [...new Set([font.main, ...(font.text ? [400, 700] : [])])].filter((weight) => font.weights.includes(weight)).sort().map((weight) => `${font.package}/${weight}.css`));
export function weightsOf(font: Font) {
  if (font.weights.length === 1) return "One weight";
  return `${font.weights.length} weights${font.variable ? ", variable" : ""}`;
}
/** Its name in next/font/google. */
export const nextName = (font: Font) => font.name.replaceAll(" ", "_");
