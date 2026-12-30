import type { MetadataRoute } from "next";
import { ITEMS } from "../lib/catalogue";
import { SITE_URL } from "../lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL }, ...ITEMS.map((item) => ({ url: `${SITE_URL}/components/${item.name}` }))];
}
