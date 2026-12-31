import ts from "typescript";
import { describe, expect, it } from "vitest";
import { change, finish, place, read, SHELF, START, words } from "../lib/builder";
import { jsx, pageCode, recipe } from "../lib/code";

describe("page code", () => {
  it("is valid for every section, whatever is typed into it", () => {
    const awkward = `He said "hi" & left {early} <soon> \\ &amp;`;
    const sections = SHELF.flatMap((family) => family.items.map((item) => place(item.name)));
    const typed = sections.map((entry) => words(entry.props, ["props"]).reduce((now, word) => change(now, word.path, awkward), entry));
    for (const page of [sections, typed]) {
      const { diagnostics } = ts.transpileModule(pageCode(finish(page)), { reportDiagnostics: true, compilerOptions: { jsx: ts.JsxEmit.Preserve, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext } });
      expect(diagnostics?.map((entry) => ts.flattenDiagnosticMessageText(entry.messageText, "\n"))).toEqual([]);
    }
  });

  it("quotes only what needs it", () => {
    expect(jsx("hero", { headline: "Plain", sub: `A "quote"`, split: true })).toBe(`<Hero headline="Plain" sub={"A \\"quote\\""} split />`);
    expect(jsx("card", { children: "a < b" })).toContain(`{"a < b"}`);
  });
});

describe("builder", () => {
  it("gives the page one main heading", () => {
    const page = finish([place("hero-split"), place("hero"), place("bento")]);
    expect(page.map((entry) => entry.props.as)).toEqual([undefined, "h2", undefined]);
  });

  it("writes a recipe with nothing private to the builder in it", () => {
    const made = JSON.parse(recipe(finish(START.map((name) => place(name)))));
    expect(made).toMatchObject({ library: "novara-ui", version: 1, draft: true });
    expect(made.sections.map((entry: { block: string }) => entry.block)).toEqual(START);
    expect(Object.keys(made.sections[0]).every((key) => ["block", "props", "section"].includes(key))).toBe(true);
  });

  it("carries the chosen fonts into the recipe and the page, and says nothing about the usual ones", () => {
    const page = finish([place("hero")]);
    expect(JSON.parse(recipe(page, "table"))).toMatchObject({ fonts: "table" });
    expect(JSON.parse(recipe(page))).not.toHaveProperty("fonts");
    expect(pageCode(page, "table")).toContain("novara-type.css");
    expect(pageCode(page)).not.toContain("novara-type.css");
  });

  it("drops anything unfamiliar from a saved page", () => {
    const good = place("hero");
    const sections = [good, { id: "x", block: "constructor", props: {} }, { block: "hero" }, null];
    const kept = [JSON.parse(JSON.stringify(good))];
    // Pages saved before there were fonts were only a list.
    expect(read(JSON.stringify(sections))).toEqual({ fonts: "house", sections: kept });
    expect(read(JSON.stringify({ fonts: "table", sections }))).toEqual({ fonts: "table", sections: kept });
    expect(read(JSON.stringify({ fonts: "comic", sections }))).toEqual({ fonts: "house", sections: kept });
    expect(read(JSON.stringify({ fonts: "table" }))).toBeNull();
    expect(read("not json")).toBeNull();
    expect(read(null)).toBeNull();
  });
});
