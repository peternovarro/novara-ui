import type { Metadata } from "next";
import { Josefin_Sans, Jura } from "next/font/google";
import { SITE_URL } from "../lib/site";
import "./globals.css";

const josefin = Josefin_Sans({ subsets: ["latin"], weight: ["300", "400"], variable: "--font-josefin" });
const jura = Jura({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jura" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Novara UI",
  description: "Open-source React components from Novara. Copy the source into your project.",
  applicationName: "Novara UI",
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "Novara UI",
    url: SITE_URL,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${josefin.variable} ${jura.variable}`}>
      <body style={{ ["--novara-font-display" as string]: "var(--font-josefin), sans-serif", ["--novara-font-body" as string]: "var(--font-jura), sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
