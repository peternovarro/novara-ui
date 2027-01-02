import { readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import type { PropDoc } from "./docs";

export interface PropTable {
  name: string;
  props: PropDoc[];
  /** What else it accepts, such as every attribute of a div. */
  also?: string;
}

/** For props whose name already says it. Anything less obvious has a comment in the source. */
const PLAIN: Record<string, string> = {
  className: "Extra class on the outer element.",
  children: "What goes inside.",
  headline: "The heading.",
  intro: "A sentence under the heading.",
  sub: "A sentence under the heading.",
  text: "Supporting text.",
  title: "The title.",
  label: "Label for people and screen readers.",
  brand: "Name or logo.",
  primary: "The main link.",
  secondary: "A quieter link.",
  cta: "The link that stands out.",
  image: "The picture. Describe it in alt.",
  images: "The pictures. Describe each in alt.",
  legal: "The last line, such as a copyright notice.",
  columns: "Groups of links.",
  links: "The links, in order.",
  items: "What to show, in order.",
  as: "Element to render. Use h2 when the page already has an h1.",
  speed: "How fast it moves. 1 is normal.",
  submitLabel: "Words on the button.",
  doneLabel: "Shown when it has worked.",
  copiedLabel: "Shown for a moment after copying.",
  locale: "Language and date format.",
  id: "Ties the label, help text and error to the control.",
  name: "Name used when the form is sent.",
  value: "Current value, when you control it.",
  defaultValue: "Starting value.",
  onValueChange: "Runs on every change.",
  description: "Help text.",
  error: "Marks it invalid and shows the message.",
  required: "Must be filled in before the form is sent.",
  length: "Number of digits.",
  min: "Lowest value.",
  max: "Highest value.",
  step: "Size of one move.",
  multiple: "Allow more than one.",
  legend: "Names the group.",
  options: "The choices.",
  open: "Whether it is showing.",
  onClose: "Runs when someone asks to close it.",
  footer: "Row of actions at the bottom.",
  action: "One button, such as undo.",
  tone: "Colour and urgency.",
  duration: "Milliseconds it lasts.",
  front: "First side.",
  back: "Second side.",
  onClick: "Runs when pressed.",
  type: "Button type.",
  disabled: "Show it but do not allow it.",
  href: "Where it goes.",
  icon: "Any SVG.",
  onSelect: "Runs when chosen.",
  message: "What happened.",
  page: "Current page, counting from 1.",
  pages: "How many there are.",
  before: "Words before the picture.",
  after: "Words after the picture.",
  stats: "The figures.",
  steps: "The steps, in order.",
  quotes: "What people said, and who they are.",
  logos: "The names.",
  people: "The people.",
  photos: "The photographs. Describe each in alt.",
  slides: "The photographs. Describe each in alt.",
  groups: "Sections of the list.",
  details: "Facts to show beside it.",
  stub: "What the part that tears off says.",
  align: "Which edge it lines up with.",
  position: "Which end of the screen.",
  shape: "A bar or a ring.",
  src: "The picture.",
  alt: "Describes the picture for people who cannot see it.",
  placeholder: "Shown while the box is empty.",
  gap: "Space between items.",
  thanks: "Shown once it has worked.",
  policyHref: "Link to your privacy policy.",
  storageKey: "Name the choice is saved under in the browser.",
  messages: "The messages, in order.",
};

const tidy = (text: string) => text.replace(/\s+/g, " ").replace(/readonly /g, "").replace(/\/\*\*.*?\*\/ ?/g, "").replace(/React\./g, "").replace(/; }/g, " }");

/** Reads every exported interface of a component out of its own source, so the tables cannot fall behind the code. */
export function propTables(file: string): PropTable[] {
  const code = readFileSync(path.join(process.cwd(), "src", file.replace(/^src\//, "")), "utf8");
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const defaults = new Map<string, Map<string, string>>();
  source.forEachChild((node) => {
    if (!ts.isFunctionDeclaration(node)) return;
    const [first] = node.parameters;
    if (!first?.type || !ts.isObjectBindingPattern(first.name)) return;
    const found = new Map<string, string>();
    for (const element of first.name.elements) {
      const key = (element.propertyName ?? element.name).getText(source);
      if (element.initializer && element.initializer.getText(source) !== '""') found.set(key, element.initializer.getText(source));
    }
    defaults.set(first.type.getText(source), found);
  });

  const tables: PropTable[] = [];
  source.forEachChild((node) => {
    if (!ts.isInterfaceDeclaration(node) || !node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) return;
    const known = defaults.get(node.name.text);
    const props = node.members.filter(ts.isPropertySignature).map((member): PropDoc => {
      const name = member.name.getText(source);
      const comment = ts.getJSDocCommentsAndTags(member).map((doc) => (ts.isJSDoc(doc) && typeof doc.comment === "string" ? doc.comment.replace(/\s+/g, " ") : "")).join(" ").trim();
      const needed = !member.questionToken;
      const about = comment || PLAIN[name] || "";
      return { name, type: tidy(member.type?.getText(source) ?? ""), about: `${about}${needed ? " Required." : ""}`.trim(), fallback: known?.get(name) };
    });
    const parent = node.heritageClauses?.[0]?.types[0]?.getText(source);
    const element = parent?.match(/HTML(\w+)Element/)?.[1]?.toLowerCase();
    if (props.length) tables.push({ name: node.name.text, props, also: element ? `It also takes everything a normal ${element} takes.` : undefined });
  });
  return tables.sort((a, b) => Number(b.name.endsWith("Props")) - Number(a.name.endsWith("Props")));
}

/** Names worth importing from a component file. */
export function exportsOf(file: string) {
  const code = readFileSync(path.join(process.cwd(), "src", file.replace(/^src\//, "")), "utf8");
  return [...code.matchAll(/^export (?:function|const) (\w+)/gm)].map(([, name]) => name!);
}
