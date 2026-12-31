import type { Section } from "./samples";
import { SITE_NAME } from "./site";

/** nav-mega becomes NavMega. */
export const pascal = (name: string) => name.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase());

/** Prints plain data the way a person would type it. */
function literal(value: unknown, indent: number): string {
  if (Array.isArray(value)) return list(value.map((entry) => literal(entry, indent + 2)), "[", "]", indent);
  if (value && typeof value === "object") {
    const entries = Object.entries(value).filter(([, entry]) => entry !== undefined);
    return list(entries.map(([key, entry]) => `${/^[a-z_$][\w$]*$/i.test(key) ? key : JSON.stringify(key)}: ${literal(entry, indent + 2)}`), "{ ", " }", indent);
  }
  return JSON.stringify(value);
}

function list(parts: string[], open: string, close: string, indent: number) {
  if (!parts.length) return open.trim() + close.trim();
  const line = `${open}${parts.join(", ")}${close}`;
  if (line.length + indent < 90 && !line.includes("\n")) return line;
  const pad = " ".repeat(indent);
  return `${open.trim()}\n${parts.map((part) => `${pad}  ${part},`).join("\n")}\n${pad}${close.trim()}`;
}

/** One component with its props, as JSX. */
export function jsx(name: string, props: Record<string, unknown>, indent = 0): string {
  const { children, ...rest } = props;
  const pad = " ".repeat(indent);
  const attributes = Object.entries(rest).filter(([, value]) => value !== undefined).map(([key, value]) => {
    if (value === true) return key;
    if (typeof value === "string" && !/["\n\\{}&]/.test(value)) return `${key}="${value}"`;
    return `${key}={${literal(value, indent + 2)}}`;
  });
  const tag = pascal(name);
  const inline = `<${tag}${attributes.map((attribute) => ` ${attribute}`).join("")}`;
  const long = inline.includes("\n") || inline.length + indent > 90;
  const start = long ? `<${tag}\n${attributes.map((attribute) => `${pad}  ${attribute}`).join("\n")}\n${pad}` : inline;
  if (children === undefined) return `${pad}${start}${long ? "" : " "}/>`;
  const text = String(children);
  return `${pad}${start}>\n${pad}  ${/[{}<>&\n]/.test(text) ? `{${JSON.stringify(text)}}` : text}\n${pad}</${tag}>`;
}

/** Everything a page needs installed, including the wrapper around its sections. */
export const blocksIn = (sections: readonly Section[]) => [...new Set(sections.flatMap((section) => (section.section ? ["section", section.block] : [section.block])))].sort();

function place({ block, props, section }: Section) {
  if (!section) return jsx(block, props, 6);
  // The wrapper opens and closes around the component instead of holding text.
  const [open] = jsx("section", { ...section, children: "" }, 6).split(">\n");
  return `${open}>\n${jsx(block, props, 8)}\n      </Section>`;
}

/** A whole page for the Next.js app folder, or any React project with the @ alias. */
export function pageCode(sections: readonly Section[], fonts?: string) {
  const names = blocksIn(sections);
  const imports = names.map((name) => `import { ${pascal(name)} } from "@/components/ui/${name}";`).join("\n");
  const note = fonts ? '// In your layout, beside novara.css: import "./novara-type.css";\n' : "";
  return `${note}${imports}\n\nexport default function Page() {\n  return (\n    <>\n${sections.map(place).join("\n")}\n    </>\n  );\n}\n`;
}

/** The page as data, for generators. It is a draft because it may still hold our sample words and invented customers. */
export const recipe = (sections: readonly Section[], fonts?: string) => `${JSON.stringify({ library: SITE_NAME, version: 1, draft: true, fonts, sections }, null, 2)}\n`;
