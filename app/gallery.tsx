"use client";

import Link from "next/link";
import * as React from "react";
import { CATEGORIES, ITEMS } from "../lib/catalogue";
import { Tabs } from "../src/components/tabs";
import { Demo } from "./demos";

/** Tiles that need the room. */
const WIDE = new Set(["split-flap", "loupe", "compare", "hero", "pricing", "footer", "marquee"]);
const FILTERS = [{ value: "all", label: "All" }, ...CATEGORIES.map(({ value, label }) => ({ value, label }))];

export function Gallery() {
  const [filter, setFilter] = React.useState("all");
  const shown = ITEMS.filter((item) => filter === "all" || item.category === filter);
  return (
    <section aria-label="Components">
      <Tabs label="Filter components" items={FILTERS} value={filter} onValueChange={setFilter} />
      <ul className="gallery">
        {shown.map((item) => (
          <li key={item.name} data-wide={WIDE.has(item.name) || undefined}>
            <Demo name={item.name} />
            <Link href={`/components/${item.name}`}>
              <strong>{item.title}</strong>
              <span>{item.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
