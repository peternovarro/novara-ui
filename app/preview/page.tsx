import type { Metadata } from "next";
import { Page } from "./page-view";

export const metadata: Metadata = { title: "Your page", robots: { index: false } };

export default function PreviewPage() {
  return <><link rel="stylesheet" href="/fonts/faces.css" precedence="default" /><Page /></>;
}
