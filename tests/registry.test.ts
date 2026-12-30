import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const registry = JSON.parse(readFileSync(resolve("registry.json"), "utf8")) as {
  name: string;
  items: { name: string; files: { path: string }[] }[];
};

describe("registry", () => {
  it("names the public library and points every item at files that exist", () => {
    expect(registry.name).toBe("novara-ui");
    expect(registry.items.length).toBeGreaterThan(8);
    for (const item of registry.items) {
      expect(item.files.length).toBeGreaterThan(0);
      for (const file of item.files) {
        expect(() => readFileSync(resolve(file.path), "utf8")).not.toThrow();
      }
    }
  });
});
