import { FAMILIES, inFamily } from "./catalogue";
import { HOUSE, pairOf } from "./pairs";
import { FRAMES, sample, SAMPLES, type Section } from "./samples";

/** A section with a key of its own, so two of the same kind can live on one page. */
export type Placed = Section & { id: string; kept?: Record<string, string> };

export const STORE = "novara-builder";
/** Families the builder offers, with the ones that have ready-made content. */
export const SHELF = FAMILIES.filter((family) => family.group === "sections")
  .map((family) => ({ ...family, items: inFamily(family.slug).filter((item) => item.name in SAMPLES) }))
  .filter((family) => family.items.length);
export const shelfOf = (block: string) => SHELF.find((family) => family.items.some((item) => item.name === block))!;

let count = 0;
export const place = (block: string, props = sample(block)!): Placed => {
  // Headings inside a page start at h2. The first hero takes the h1.
  const { as: _, ...rest } = props;
  return { id: `${block}-${++count}-${Date.now().toString(36)}`, block, props: rest, section: FRAMES[block] };
};
export const START = ["nav-island", "hero-split", "logo-wall", "bento", "carousel", "quote-spotlight", "stat-band", "cta-photo", "footer-giant"];

/** Only the first hero should be the page's main heading. */
export function finish(sections: readonly Placed[]): Section[] {
  let main = false;
  return sections.map(({ block, props, section }) => {
    if (shelfOf(block)?.slug !== "heroes") return { block, props, section };
    const first = !main;
    main = true;
    return { block, props: first ? props : { as: "h2", ...props } };
  });
}

export interface Words {
  path: (string | number)[];
  label: string;
  value: string;
}

/** Settings and addresses, which are not words on the page. */
const QUIET = new Set(["as", "href", "src", "current", "timeZone", "locale", "action", "storageKey", "brand"]);
const say = (key: string | number) => (typeof key === "number" ? String(key + 1) : key.replace(/([A-Z])/g, " $1").toLowerCase());

/** Every piece of text in a section, however deep, with where it lives. */
export function words(value: unknown, path: (string | number)[] = []): Words[] {
  if (typeof value === "string") {
    const label = path.slice(1).map(say).join(" ");
    return /^\d\d:\d\d$/.test(value) ? [] : [{ path, label: label[0]!.toUpperCase() + label.slice(1), value }];
  }
  if (Array.isArray(value)) return value.flatMap((entry, index) => words(entry, [...path, index]));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([key, entry]) => (QUIET.has(key) ? [] : words(entry, [...path, key])));
  return [];
}

/** A copy with one value changed. */
export function change<T>(value: T, [key, ...rest]: (string | number)[], next: string): T {
  if (key === undefined) return next as T;
  if (Array.isArray(value)) return value.map((entry, index) => (index === key ? change(entry, rest, next) : entry)) as T;
  return { ...value, [key]: change((value as Record<string, unknown>)[key], rest, next) };
}

/** What the builder saves and sends to its preview. */
export interface Draft {
  /** A font pair. */
  fonts: string;
  sections: Placed[];
}

/** Saved pages can be old or tampered with, so anything unfamiliar is dropped. Before there were fonts, a page was only its list of sections. */
export function read(text: string | null): Draft | null {
  try {
    const saved = JSON.parse(text ?? "null") as Draft | Placed[] | null;
    const list = Array.isArray(saved) ? saved : saved?.sections;
    if (!Array.isArray(list)) return null;
    const fonts = Array.isArray(saved) ? undefined : saved?.fonts;
    return {
      fonts: pairOf(fonts)?.id ?? HOUSE,
      sections: list.filter((entry) => entry && typeof entry.id === "string" && Object.hasOwn(SAMPLES, entry.block) && entry.props && typeof entry.props === "object" && (entry.section === undefined || (entry.section && typeof entry.section === "object"))),
    };
  } catch {
    return null;
  }
}
