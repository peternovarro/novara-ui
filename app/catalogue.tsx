"use client";

import { useState } from "react";
import { GITHUB_URL } from "../lib/site";
import { Badge } from "../src/components/badge";
import { Button } from "../src/components/button";
import { Card } from "../src/components/card";
import { Dialog } from "../src/components/dialog";
import { Faq } from "../src/components/faq";
import { Footer } from "../src/components/footer";
import { Hero } from "../src/components/hero";
import { Input } from "../src/components/input";
import { Select } from "../src/components/select";
import { Table } from "../src/components/table";
import { Textarea } from "../src/components/textarea";
import { Toast, ToastRegion } from "../src/components/toast";

const items = [
  "theme",
  "button",
  "badge",
  "card",
  "input",
  "textarea",
  "select",
  "dialog",
  "table",
  "toast",
  "hero",
  "faq",
  "footer",
] as const;

export function Catalogue() {
  const [open, setOpen] = useState(false);

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "3rem 1.5rem 5rem" }}>
      <header style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "baseline", flexWrap: "wrap" }}>
        <p style={{ letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--novara-color-accent)", fontSize: 12, margin: 0 }}>Novara UI</p>
        <a href={GITHUB_URL} style={{ color: "var(--novara-color-textMuted)", fontSize: 14 }}>
          GitHub
        </a>
      </header>
      <h1 style={{ fontFamily: "var(--novara-font-display)", fontWeight: 300, fontSize: "clamp(2.5rem, 6vw, 4.5rem)", margin: "0.5rem 0 1rem" }}>
        Components you can own.
      </h1>
      <p style={{ color: "var(--novara-color-textMuted)", maxWidth: "42ch", lineHeight: 1.6 }}>
        Open-source React components from Novara. Install with the shadcn CLI. The source lands in your project.
      </p>
      <pre style={{ background: "var(--novara-color-surface)", padding: "1rem", overflow: "auto", border: "1px solid var(--novara-color-border)" }}>
        <code>npx shadcn@latest add peternovarro/novara-ui/button</code>
      </pre>

      <section style={{ display: "grid", gap: "1.5rem", marginTop: "3rem" }}>
        <Card>
          <h2 style={{ marginTop: 0, fontFamily: "var(--novara-font-display)", fontWeight: 300 }}>Button</h2>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button loading>Saving</Button>
          </div>
        </Card>

        <Card>
          <h2 style={{ marginTop: 0, fontFamily: "var(--novara-font-display)", fontWeight: 300 }}>Badge</h2>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <Badge>Draft</Badge>
            <Badge tone="accent">Live</Badge>
          </div>
        </Card>

        <Card>
          <h2 style={{ marginTop: 0, fontFamily: "var(--novara-font-display)", fontWeight: 300 }}>Form</h2>
          <div style={{ display: "grid", gap: "1rem" }}>
            <Input id="name" label="Name" description="Shown on the invoice." />
            <Select id="plan" label="Plan" placeholder="Choose a plan" options={[{ label: "Launch", value: "launch" }, { label: "Ownership", value: "ownership" }]} />
            <Textarea id="notes" label="Notes" />
          </div>
        </Card>

        <Card>
          <h2 style={{ marginTop: 0, fontFamily: "var(--novara-font-display)", fontWeight: 300 }}>Dialog</h2>
          <Button onClick={() => setOpen(true)}>Open dialog</Button>
          <Dialog open={open} onClose={() => setOpen(false)} title="Confirm" footer={<Button onClick={() => setOpen(false)}>Close</Button>}>
            Focus stays inside until you close this.
          </Dialog>
        </Card>

        <Card>
          <h2 style={{ marginTop: 0, fontFamily: "var(--novara-font-display)", fontWeight: 300 }}>Table</h2>
          <Table
            caption="Recent orders"
            columns={[
              { key: "id", header: "Order", render: (row: { id: string; total: string }) => row.id },
              { key: "total", header: "Total", numeric: true, render: (row) => row.total },
            ]}
            rows={[{ id: "NV-104", total: "£99" }, { id: "NV-105", total: "£999" }]}
            rowKey={(row) => row.id}
          />
        </Card>

        <Card>
          <h2 style={{ marginTop: 0, fontFamily: "var(--novara-font-display)", fontWeight: 300 }}>Toast</h2>
          <ToastRegion>
            <Toast>Saved.</Toast>
            <Toast tone="error">Could not publish.</Toast>
          </ToastRegion>
        </Card>

        <Hero
          eyebrow="Block"
          headline="A quieter hero."
          sub="Use this when the page should open with type, not a photograph."
          primary={{ href: "#install", label: "Install" }}
          secondary={{ href: GITHUB_URL, label: "GitHub" }}
        />
        <Faq
          items={[
            { question: "Do I install an npm package?", answer: "No. The CLI copies the source into your project." },
            { question: "Can I restyle it?", answer: "Yes. Change the --novara-* variables in novara.css." },
          ]}
        />
        <Footer brand="Novara UI" tagline="Open source from Novara Studios." />
      </section>

      <section id="install" style={{ marginTop: "3rem" }}>
        <h2 style={{ fontFamily: "var(--novara-font-display)", fontWeight: 300 }}>Install any item</h2>
        <p style={{ color: "var(--novara-color-textMuted)" }}>
          Install from GitHub, or add the hosted registry and use <code>@novara/button</code>.
        </p>
        <pre style={{ background: "var(--novara-color-surface)", padding: "1rem", overflow: "auto", border: "1px solid var(--novara-color-border)" }}>
          <code>{`npx shadcn@latest registry add @novara=https://ui.novarastudios.co.uk/r/{name}.json`}</code>
        </pre>
        <ul>
          {items.map((item) => (
            <li key={item}>
              <code>npx shadcn@latest add peternovarro/novara-ui/{item}</code>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
