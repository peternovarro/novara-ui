"use client";

import * as React from "react";
import {
  Badge, Button, Card, CommandMenu, Compare, ContourField, Develop, Dialog, Faq, Footer, Hero, HoldButton, Input, Lantern, Loupe,
  Marquee, Mist, Odometer, Pricing, Redact, Select, SplitFlap, Stories, Switch, Table, Tabs, Textarea, Tooltip, useToast,
} from "../src";

const DAY = { src: "/demo/ridge-day.webp", alt: "Layered hills and a cabin in daylight" };
const DUSK = { src: "/demo/ridge-dusk.webp", alt: "The same hills at dusk, lamps lit in the cabin" };
const NIGHT = { src: "/demo/ridge-night.webp", alt: "The same hills under a full moon" };

function SplitFlapDemo() {
  const boards = [
    ["GREAT ORRA", "09:40", "BOARDING"],
    ["NORTH HOLM", "10:15", "ON TIME"],
    ["THE CALF", "11:05", "DELAYED"],
  ] as const;
  const [at, setAt] = React.useState(0);
  const [to, time, status] = boards[at]!;
  return (
    <div className="stack">
      <div className="flap-board">
        <SplitFlap value={to} length={10} />
        <div className="flap-row"><SplitFlap value={time} length={5} /><SplitFlap value={status} length={8} /></div>
      </div>
      <Button size="sm" variant="secondary" onClick={() => setAt((at + 1) % boards.length)}>Next sailing</Button>
    </div>
  );
}

function HoldDemo() {
  const [count, setCount] = React.useState(3);
  return (
    <div className="stack">
      <HoldButton tone="danger" doneLabel="Deleted" onComplete={() => setCount((n) => (n > 1 ? n - 1 : 3))}>Hold to delete a draft</HoldButton>
      <p className="quiet">{count} {count === 1 ? "draft" : "drafts"} left</p>
    </div>
  );
}

function RedactDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="stack narrow">
      <p className="memo">
        On the night of the 14th the vessel <Redact revealed={open}>Margaret Rose</Redact> left Great Orra carrying{" "}
        <Redact revealed={open} delay={120}>forty cases of undeclared marmalade</Redact>, bound for{" "}
        <Redact revealed={open} delay={240}>the harbour master’s own cellar</Redact>.
      </p>
      <Button size="sm" variant="secondary" onClick={() => setOpen(!open)}>{open ? "Redact again" : "Declassify"}</Button>
    </div>
  );
}

function DevelopDemo() {
  const [run, setRun] = React.useState(0);
  return (
    <div className="fill">
      <Develop key={run} className="fill" focus={[0.3, 0.75]} {...DUSK} />
      <div className="corner"><Button size="sm" variant="secondary" onClick={() => setRun(run + 1)}>Develop again</Button></div>
    </div>
  );
}

function OdometerDemo() {
  const [value, setValue] = React.useState(1284.5);
  return (
    <div className="stack">
      <Odometer className="big-number" value={value} format={{ style: "currency", currency: "GBP" }} />
      <div className="row">
        <Button size="sm" variant="secondary" onClick={() => setValue((v) => Math.max(0, v - 137.25))}>Refund £137.25</Button>
        <Button size="sm" onClick={() => setValue((v) => v + 468.4)}>Add £468.40</Button>
      </div>
    </div>
  );
}

function CommandDemo() {
  const [open, setOpen] = React.useState(false);
  const [last, setLast] = React.useState("");
  const command = (group: string, label: string, hint?: string) => ({ id: label, group, label, hint, onSelect: () => setLast(label) });
  return (
    <div className="stack">
      <Button variant="secondary" onClick={() => setOpen(true)}>Open command menu</Button>
      <p className="quiet" role="status">{last ? `You ran “${last}”` : "Try typing “inv”"}</p>
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        hotkey={null}
        commands={[
          command("Create", "New invoice", "N"), command("Create", "New client", "C"),
          command("Go to", "Unpaid invoices", "U"), command("Go to", "Calendar"), command("Account", "Invite a teammate"), command("Account", "Sign out"),
        ]}
      />
    </div>
  );
}

function DialogDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Send invoice</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Send this invoice?" footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Keep editing</Button><Button onClick={() => setOpen(false)}>Send invoice</Button></>}>
        Invoice 104 for £468.40 goes to Orra Ferries. You can still cancel it for ten minutes.
      </Dialog>
    </>
  );
}

function ToastDemo() {
  const toast = useToast();
  return (
    <div className="row">
      <Button size="sm" variant="secondary" onClick={() => toast({ message: "Invoice 104 deleted", action: { label: "Undo", onClick: () => toast({ message: "Invoice 104 is back", tone: "success" }) } })}>Delete invoice</Button>
      <Button size="sm" variant="secondary" onClick={() => toast({ message: "Changes saved", tone: "success" })}>Save</Button>
      <Button size="sm" variant="secondary" onClick={() => toast({ message: "Could not reach the bank. Try again in a minute.", tone: "error" })}>Fail</Button>
    </div>
  );
}

function ButtonDemo() {
  const [saving, setSaving] = React.useState(false);
  const save = () => {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 1800);
  };
  return (
    <div className="row">
      <Button loading={saving} onClick={save}>Save changes</Button>
      <Button variant="secondary">Preview</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger">Delete</Button>
    </div>
  );
}

function InputDemo() {
  const id = React.useId();
  const [value, setValue] = React.useState("harbour@orra");
  const [touched, setTouched] = React.useState(true);
  const valid = /^\S+@\S+\.\S+$/.test(value);
  return (
    <div className="form">
      <Input id={id} type="email" label="Work email" description="We send the quote here." value={value} onBlur={() => setTouched(true)} onChange={(event) => { setValue(event.target.value); if (!valid) setTouched(true); }} error={touched && !valid ? "Add the ending, such as .com" : undefined} />
    </div>
  );
}

const SAILINGS = [
  { to: "Great Orra", at: "09:40", free: 42 },
  { to: "North Holm", at: "10:15", free: 7 },
  { to: "The Calf", at: "11:05", free: 118 },
];

function SelectDemo() {
  const id = React.useId();
  return <div className="form"><Select id={id} label="Berth" description="Visitors have the pontoon until 1 October." placeholder="Choose a berth" options={[{ label: "Inner harbour", value: "inner" }, { label: "Pontoon", value: "pontoon" }, { label: "Deep water (full)", value: "deep", disabled: true }]} /></div>;
}

function TextareaDemo() {
  const id = React.useId();
  return <div className="form"><Textarea id={id} label="Notes for the crew" description="Access needs, bikes, animals." placeholder="Two bikes and a nervous spaniel" /></div>;
}

const SWATCHES = ["bg", "surface", "borderStrong", "textMuted", "text", "accent", "success", "danger"];

export const DEMOS: Record<string, () => React.ReactNode> = {
  theme: () => <div className="swatches">{SWATCHES.map((name) => <div key={name}><span style={{ background: `var(--novara-color-${name})` }} />{name}</div>)}</div>,
  "split-flap": SplitFlapDemo,
  "hold-button": HoldDemo,
  loupe: () => <Loupe className="loupe-demo" src="/demo/chart.webp" alt="Sea chart of the imaginary Orra Isles" zoom={3} size={176} rest={[0.36, 0.42]} />,
  lantern: () => (
    <Lantern className="fill" radius={230} rest={[0.28, 0.7]}>
      <img className="cover" {...DAY} />
    </Lantern>
  ),
  redact: RedactDemo,
  develop: DevelopDemo,
  mist: () => <div className="fill"><img className="cover" {...DAY} /><Mist density={1} /></div>,
  stories: () => (
    <Stories className="stories-demo" label="A day on the ridge" stories={[{ ...DAY, caption: "Noon. Stove out, door open." }, { ...DUSK, caption: "Lamps on by six." }, { ...NIGHT, caption: "Full moon, no torch needed." }]} />
  ),
  "contour-field": () => <div className="fill accent"><ContourField /></div>,
  odometer: OdometerDemo,
  compare: () => <Compare className="fill" before={DAY} after={NIGHT} start={46} label="Reveal day or night" />,
  marquee: () => (
    <div className="stack wide">
      <Marquee duration={26}>{["Great Orra", "North Holm", "The Calf", "Little Skerry", "Gull Stack"].map((name) => <span key={name} className="marquee-word">{name}</span>)}</Marquee>
      <Marquee duration={32} reverse>{["Tides", "Ferries", "Lighthouses", "Seals", "Weather"].map((name) => <span key={name} className="marquee-word outline">{name}</span>)}</Marquee>
    </div>
  ),
  "command-menu": CommandDemo,
  tabs: () => (
    <Tabs className="tabs-demo" label="Crossing details" items={[
      { value: "times", label: "Times", content: <p className="quiet">First boat 06:20, last boat 21:45. Sundays start at 08:00.</p> },
      { value: "fares", label: "Fares", content: <p className="quiet">£14 each way. Under-fives and dogs travel free.</p> },
      { value: "access", label: "Access", content: <p className="quiet">Step-free at Great Orra. The Calf has a ramp at high water only.</p> },
    ]} />
  ),
  dialog: DialogDemo,
  toast: ToastDemo,
  tooltip: () => (
    <div className="row">
      <Tooltip content="Anyone with the link can view it"><Button variant="secondary">Share</Button></Tooltip>
      <Tooltip content="Kept for 30 days, then removed" side="bottom"><Button variant="secondary">Archive</Button></Tooltip>
    </div>
  ),
  switch: () => <div className="stack start"><Switch label="Email me receipts" defaultChecked /><Switch label="Text me if a boat is cancelled" /></div>,
  button: ButtonDemo,
  badge: () => <div className="row"><Badge tone="success" dot="pulse">Boarding</Badge><Badge tone="accent">New route</Badge><Badge tone="danger" dot>Cancelled</Badge><Badge>Draft</Badge></div>,
  card: () => (
    <Card as="article" interactive className="card-demo">
      <img src={DUSK.src} alt="" />
      <h3>The keeper’s cabin</h3>
      <p className="quiet">Sleeps four. Wood stove, no signal, good boots needed.</p>
    </Card>
  ),
  table: () => (
    <div className="table-demo">
      <Table caption="Sailings this morning" rows={SAILINGS} rowKey={(row) => row.to} columns={[
        { key: "to", header: "To", render: (row) => row.to, sortValue: (row) => row.to },
        { key: "at", header: "Leaves", numeric: true, render: (row) => row.at, sortValue: (row) => row.at },
        { key: "free", header: "Spaces", numeric: true, render: (row) => row.free, sortValue: (row) => row.free },
      ]} />
    </div>
  ),
  input: InputDemo,
  select: SelectDemo,
  textarea: TextareaDemo,
  hero: () => (
    <Hero as="h2" headline="Cross before the tide turns." sub="Four sailings a day between the Orra Isles, weather allowing." primary={{ href: "#preview", label: "Book a crossing" }} secondary={{ href: "#preview", label: "See the timetable" }} />
  ),
  pricing: () => (
    <Pricing plans={[
      { name: "Dinghy", description: "For weekends on the water.", monthly: 9, yearly: 7, features: ["Shared slipway", "Tide alerts"], cta: { label: "Choose Dinghy", href: "#preview" } },
      { name: "Harbour", description: "For a boat that lives here.", monthly: 48, yearly: 39, features: ["Your own berth", "Fresh water and power", "Tide alerts"], cta: { label: "Choose Harbour", href: "#preview" }, featured: true },
      { name: "Fleet", description: "For working crews.", monthly: 180, yearly: 150, features: ["Five berths", "Night access", "Fuel account"], cta: { label: "Choose Fleet", href: "#preview" } },
    ]} />
  ),
  faq: () => (
    <Faq items={[
      { question: "Can I bring a dog?", answer: "Yes, on every sailing, and they travel free. Keep them on a lead on the car deck." },
      { question: "What happens in bad weather?", answer: "We decide two hours before each sailing and text everyone booked. You can move to another day or take a refund." },
      { question: "Do I need to book a car space?", answer: "From May to September, yes. In winter you can usually turn up twenty minutes before." },
    ]} />
  ),
  footer: () => (
    <Footer brand="Orra Ferries" tagline="Four sailings a day, weather allowing." legal="An imaginary company, for this preview." columns={[
      { title: "Travel", links: [{ label: "Timetable", href: "#preview" }, { label: "Fares", href: "#preview" }, { label: "Live status", href: "#preview" }] },
      { title: "Help", links: [{ label: "Access", href: "#preview" }, { label: "Lost property", href: "#preview" }] },
    ]} />
  ),
};

/** Demos that run to the edges of their frame. */
const BLEED = new Set(["lantern", "develop", "mist", "contour-field", "compare", "hero", "marquee"]);

export function Demo({ name }: { name: string }) {
  const Preview = DEMOS[name];
  if (!Preview) return null;
  return <div className="stage" data-demo={name} data-bleed={BLEED.has(name) || undefined}><Preview /></div>;
}
