import type { MetadataRoute } from "next";
import { FAMILIES, ITEMS } from "../lib/catalogue";
import { FONTS } from "../lib/fonts";
import { SITE_URL } from "../lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL }, { url: `${SITE_URL}/builder` }, ...["", "/pairs", "/try", ...FONTS.map((font) => `/${font.id}`)].map((page) => ({ url: `${SITE_URL}/fonts${page}` })), ...FAMILIES.map((family) => ({ url: `${SITE_URL}/${family.slug}` })), ...ITEMS.map((item) => ({ url: `${SITE_URL}/components/${item.name}` }))];
}
