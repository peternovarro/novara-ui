import type { Metadata } from "next";
import { Josefin_Sans, Jura } from "next/font/google";
import { SITE_URL } from "../lib/site";
import { Chrome } from "./chrome";
import "./globals.css";

const josefin = Josefin_Sans({ subsets: ["latin"], weight: ["300", "400"], variable: "--font-josefin" });
const jura = Jura({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-jura" });
const description = "Open-source React components from Novara Studios, with live previews, source and one-line installs.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Novara UI: open-source React components", template: "%s | Novara UI" },
  description,
  applicationName: "Novara UI",
  openGraph: { type: "website", locale: "en_GB", siteName: "Novara UI", description, images: [{ url: "/og.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
};

const restoreTheme = `try{var t=localStorage.getItem("novara-theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.dataset.novaraTheme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${josefin.variable} ${jura.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
        <Chrome>{children}</Chrome>
      </body>
    </html>
  );
}
