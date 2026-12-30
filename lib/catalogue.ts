import registry from "../registry.json";

export const CATEGORIES = [
  { value: "signature", label: "Signature" },
  { value: "motion", label: "Motion" },
  { value: "interface", label: "Interface" },
  { value: "forms", label: "Forms" },
  { value: "blocks", label: "Blocks" },
  { value: "foundation", label: "Foundation" },
] as const;

export interface CatalogueItem {
  name: string;
  title: string;
  description: string;
  category: string;
  files: string[];
}

export const ITEMS: CatalogueItem[] = registry.items
  .map((item) => ({
    name: item.name,
    title: item.title,
    description: item.description,
    category: item.categories[0]!,
    files: item.files.map((file) => file.path),
  }))
  .sort((a, b) => order(a) - order(b));

function order(item: { category: string }) {
  return CATEGORIES.findIndex((category) => category.value === item.category);
}
