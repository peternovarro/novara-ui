"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { CATEGORIES, ITEMS } from "../lib/catalogue";
import { GITHUB_URL } from "../lib/site";
import { CommandMenu } from "../src/components/command-menu";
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

export function Chrome({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const commands = React.useMemo(
    () => [
      ...ITEMS.map((item) => ({
        id: item.name,
        label: item.title,
        group: CATEGORIES.find((category) => category.value === item.category)?.label,
        keywords: item.description,
        onSelect: () => router.push(`/components/${item.name}`),
      })),
      { id: "theme-toggle", label: "Switch light or dark", group: "Site", onSelect: toggleTheme },
      { id: "github", label: "Open on GitHub", group: "Site", onSelect: () => window.open(GITHUB_URL, "_blank", "noopener") },
    ],
    [router],
  );

  return (
    <ToastProvider>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true" />Novara UI</Link>
        <button type="button" className="search" onClick={() => setOpen(true)}>
          <span>Find a component</span><kbd>Ctrl K</kbd>
        </button>
        <nav aria-label="Site">
          <button type="button" className="icon-button" aria-label="Switch light or dark" onClick={toggleTheme}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M9 2a7 7 0 010 14z" fill="currentColor" /></svg>
          </button>
          <a className="header-link" href={GITHUB_URL}>GitHub</a>
        </nav>
      </header>
      {children}
      <footer className="site-footer">
        <p>Made by <a href="https://novarastudios.co.uk">Novara Studios</a>. MIT licensed.</p>
        <p><a href={`${GITHUB_URL}/issues`}>Report a problem</a></p>
      </footer>
      <CommandMenu open={open} onOpenChange={setOpen} commands={commands} placeholder="Find a component" />
    </ToastProvider>
  );
}
