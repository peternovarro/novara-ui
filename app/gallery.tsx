import Link from "next/link";
import type { CatalogueItem } from "../lib/catalogue";
import { Demo } from "./demos";

/** Live tiles. Wide ones take two thirds of the row on a large screen. */
export function Gallery({ items, wide = [] }: { items: readonly CatalogueItem[]; wide?: readonly string[] }) {
  return (
    <ul className="gallery">
      {items.map((item) => (
        <li key={item.name} data-wide={wide.includes(item.name) || undefined}>
          <Demo name={item.name} lazy />
          <Link href={`/components/${item.name}`}>
            <strong>{item.title}</strong>
            <span>{item.description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
