import type { Metadata } from "next";
import { Builder } from "./builder";

const title = "Page builder";
const description = "Put a web page together from open-source React sections, change the words, and take the code or a recipe a generator can read.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/builder" }, openGraph: { title, description, url: "/builder" } };

export default function BuilderPage() {
  return <Builder />;
}
