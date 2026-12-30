import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hasDemo } from "../app/demos";
import { FAMILIES, inFamily, ITEMS } from "../lib/catalogue";
import { DOCS } from "../lib/docs";
import { propTables } from "../lib/props";
import { sample } from "../lib/samples";
import registry from "../registry.json";

describe("registry", () => {
  it.each(ITEMS.map((item) => item.name))("%s has files, a live demo, an example and props", (name) => {
    const item = ITEMS.find((entry) => entry.name === name)!;
    expect(item.files.every((file) => existsSync(file))).toBe(true);
    expect(hasDemo(name)).toBe(true);
    expect(DOCS[name]).toBeTruthy();
    expect(DOCS[name]!.usage ?? sample(name)).toBeTruthy();
    if (name === "theme" || DOCS[name]!.props) return;
    const tables = propTables(item.files[0]!);
    expect(tables.length).toBeGreaterThan(0);
    // A prop nobody explained is a prop nobody can use.
    expect(tables.flatMap((table) => table.props.filter((prop) => !prop.about || prop.about === "Required.").map((prop) => `${table.name}.${prop.name}`))).toEqual([]);
  });

  it("puts every component in a family, and leaves no family empty", () => {
    const known = [...FAMILIES.map((family) => family.slug), "foundation"];
    expect(ITEMS.filter((item) => !known.includes(item.family))).toEqual([]);
    expect(FAMILIES.filter((family) => inFamily(family.slug).length < 2)).toEqual([]);
  });

  it("installs every file a component imports", () => {
    for (const item of registry.items) {
      const own = item.files.map((file) => file.path);
      const needed = ("registryDependencies" in item ? item.registryDependencies! : []).map((dep) => dep.split("/").pop());
      const available = [...own, ...registry.items.filter((other) => needed.includes(other.name)).flatMap((other) => other.files.map((file) => file.path))];
      for (const file of own.filter((path) => path.endsWith(".tsx"))) {
        for (const [, local] of readFileSync(file, "utf8").matchAll(/from "\.\/([\w-]+)"/g)) {
          expect(available, `${item.name} imports ${local}`).toContain(`src/components/${local}.tsx`);
        }
      }
    }
  });
});
