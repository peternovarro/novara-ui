import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const registry = JSON.parse(readFileSync("registry.json", "utf8"));
mkdirSync("public/r", { recursive: true });

const catalog = {
  $schema: registry.$schema,
  name: registry.name,
  homepage: registry.homepage,
  items: registry.items.map(({ files, ...item }) => ({
    ...item,
    files: files.map(({ path, type, target }) => ({ path, type, target })),
  })),
};

writeFileSync("public/r/registry.json", `${JSON.stringify(catalog, null, 2)}\n`);

for (const item of registry.items) {
  const payload = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    ...item,
    files: item.files.map((file) => ({
      ...file,
      content: readFileSync(resolve(file.path), "utf8"),
    })),
  };
  writeFileSync(`public/r/${item.name}.json`, `${JSON.stringify(payload, null, 2)}\n`);
}
