"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { FAMILIES, familyOf, GROUPS, inFamily, ITEMS } from "../lib/catalogue";
import { KINDS } from "../lib/pairs";
import { PHOTOS } from "../lib/samples";
import { GITHUB_URL } from "../lib/site";
import { CommandMenu } from "../src/components/command-menu";
import { type MegaItem, NavMega } from "../src/components/nav-mega";
import { ToastProvider } from "../src/components/toast";

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.novaraTheme === "light" ? "dark" : "light";
  root.dataset.novaraTheme = next;
  try {
    localStorage.setItem("novara-theme", next);
  } catch {
    // Private browsing can refuse storage. The theme still changes for this visit.
  }
}

/** The first few names, so a menu line says what is behind it. */
const taste = (slug: string) => inFamily(slug).slice(0, 3).map((item, index) => (index && !/^[A-Z]{2}/.test(item.title) ? item.title[0]!.toLowerCase() + item.title.slice(1) : item.title)).join(", ");
const links = (group: string) => FAMILIES.filter((family) => family.group === group).map((family) => ({ label: family.label, href: `/${family.slug}`, note: taste(family.slug) }));
const split = <T,>(list: T[], size: number) => Array.from({ length: Math.ceil(list.length / size) }, (_, index) => ({ links: list.slice(index * size, (index + 1) * size) }));

const MENU: MegaItem[] = [
  { label: "Sections", columns: split(links("sections"), 5), feature: { ...PHOTOS.harbour, alt: "", title: "Build a whole page from these", href: "/builder" } },
  { label: "Components", columns: split(links("components"), 4), feature: { ...PHOTOS.lighthouse, alt: "", title: "New: a ticket you can tear", href: "/components/tear-ticket" } },
  { label: "Effects", columns: split(links("effects"), 3), feature: { ...PHOTOS.storm, alt: "", title: "New: rain on glass", href: "/components/rain-glass" } },
  {
    label: "Fonts",
    columns: [
      { links: KINDS.slice(0, 4).map((kind) => ({ label: kind.label, href: `/fonts#${kind.value}`, note: kind.about })) },
      { links: [...KINDS.slice(4).map((kind) => ({ label: kind.label, href: `/fonts#${kind.value}`, note: kind.about })), { label: "Try your own", href: "/fonts/try", note: "See a font from DaFont on a page before you use it." }] },
    ],
    feature: { ...PHOTOS.dusk, alt: "", title: "Pairs for every kind of business", href: "/fonts/pairs" },
  },
  { label: "Page builder", href: "/builder" },
];

export function Chrome({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const bare = usePathname() === "/preview";
  const [open, setOpen] = React.useState(false);
  const commands = React.useMemo(
    () => [
      ...FAMILIES.map((family) => ({ id: `family-${family.slug}`, label: family.label, group: "Browse", keywords: family.about, onSelect: () => router.push(`/${family.slug}`) })),
      ...ITEMS.map((item) => ({
        id: item.name,
        label: item.title,
        group: familyOf(item)?.label ?? "Foundation",
        keywords: item.description,
        onSelect: () => router.push(`/components/${item.name}`),
      })),
      ...KINDS.map((kind) => ({ id: `fonts-${kind.value}`, label: `${kind.label} fonts`, group: "Fonts", keywords: kind.about, onSelect: () => router.push(`/fonts#${kind.value}`) })),
      { id: "font-pairs", label: "Font pairs", group: "Fonts", keywords: "typography google fonts", onSelect: () => router.push("/fonts/pairs") },
      { id: "font-try", label: "Try your own font file", group: "Fonts", keywords: "dafont upload licence", onSelect: () => router.push("/fonts/try") },
      { id: "builder", label: "Page builder", group: "Site", onSelect: () => router.push("/builder") },
      { id: "theme-toggle", label: "Switch light or dark", group: "Site", onSelect: toggleTheme },
      { id: "github", label: "Open on GitHub", group: "Site", onSelect: () => window.open(GITHUB_URL, "_blank", "noopener") },
    ],
    [router],
  );

  // The page builder draws its page in a frame of its own, with nothing of this site around it.
  if (bare) return children;
  return (
    <ToastProvider>
      <a className="skip" href="#main">Skip to content</a>
      <NavMega className="site-bar" brand={<><span className="brand-mark" aria-hidden="true" />Novara UI</>} items={MENU} linkAs={Link}>
        <button type="button" className="search" aria-label="Find a component" onClick={() => setOpen(true)}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><circle cx="7" cy="7" r="5" /><path d="M11 11l4 4" /></svg>
          <span>Find a component</span><kbd>Ctrl K</kbd>
        </button>
        <button type="button" className="icon-button" aria-label="Switch light or dark" onClick={toggleTheme}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M9 2a7 7 0 010 14z" fill="currentColor" /></svg>
        </button>
        <a className="header-link" href={GITHUB_URL}>GitHub</a>
      </NavMega>
      {children}
      <footer className="site-footer">
        <nav aria-label="All kinds">
          {GROUPS.map((group) => (
            <div key={group.value}>
              <p>{group.label}</p>
              <ul>{FAMILIES.filter((family) => family.group === group.value).map((family) => <li key={family.slug}><Link href={`/${family.slug}`}>{family.label}</Link></li>)}</ul>
            </div>
          ))}
          <div>
            <p>Project</p>
            <ul>
              <li><Link href="/builder">Page builder</Link></li>
              <li><Link href="/fonts">Fonts</Link></li>
              <li><Link href="/fonts/pairs">Font pairs</Link></li>
              <li><Link href="/components/theme">Theme</Link></li>
              <li><a href={GITHUB_URL}>GitHub</a></li>
              <li><a href={`${GITHUB_URL}/issues`}>Report a problem</a></li>
            </ul>
          </div>
        </nav>
        <p>Made by <a href="https://novarastudios.co.uk">Novara Studios</a>. MIT licensed.</p>
      </footer>
      <CommandMenu open={open} onOpenChange={setOpen} commands={commands} placeholder="Find a component" />
    </ToastProvider>
  );
}
