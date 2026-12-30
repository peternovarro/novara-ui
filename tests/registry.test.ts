import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEMOS } from "../app/demos";
import { ITEMS } from "../lib/catalogue";
import { DOCS } from "../lib/docs";
import registry from "../registry.json";

describe("registry", () => {
  it.each(ITEMS.map((item) => item.name))("%s has files, a live demo and docs", (name) => {
    const item = ITEMS.find((entry) => entry.name === name)!;
    expect(item.files.every((file) => existsSync(file))).toBe(true);
    expect(DEMOS[name]).toBeTypeOf("function");
    expect(DOCS[name]?.usage).toBeTruthy();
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
