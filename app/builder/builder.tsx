"use client";

import * as React from "react";
import { change, finish, place, type Placed, read, SHELF, shelfOf, START, STORE, words } from "../../lib/builder";
import { blocksIn, pageCode, recipe } from "../../lib/code";
import { HOUSE, pairOf, PAIRS } from "../../lib/pairs";
import { installCommand } from "../../lib/site";
import { Button } from "../../src/components/button";
import { Input } from "../../src/components/input";
import { Menu } from "../../src/components/menu";
import { Select } from "../../src/components/select";
import { Tabs } from "../../src/components/tabs";
import { Textarea } from "../../src/components/textarea";
import { ToastStackProvider, useToastStack } from "../../src/components/toast-stack";
import { CopyButton } from "../copy";

const arrow = (path: string) => <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={path} /></svg>;

/** A different kind of the same section. Words it has no place for are remembered, in case the next one does. */
function restyle(entry: Placed, block: string): Placed {
  const next = place(block);
  const texts = Object.entries(entry.props).filter((pair): pair is [string, string] => typeof pair[1] === "string");
  const kept = { ...entry.kept, ...Object.fromEntries(texts) };
  const shared = Object.fromEntries(Object.entries(kept).filter(([key]) => typeof next.props[key] === "string"));
  return { ...next, id: entry.id, kept, props: { ...next.props, ...shared } };
}

export function Builder() {
  return <ToastStackProvider><Workbench /></ToastStackProvider>;
}

function Workbench() {
  const [sections, setSections] = React.useState<Placed[]>([]);
  const [fonts, setFonts] = React.useState(HOUSE);
  const [editing, setEditing] = React.useState<string | null>(null);
  const [phone, setPhone] = React.useState(false);
  const frame = React.useRef<HTMLIFrameElement>(null);
  const loaded = React.useRef(false);
  const latest = React.useRef("null");

  React.useEffect(() => {
    let saved: ReturnType<typeof read> = null;
    try {
      saved = read(localStorage.getItem(STORE));
    } catch {
      // Storage can be blocked. The page then lasts only as long as this visit.
    }
    setSections(saved?.sections.length ? saved.sections : START.map((name) => place(name)));
    // The font pages link here with a pair already chosen.
    const asked = pairOf(new URLSearchParams(location.search).get("fonts") ?? undefined)?.id;
    setFonts(asked ?? saved?.fonts ?? HOUSE);
    if (asked) history.replaceState(null, "", location.pathname);
    // The frame asks for the page once it is listening.
    const ready = (event: MessageEvent) => {
      if (event.origin === location.origin && event.data === "ready") frame.current?.contentWindow?.postMessage(latest.current, location.origin);
    };
    window.addEventListener("message", ready);
    return () => window.removeEventListener("message", ready);
  }, []);
  React.useEffect(() => {
    // The first pass is the empty page from before anything was loaded.
    if (!loaded.current) return void (loaded.current = true);
    latest.current = JSON.stringify({ fonts, sections });
    frame.current?.contentWindow?.postMessage(latest.current, location.origin);
    try {
      localStorage.setItem(STORE, latest.current);
    } catch {
      // As above.
    }
  }, [fonts, sections]);

  // Sections sit side by side in the frame in the same order as the list.
  const order = React.useRef<Placed[]>([]);
  order.current = sections;
  const show = (id: string) => window.setTimeout(() => {
    const index = order.current.findIndex((entry) => entry.id === id);
    frame.current?.contentDocument?.querySelector("main")?.children[index]?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, 120);
  const swap = (id: string, block: string) => {
    setSections((list) => list.map((entry) => (entry.id === id ? restyle(entry, block) : entry)));
    show(id);
  };
  const move = (index: number, by: number) => setSections((list) => {
    const next = [...list];
    const [entry] = next.splice(index, 1);
    next.splice(index + by, 0, entry!);
    return next;
  });
  const add = (block: string) => {
    const entry = place(block);
    const slug = shelfOf(block).slug;
    setSections((list) => {
      if (slug === "navigation" || slug === "banners") return [entry, ...list];
      // Everything else goes above the footer.
      const at = list.length && shelfOf(list[list.length - 1]!.block).slug === "footers" && slug !== "footers" ? list.length - 1 : list.length;
      return [...list.slice(0, at), entry, ...list.slice(at)];
    });
    show(entry.id);
  };
  const toast = useToastStack();
  /** For changes that throw something away. */
  const replace = (title: string, next: Placed[]) => {
    const before = sections;
    setSections(next);
    toast({ title, action: { label: "Undo", onClick: () => setSections(before) } });
  };
  const shuffle = () => replace("Page shuffled", sections.map((entry) => {
    const others = shelfOf(entry.block).items.filter((item) => item.name !== entry.block);
    return others.length ? restyle(entry, others[Math.floor(Math.random() * others.length)]!.name) : entry;
  }));

  const brand = sections.map((entry) => entry.props.brand).find((value) => typeof value === "string") as string | undefined;
  const page = finish(sections);
  const names = blocksIn(page);
  const pair = pairOf(fonts)!;
  // The house pair is what the theme already names, so it is only spelled out when something else is chosen.
  const chosen = fonts === HOUSE ? undefined : fonts;
  const output = [
    { value: "install", label: "Install", code: names.length ? installCommand(...names, ...(chosen ? [`type-${chosen}`] : [])) : "" },
    { value: "page", label: "Page", code: pageCode(page, chosen) },
    { value: "recipe", label: "Recipe", code: recipe(page, chosen) },
  ];

  return (
    <main id="main" className="builder">
      <div className="builder-side">
        <h1>Page builder</h1>
        <p className="quiet">It saves in this browser as you go. Nothing is sent anywhere.</p>
        {brand === undefined ? null : <Input id="brand" label="Name on the page" value={brand} onChange={(event) => { const value = event.target.value; setSections((list) => list.map((entry) => ("brand" in entry.props ? { ...entry, props: { ...entry.props, brand: value } } : entry))); }} />}
        <Select id="fonts" label="Fonts" description={`${pair.display.name} with ${pair.body.name}`} value={fonts} onChange={(event) => setFonts(event.target.value)} options={PAIRS.map((entry) => ({ value: entry.id, label: `${entry.name}: ${entry.suits.toLowerCase()}` }))} />
        <ol className="parts">
          {sections.map((entry, index) => {
            const family = shelfOf(entry.block);
            const title = family.items.find((item) => item.name === entry.block)!.title;
            const open = editing === entry.id;
            return (
              <li key={entry.id}>
                <div className="part-row">
                  <Select id={`kind-${entry.id}`} label={family.label} value={entry.block} onChange={(event) => swap(entry.id, event.target.value)} options={family.items.map((item) => ({ value: item.name, label: item.title }))} />
                  <div className="part-tools">
                    <button type="button" className="icon-button" aria-label={`Move ${title} up`} disabled={index === 0} onClick={() => move(index, -1)}>{arrow("M7 12V2M2.5 6.5L7 2l4.5 4.5")}</button>
                    <button type="button" className="icon-button" aria-label={`Move ${title} down`} disabled={index === sections.length - 1} onClick={() => move(index, 1)}>{arrow("M7 2v10M2.5 7.5L7 12l4.5-4.5")}</button>
                    <button type="button" className="icon-button" aria-label={`Remove ${title}`} onClick={() => replace(`${title} removed`, sections.filter((other) => other.id !== entry.id))}>{arrow("M2 2l10 10M12 2L2 12")}</button>
                  </div>
                </div>
                <button type="button" className="part-words" aria-expanded={open} onClick={() => { setEditing(open ? null : entry.id); if (!open) show(entry.id); }}>{open ? "Done with the words" : "Change the words"}</button>
                {open ? (
                  <div className="part-fields">
                    {[...words(entry.section, ["section"]), ...words(entry.props, ["props"])].map((field) => {
                      const shared = {
                        id: `${entry.id}-${field.path.join("-")}`, label: field.label, value: field.value,
                        onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { const { value } = event.target; setSections((list) => list.map((other) => (other.id === entry.id ? change(other, field.path, value) : other))); },
                      };
                      return field.value.length > 48 ? <Textarea key={field.label} {...shared} rows={3} /> : <Input key={field.label} {...shared} />;
                    })}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
        <div className="row start">
          <Menu trigger="Add a section" items={SHELF.map((family) => ({ label: family.label, onSelect: () => add(family.items[0]!.name) }))} />
          <Button variant="ghost" onClick={shuffle} disabled={!sections.length}>Shuffle</Button>
          <Button variant="ghost" onClick={() => { setEditing(null); replace("Back to the first page", START.map((name) => place(name))); }}>Start again</Button>
        </div>
      </div>

      <div className="builder-main">
        <div className="builder-bar">
          <div className="widths" role="group" aria-label="Preview width">
            <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>Full width</button>
            <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>Phone</button>
          </div>
          <a href="/preview" target="_blank" rel="noopener">Open on its own</a>
        </div>
        <div className="builder-frame" data-phone={phone || undefined}><iframe ref={frame} src="/preview" title="Preview of your page" /></div>
        <Tabs label="Take it with you" items={output.map(({ value, label, code }) => ({
          value, label,
          content: (
            <div className="code">
              <div className="code-bar"><span>{{ install: "Run this in your project", page: "app/page.tsx", recipe: "page.json, for generators" }[value]}</span><CopyButton text={code} /></div>
              <div tabIndex={0} role="region" aria-label={label}><pre><code>{code}</code></pre></div>
            </div>
          ),
        }))} />
      </div>
    </main>
  );
}
