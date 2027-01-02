"use client";

import * as React from "react";
import {
  Badge, BasketButton, BasketProvider, Button, Card, Caustics, Checkbox, CommandMenu, Compare, Consent, Contents, ContourField, CopyButton, CtaBar, Develop, Dialog, Dock, DotField, FileDrop, FlipCard, HoldButton, Icon, ICONS,
  InkButton, Input, Lantern, Loupe, Marker, Marquee, Menu, Mist, NotificationBell, type Notice, Odometer, OfflineNotice, OtpInput, Pagination, Product, Progress, RadioCards, RainGlass, RangeSlider, Rating, ReceiptProvider, Redact,
  Scramble, ScrollHighlight, Section, Select, Sheet, SideNav, Skeleton, SlideConfirm, SplitFlap, Stepper, Stories, Switch, TabBar, Table, Tabs, TearTicket, Textarea, TextReveal, TideLoader,
  TaskTrayProvider, TiltCard, ToastIslandProvider, ToastStackProvider, Tooltip, Typewriter, UndoProvider, useBasket, useReceipt, useTask, useToast, useToastIsland, useToastStack, useUndo, WeightWave,
  Calendar, Combobox, DatePicker, DateRange, dayWords, InlineEdit, PasswordField, Popover, Segmented, Signature, type SignatureValue, Slider, Swatches, TagsInput,
  HoverCard, Picture, Tour,
  Drafting, Halftone, Meadow, NightSky, Reflection, ScratchCard, Snow,
  Helpful, LoadMore, PageProgress, WaitSteps,
  ActivityFeed, BarChart, Board, CalendarHeat, Chart, ChartPlot, chartColour, chartScale, LineChart, ShareBar, Sparkline, StatCard,
  type ActivityEntry, type BoardCard,
} from "../src";
import { FRAMES, PHOTOS, sample, SAMPLES } from "../lib/samples";
import { Block, isBlock } from "./blocks";

const { day: DAY, dusk: DUSK } = PHOTOS;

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

function PaginationDemo() {
  const [page, setPage] = React.useState(6);
  return <Pagination page={page} pages={24} onPageChange={setPage} />;
}

const icon = (path: string) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>;
function DockDemo() {
  const [at, setAt] = React.useState("Map");
  const item = (label: string, path: string) => ({ label, icon: icon(path), onSelect: () => setAt(label) });
  return (
    <div className="stack">
      <p className="big-word">{at}</p>
      <Dock current={at} label="Sections" items={[
        item("Home", "M4 11l8-7 8 7v9h-5v-6H9v6H4z"), item("Map", "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"), item("Tickets", "M3 8a2 2 0 002-2h14a2 2 0 002 2v3a1.5 1.5 0 000 3v3a2 2 0 00-2 2H5a2 2 0 00-2-2v-3a1.5 1.5 0 000-3z"),
        item("Weather", "M7 18h10a4 4 0 000-8 6 6 0 00-11.5 1.5A3.3 3.3 0 007 18z"), item("Messages", "M4 5h16v11H9l-5 4z"),
      ]} />
    </div>
  );
}

function CopyDemo() {
  return (
    <div className="stack">
      <code className="code-chip">ORRA-7Q4K</code>
      <div className="row"><CopyButton text="ORRA-7Q4K" label="Copy booking code" /><CopyButton text="ORRA-7Q4K" label="Copy booking code" iconOnly /></div>
    </div>
  );
}

const wait = (time: number) => new Promise<void>((done) => window.setTimeout(done, time));
function SlideDemo() {
  const [run, setRun] = React.useState(0);
  return (
    <div className="stack slide-demo">
      <SlideConfirm key={run} doneLabel="Paid" onConfirm={() => wait(1200)}>Slide to pay £48</SlideConfirm>
      <Button size="sm" variant="ghost" onClick={() => setRun(run + 1)}>Start again</Button>
    </div>
  );
}

function TicketDemo() {
  const [run, setRun] = React.useState(0);
  return (
    <div className="stack wide">
      <TearTicket key={run} title="Great Orra to The Calf" details={[{ label: "Date", value: "14 June" }, { label: "Leaves", value: "09:40" }, { label: "Deck", value: "Upper" }]} stub={{ title: "Admit one", code: "7Q4K" }} onTear={() => window.setTimeout(() => setRun((n) => n + 1), 1600)} />
    </div>
  );
}

function CheckboxDemo() {
  return <div className="stack start"><Checkbox label="Bring my bike" description="Free, on the car deck." defaultChecked /><Checkbox label="Text me if the boat is late" /><Checkbox label="I have read the conditions" error="Tick this to carry on." /></div>;
}

function OtpDemo() {
  const id = React.useId();
  const [code, setCode] = React.useState("");
  const wrong = code.length === 6 && code !== "196800";
  return (
    <div className="stack start">
      <OtpInput id={id} label="Code from our text" value={code} onValueChange={setCode} error={wrong ? "That code did not match. Check the text." : undefined} />
      <p className="quiet" role="status">{code === "196800" ? "That is the one. You are in." : "Try 196800"}</p>
    </div>
  );
}

const BERTHS = [2, 5, 9, 14, 22, 30, 26, 19, 24, 17, 11, 8, 6, 3, 2, 1];
function RangeDemo() {
  const [[low, high], setRange] = React.useState<readonly [number, number]>([60, 150]);
  const found = BERTHS.reduce((sum, count, index) => sum + (40 + index * 10 >= low && 40 + index * 10 < high ? count : 0), 0);
  return (
    <div className="stack start form">
      <RangeSlider label="Price a night" min={40} max={200} step={5} value={[low, high]} onValueChange={setRange} format={(value) => `£${value}`} counts={BERTHS} />
      <p className="quiet" role="status">{found} cabins</p>
    </div>
  );
}

function StepperDemo() {
  return <div className="form"><Stepper label="Adults" defaultValue={2} min={1} max={12} /><hr className="rule" /><Stepper label="Children" defaultValue={1} max={12} /><hr className="rule" /><Stepper label="Dogs" defaultValue={0} max={4} /></div>;
}

function RatingDemo() {
  return (
    <div className="stack">
      <Rating label="How was the crossing?" defaultValue={4} />
      <div className="row middle"><Rating label="Average score" value={4.6} readOnly /><span className="quiet">4.6 from 318 trips</span></div>
    </div>
  );
}

function StackToastButtons() {
  const push = useToastStack();
  const next = React.useRef(0);
  const notes = [
    { title: "Boarding at pier 2", text: "Great Orra, 09:40" }, { title: "Ticket saved", text: "It works without a signal.", tone: "success" as const },
    { title: "The 11:05 is cancelled", text: "Wind over 40 knots.", tone: "error" as const, action: { label: "Move to 14:20", onClick: () => push({ title: "Moved to the 14:20", tone: "success" }) } },
  ];
  return <Button variant="secondary" onClick={() => push(notes[next.current++ % notes.length]!)}>Send a toast</Button>;
}

function IslandButtons() {
  const island = useToastIsland();
  return (
    <div className="row">
      <Button size="sm" variant="secondary" onClick={() => void island.track(wait(1800), { busy: "Saving your booking", done: "Booking saved", failed: "Could not save" })}>Save</Button>
      <Button size="sm" variant="secondary" onClick={() => void island.track(wait(1500).then(() => Promise.reject(new Error("offline"))), { busy: "Sending", done: "Sent", failed: "No signal. Kept as a draft." }).catch(() => undefined)}>Send with no signal</Button>
      <Button size="sm" variant="secondary" onClick={() => island.show({ text: "Trip removed", action: { label: "Undo", onClick: () => island.show({ text: "Trip is back", state: "done" }) } })}>Remove</Button>
    </div>
  );
}

function SheetDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Sailing details</Button>
      <Sheet open={open} onClose={() => setOpen(false)} title="The 09:40 to Great Orra" footer={<Button onClick={() => setOpen(false)}>Add to my trip</Button>}>
        <img className="sheet-photo" {...PHOTOS.ferry} />
        <p>Boards from pier 2 at 09:25 and lands at 10:20. The galley opens once we clear the harbour.</p>
        <p>Forty-two seats are free. Step-free from the ticket office to the upper deck.</p>
      </Sheet>
    </>
  );
}

function MenuDemo() {
  const [last, setLast] = React.useState("");
  const item = (label: string, more = {}) => ({ label, onSelect: () => setLast(label), ...more });
  return (
    <div className="stack">
      <Menu trigger="Booking 7Q4K" items={[item("Change date", { hint: "D" }), item("Add a passenger", { hint: "P" }), item("Download ticket"), item("Upgrade", { disabled: true }), item("Cancel booking", { tone: "danger", divided: true })]} />
      <p className="quiet" role="status">{last ? `You chose “${last}”` : "Arrow keys and letters work too"}</p>
    </div>
  );
}

function ProgressDemo() {
  const [value, setValue] = React.useState(38);
  React.useEffect(() => {
    const timer = window.setInterval(() => setValue((now) => (now >= 100 ? 4 : Math.min(100, now + 7 + ((now * 13) % 11)))), 1300);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="stack form">
      <Progress shape="ring" label="Tank filling" value={value} />
      <Progress label="Uploading photos" value={value} />
      <Progress label="Looking for a signal" />
    </div>
  );
}

const WAYS = ["GREAT ORRA", "NORTH HOLM", "THE CALF", "GULL STACK"];
function ScrambleDemo() {
  const [at, setAt] = React.useState(0);
  return <div className="stack"><p className="big-word"><Scramble hover>{WAYS[at]!}</Scramble></p><Button size="sm" variant="secondary" onClick={() => setAt((at + 1) % WAYS.length)}>Next stop</Button></div>;
}

/** Plays again on request, for effects that only run once. */
function Again({ children }: { children: (run: number) => React.ReactNode }) {
  const [run, setRun] = React.useState(0);
  return <div className="stack"><React.Fragment key={run}>{children(run)}</React.Fragment><Button size="sm" variant="ghost" onClick={() => setRun(run + 1)}>Play again</Button></div>;
}

/** A small scrolling window, for effects that follow the scroll. */
function Scroller({ children, label }: { children: React.ReactNode; label: string }) {
  const [moved, setMoved] = React.useState(false);
  return (
    <div className="scroller-frame">
      <div className="scroller" tabIndex={0} role="region" aria-label={label} onScroll={() => setMoved(true)}>{children}</div>
      <p className="scroll-hint" data-gone={moved || undefined} aria-hidden="true">Scroll in here</p>
    </div>
  );
}

/** Room above and below, so a scroll effect has somewhere to go. */
const Room = ({ children }: { children: React.ReactNode }) => <div className="scroll-room">{children}</div>;

/** Sample dates are far away so they never go stale. Previews bring them to the coming year, once the visitor's clock can be asked, by a whole number of weeks so that a weekend is still a weekend. */
function Soon({ block }: { block: string }) {
  const [props, setProps] = React.useState<Record<string, unknown> | null>(null);
  React.useEffect(() => {
    const now = new Date();
    const year = now.getFullYear() + (now.getMonth() > 2 ? 1 : 0);
    const weeks = Math.round((Date.UTC(year, 5) - Date.UTC(2031, 5)) / 6048e5);
    const near = (date: string) => new Date(Date.parse(date) + weeks * 6048e5).toISOString().slice(0, 10);
    setProps(JSON.parse(JSON.stringify(sample(block)).replaceAll(/2031-\d\d-\d\d/g, near).replaceAll("2031-", `${year}-`)) as Record<string, unknown>);
  }, [block]);
  const { headline: _, ...spacing } = FRAMES[block] ?? {};
  return props ? <Block block={block} props={props} section={spacing} /> : null;
}

function ContentsDemo() {
  const parts = [["packing", "What to pack"], ["boots", "Boots"], ["route", "The long way round"], ["cafe", "The café"]] as const;
  return (
    <Scroller label="Contents preview">
      <div className="contents-demo">
        <Contents items={parts.map(([id, label], index) => ({ id: `demo-${id}`, label, sub: index === 1 }))} />
        <div>{parts.map(([id, label]) => <section key={id} id={`demo-${id}`}><h3>{label}</h3><p>Turn left at the pier, not right. Everyone turns right. The left path climbs through pines for an hour and comes out above the whole sound.</p><p>Bring water, a proper coat and something to sit on. There is no shop.</p></section>)}</div>
      </div>
    </Scroller>
  );
}

const shop = { freeFrom: 60, note: "Delivery is £4, or free over £60.", onCheckout: () => wait(1200) };
function BasketButtons() {
  const { add } = useBasket();
  const prints = [{ name: "The evening boat", detail: "A3, oak frame", price: 74, image: PHOTOS.ferry.src }, { name: "Calf Sands", detail: "A4, no frame", price: 24, image: PHOTOS.bay.src }];
  return <div className="row middle">{prints.map((print) => <Button key={print.name} size="sm" variant="secondary" onClick={() => add(print)}>Add {print.name}</Button>)}<BasketButton /></div>;
}
function ProductDemo() {
  const { add } = useBasket();
  const { buy: _, ...print } = SAMPLES.product;
  return <Section><Product {...print} onAdd={async ({ name, choices, price, image }) => { await wait(500); add({ name, price, image, detail: Object.values(choices).join(", ") }); }} /></Section>;
}

function TabBarDemo() {
  const [at, setAt] = React.useState("#trips");
  return (
    <div className="phone-demo">
      <img {...PHOTOS.harbour} />
      <TabBar inline current={at} onSelect={setAt} items={[{ label: "Home", href: "#home", icon: "home" }, { label: "Trips", href: "#trips", icon: "boat", badge: 2 }, { label: "Map", href: "#map", icon: "map" }, { label: "Saved", href: "#saved", icon: "heart" }, { label: "You", href: "#you", icon: "user" }]} />
    </div>
  );
}

function SideNavDemo() {
  const [at, setAt] = React.useState("#berths");
  return (
    <div className="app-demo">
      <SideNav brand="Harbour office" storageKey="demo-side" current={at} onSelect={setAt} groups={[
        { items: [{ label: "Today", href: "#today", icon: "sun" }, { label: "Berths", href: "#berths", icon: "boat", badge: 4 }, { label: "Calendar", href: "#calendar", icon: "calendar" }] },
        { title: "Money", items: [{ label: "Invoices", href: "#invoices", icon: "file" }, { label: "Reports", href: "#reports", icon: "chart" }] },
      ]} foot={{ label: "Bea Lindqvist", text: "Harbour master", href: "#account" }} />
      <p className="big-word">{at.slice(1, 2).toUpperCase() + at.slice(2)}</p>
    </div>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const GUSTS = [12, 18, 15, 24, 34, 29, 21, 16];
/** The same made-up timetable every time: no boats on a Tuesday, dearer at the weekend. */
const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
const fare = (date: string) => [34, 22, 0, 22, 24, 29, 34][weekday(date)]!;
const taken = (date: string) => [11, 12, 23].includes(Number(date.slice(8)));
const HARBOURS = [
  { value: "orra", label: "Great Orra", text: "North pier, by the lighthouse", group: "Islands" },
  { value: "holm", label: "North Holm", text: "The stone jetty", group: "Islands" },
  { value: "calf", label: "The Calf", text: "Landing by small boat only", group: "Islands" },
  { value: "skarv", label: "Skarvøy", text: "East quay", group: "Islands" },
  { value: "merrin", label: "Little Merrin", text: "Closed until April", group: "Islands", disabled: true },
  { value: "dunmore", label: "Dunmore", text: "Beside the railway station", group: "Mainland", keywords: "train car park" },
  { value: "tarrow", label: "Port Tarrow", text: "Car ferry terminal", group: "Mainland", keywords: "car vehicle" },
  { value: "eglise", label: "Saint-Église", text: "The old fishing harbour", group: "Mainland" },
  { value: "kell", label: "Kellness", text: "Market pier", group: "Mainland" },
];

function CalendarDemo() {
  const [day, setDay] = React.useState<string | null>(null);
  return (
    <div className="calendar-demo">
      <Calendar label="Day of the crossing" min="today" isFree={(date) => fare(date) > 0} note={(date) => (fare(date) ? `£${fare(date)}` : undefined)} onValueChange={setDay} />
      <p className="quiet" role="status">{day ? `${dayWords(day)}, £${fare(day)} each` : "No boats on a Tuesday."}</p>
    </div>
  );
}

function PopoverDemo() {
  const [adults, setAdults] = React.useState(2);
  const [children, setChildren] = React.useState(1);
  return (
    <Popover trigger={`${adults + children} ${adults + children === 1 ? "passenger" : "passengers"}`}>
      {(close) => (
        <div className="popover-demo">
          <Stepper label="Adults" min={1} max={8} value={adults} onValueChange={setAdults} />
          <Stepper label="Children" min={0} max={8} value={children} onValueChange={setChildren} />
          <Button size="sm" onClick={close}>Done</Button>
        </div>
      )}
    </Popover>
  );
}

function SegmentedDemo() {
  const [kind, setKind] = React.useState("return");
  const words: Record<string, string> = { single: "£14. One crossing, any boat today.", return: "£24. Come back whenever you like this month.", day: "£22. Hop on and off until midnight." };
  return (
    <div className="form fields-demo">
      <Segmented legend="Ticket" value={kind} onValueChange={setKind} options={[{ value: "single", label: "Single" }, { value: "return", label: "Return" }, { value: "day", label: "Day" }]} />
      <p className="quiet">{words[kind]}</p>
    </div>
  );
}

function SliderDemo() {
  return (
    <div className="form fields-demo">
      <Slider label="Cabin heating" min={5} max={25} defaultValue={18} format={(value) => `${value}°`} marks={[{ at: 5, label: "Frost" }, { at: 12, label: "Away" }, { at: 18, label: "Cosy" }, { at: 25, label: "Sauna" }]} />
      <Slider label="Lamp" defaultValue={40} step={5} format={(value) => (value ? `${value}%` : "Off")} />
    </div>
  );
}

function SignatureDemo() {
  const [signed, setSigned] = React.useState<SignatureValue | null>(null);
  return (
    <div className="sign-demo">
      <Signature label="Sign for the keys to High Cabins" hint="Bea Lindqvist" onValueChange={setSigned} />
      <Button size="sm" disabled={!signed}>Hand over the keys</Button>
    </div>
  );
}

function HoverCardDemo() {
  return (
    <p className="link-demo">
      From the pier it is forty minutes to{" "}
      <HoverCard href="#great-orra" title="Great Orra" text="Painted houses, one bakery and the best crab sandwich for sixty miles." image={{ ...PHOTOS.harbour, alt: "" }} note="Four boats a day">Great Orra</HoverCard>. Stay on and you come to{" "}
      <HoverCard href="#the-calf" title="The Calf" text="Nobody lives here but the seals, and they would rather you stayed on the path." image={{ ...PHOTOS.bay, alt: "" }} note="May to September">The Calf</HoverCard>, where the ramp is steep and the beach is empty.
    </p>
  );
}

function TourDemo() {
  const [open, setOpen] = React.useState(false);
  const [said, setSaid] = React.useState("");
  return (
    <div className="tour-demo">
      <div className="tour-demo-app">
        <div id="tour-next"><span>Next boat</span><strong>12:20 to Great Orra</strong></div>
        <div id="tour-deck"><span>Front deck</span><strong>Dry, a little wind</strong></div>
        <div id="tour-ticket"><span>Your ticket</span><strong>Two people, one dog</strong></div>
      </div>
      <Button onClick={() => { setSaid(""); setOpen(true); }}>Show me round</Button>
      <p role="status">{said}</p>
      <Tour
        open={open}
        onClose={(finished) => { setOpen(false); setSaid(finished ? "That is everything." : "You can start it again whenever you like."); }}
        doneLabel="Got it"
        steps={[
          { title: "Welcome aboard", text: "Three things, and then you will know your way round." },
          { target: "#tour-next", title: "Your next boat", text: "This changes by itself if the weather does, so there is no need to keep looking." },
          { target: "#tour-deck", title: "What it is like out there", text: "The crew write this, standing on the deck." },
          { target: "#tour-ticket", title: "Your ticket", text: "Show it at the ramp. It works with no signal." },
        ]}
      />
    </div>
  );
}

/** A blurred twenty pixel copy of the harbour, small enough to travel inside the page. */
const TINY = "data:image/webp;base64,UklGRowAAABXRUJQVlA4IIAAAAAwBACdASoUAA8APtFUo0uoJKMhsAgBABoJQBOmUGPdCWzOMeFo7oCrhxAA/tYP/Qmh68bKMT47QTGBygXojIIQkNnuyP1cV85uWh9VPuAqnADaCqMkISq13C+FRdXRWJElD9058sbqX4Q3hRFxKFvn/vDJ8bwdwU4YL3SDlEAAAA==";

function PictureDemo() {
  const [turn, setTurn] = React.useState(0);
  // The preview keeps the real one back for a moment, so there is something to see on a fast connection.
  const [hold, setHold] = React.useState(true);
  React.useEffect(() => {
    setHold(true);
    const timer = window.setTimeout(() => setHold(false), 1400);
    return () => window.clearTimeout(timer);
  }, [turn]);
  return (
    <div className="picture-demo" data-hold={hold || undefined}>
      <div>
        <Picture {...PHOTOS.harbour} ratio="4 / 3" tiny={TINY} />
        <Picture src="/demo/not-there.webp" alt="The seals on Calf Sands" ratio="4 / 3" colour="#7f95a3" />
      </div>
      <Button size="sm" onClick={() => setTurn(turn + 1)}>Load it again</Button>
    </div>
  );
}

function InlineEditDemo() {
  return (
    <div className="edit-demo">
      <h3><InlineEdit label="Name of the boat" defaultValue="The Maud" onSave={(next) => new Promise((done, fail) => setTimeout(() => (/titanic/i.test(next) ? fail(new Error("The harbour master will not allow that one.")) : done()), 500))} /></h3>
      <div><InlineEdit label="Notes" multiline optional placeholder="Add a note" defaultValue="Carried the post from 1962 until the bridge opened. Starts on the second pull." /></div>
    </div>
  );
}

function SwatchesDemo() {
  return (
    <div className="form fields-demo">
      <Swatches legend="Colour" defaultValue="harbour" options={[{ value: "harbour", label: "Harbour blue", colour: "#2f5d7c" }, { value: "oilskin", label: "Oilskin", colour: "#d9a21b" }, { value: "deckchair", label: "Deckchair", colour: ["#f1ead9", "#b4442f"] }, { value: "moss", label: "Moss", colour: "#5c6b3c", soldOut: true }, { value: "soot", label: "Soot", colour: "#22252a" }, { value: "bone", label: "Bone", colour: "#eee6d6" }]} />
      <Swatches legend="Lining" options={[{ value: "sea", label: "Evening sea", image: PHOTOS.dusk.src }, { value: "snow", label: "Snowfield", image: PHOTOS.winter.src }, { value: "light", label: "Lighthouse", image: PHOTOS.lighthouse.src }]} />
    </div>
  );
}

function WindDemo() {
  const scale = chartScale(0, 40);
  const labels = GUSTS.map((_, index) => `${String(index * 3).padStart(2, "0")}:00`);
  return (
    <Chart title="Gusts at the pier" text="Knots, yesterday. A chart of our own, drawn inside the frame." table={{ head: ["", "Knots"], rows: labels.map((label, index) => [label, String(GUSTS[index])]) }}>
      <ChartPlot bands name="Gusts at the pier" labels={labels} scale={scale} side={String} read={(at) => [{ name: "knots", value: String(GUSTS[at]), colour: chartColour(0) }]}>
        {() => GUSTS.map((gust, index) => <svg key={index} className="gust" viewBox="0 0 24 24" aria-hidden="true" style={{ top: `${scale.place(gust)}%`, left: `${((index + 0.5) / GUSTS.length) * 100}%`, color: chartColour(0), rotate: `${index * 23 - 60}deg` }}><path d="M12 3l6 17-6-4-6 4z" fill="currentColor" /></svg>)}
      </ChartPlot>
    </Chart>
  );
}

/** A year of bookings made up from the day number, so it is the same every time. Busy at weekends and in summer. */
const BOOKINGS = Array.from({ length: 371 }, (_, index) => {
  const day = new Date(Date.UTC(2026, 11, 28) + index * 86400000);
  const summer = Math.max(0, Math.sin(((index - 80) / 365) * Math.PI * 2)) * 16;
  const weekend = [0, 6].includes(day.getUTCDay()) ? 9 : 0;
  const chance = Math.abs(Math.sin(index * 12.9898) * 43758.5453) % 1;
  return { date: day.toISOString().slice(0, 10), value: chance < 0.22 ? 0 : Math.round((summer + weekend + 3) * chance) };
});

const DOINGS: Omit<ActivityEntry, "id" | "at">[] = [
  { who: "Ines Duarte", did: "sold the last seat on", what: { label: "the 17:30", href: "#boat" }, icon: "tag" },
  { who: "Tom Okafor", did: "put the kettle on", icon: "check" },
  { who: "Bea Lindqvist", did: "left a note on", what: { label: "Berth 2" }, icon: "message", note: "Seal asleep on the steps. Use the other ladder." },
];
function FeedDemo() {
  const [entries, setEntries] = React.useState<ActivityEntry[] | null>(null);
  React.useEffect(() => {
    const ago = (hours: number) => new Date(Date.now() - hours * 3600000).toISOString();
    setEntries([
      { id: "a", who: "Bea Lindqvist", did: "moved", what: { label: "the Maud", href: "#maud" }, at: ago(0.2), icon: "boat" },
      { id: "b", who: "Tom Okafor", did: "left a note on", what: { label: "Berth 4", href: "#berth" }, at: ago(0.9), icon: "message", note: "The ring is loose again. I have tied her twice." },
      { id: "c", who: "Ines Duarte", did: "finished", what: { label: "the June timetable" }, at: ago(26), icon: "check" },
      { id: "d", who: "Wen Li", did: "paid for", what: { label: "a season ticket" }, at: ago(29), icon: "card" },
    ]);
  }, []);
  if (!entries) return null;
  const more = entries.length - 4;
  return (
    <div className="stack wide start feed-demo">
      <Button size="sm" variant="secondary" disabled={more >= DOINGS.length} onClick={() => setEntries([...entries, { ...DOINGS[more]!, id: `new${more}`, at: new Date().toISOString() }])}>Something happens</Button>
      <ActivityFeed entries={entries} />
    </div>
  );
}

const JOBS: BoardCard[] = [
  { id: "1", column: "todo", tag: "Paint", title: "New name on the stern", text: "She is the Maud, not the Mud.", who: { name: "Ines Duarte" } },
  { id: "2", column: "todo", tag: "Rigging", title: "Splice the spare line", who: { name: "Tom Okafor" } },
  { id: "3", column: "todo", tag: "Engine", title: "Order a water pump" },
  { id: "4", column: "doing", tag: "Hull", title: "Scrape and seal below the line", text: "Dry weather until Thursday.", who: { name: "Bea Lindqvist" } },
  { id: "5", column: "doing", tag: "Electrics", title: "Mend the mast light", who: { name: "Wen Li" } },
  { id: "6", column: "done", tag: "Engine", title: "Change the oil", who: { name: "Tom Okafor" } },
];

const TRIPS = ["Great Orra, 14 June", "North Holm, 2 July", "The Calf, 19 July"];
function UndoDemo() {
  const undoable = useUndo();
  const [trips, setTrips] = React.useState(TRIPS);
  const remove = (trip: string) => {
    setTrips((now) => now.filter((other) => other !== trip));
    undoable({ message: `${trip.split(",")[0]} removed`, onUndo: () => setTrips((now) => TRIPS.filter((other) => other === trip || now.includes(other))) });
  };
  return (
    <div className="stack form">
      <ul className="demo-list">{trips.map((trip) => <li key={trip}><span>{trip}</span><Button size="sm" variant="ghost" aria-label={`Remove ${trip}`} onClick={() => remove(trip)}>Remove</Button></li>)}</ul>
      {trips.length ? null : <Button size="sm" variant="secondary" onClick={() => setTrips(TRIPS)}>Start again</Button>}
    </div>
  );
}

function ReceiptButtons() {
  const print = useReceipt();
  return <Button onClick={() => print({ title: "Orra Ferries", lines: [{ label: "2 adults, day ticket", value: "£44.00" }, { label: "1 bike", value: "Free" }, { label: "Hot lunch", value: "£11.50" }], total: { label: "Paid", value: "£55.50" }, note: "We have emailed you a copy." })}>Pay £55.50</Button>;
}

function TaskButtons() {
  const run = useTask();
  const next = React.useRef(0);
  const files = ["harbour-at-dawn.jpg", "gull-stack.jpg", "crew-photo.jpg", "old-light.mov"];
  const upload = (fails: boolean) => {
    let tries = 0;
    run(files[next.current++ % files.length]!, async ({ report, signal }) => {
      tries += 1;
      for (let part = 0; part <= 1; part += 0.04 + Math.random() * 0.06) {
        if (signal.aborted) return;
        report(part);
        if (fails && tries === 1 && part > 0.6) throw new Error("The signal dropped at 60%");
        await wait(170);
      }
    });
  };
  return <div className="row"><Button size="sm" onClick={() => { upload(false); upload(false); }}>Upload two photos</Button><Button size="sm" variant="secondary" onClick={() => upload(true)}>Upload with a bad signal</Button></div>;
}

const NEWS = [
  { title: "Boarding at pier 2", text: "Great Orra, 09:40" }, { title: "Isla sent you a photo", text: "From the top deck", image: PHOTOS.ferry.src },
  { title: "The 11:05 is running late", text: "Now expected at 11:25" }, { title: "Your ticket is ready", text: "It works without a signal" },
];
function BellDemo() {
  const [items, setItems] = React.useState<Notice[]>([]);
  const next = React.useRef(0);
  const add = (minutes: number) => ({ ...NEWS[next.current % NEWS.length]!, id: String(next.current++), at: new Date(Date.now() - minutes * 60000).toISOString() });
  React.useEffect(() => setItems([add(4), add(52), { ...add(1500), read: true }]), []);
  return <div className="stack bell-demo"><NotificationBell items={items} /><Button size="sm" variant="secondary" onClick={() => setItems((now) => [add(0), ...now])}>Something happens</Button></div>;
}

function OfflineDemo() {
  const [online, setOnline] = React.useState(false);
  return <div className="stack wide"><OfflineNotice inline online={online} waiting={3} /><Button size="sm" variant="secondary" onClick={() => setOnline(!online)}>{online ? "Lose the signal" : "Get the signal back"}</Button></div>;
}

const SWATCHES = ["bg", "surface", "borderStrong", "textMuted", "text", "accent", "success", "danger"];

function HalftoneDemo() {
  const [inks, setInks] = React.useState<"one" | "four">("four");
  return (
    <>
      <Halftone className="fill" {...PHOTOS.harbour} inks={inks} />
      <div className="corner"><Button size="sm" variant="secondary" onClick={() => setInks(inks === "one" ? "four" : "one")}>{inks === "one" ? "Print it in colour" : "Print it in one ink"}</Button></div>
    </>
  );
}

/** A new card each time, so it can be scratched more than once. */
function ScratchDemo() {
  const [card, setCard] = React.useState(0);
  const [done, setDone] = React.useState(false);
  return (
    <div className="stack scratch-demo">
      <ScratchCard key={card} onReveal={() => setDone(true)}>
        <div className="scratch-prize"><p className="quiet">You have won</p><p className="big-number">Soup for two</p><p>Show this at the galley on any winter sailing.</p></div>
      </ScratchCard>
      {done ? <Button size="sm" variant="secondary" onClick={() => { setCard(card + 1); setDone(false); }}>Give me another</Button> : null}
    </div>
  );
}

/** Goes through its steps, and can be made to go wrong half way. */
function WaitDemo() {
  const [at, setAt] = React.useState(1);
  const [failed, setFailed] = React.useState<string>();
  const wrong = React.useRef(false);
  React.useEffect(() => {
    if (failed || at > 3) return;
    const timer = window.setTimeout(() => {
      if (at === 2 && wrong.current) {
        wrong.current = false;
        setFailed("Somebody else took those two. We can look again.");
      } else setAt(at + 1);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [at, failed]);
  const start = (fails: boolean) => {
    wrong.current = fails;
    setFailed(undefined);
    setAt(0);
  };
  return (
    <div className="stack narrow">
      <WaitSteps
        at={at}
        failed={failed}
        onRetry={() => setFailed(undefined)}
        steps={[{ label: "Checking the tides" }, { label: "Finding your seats", note: "Two together, by the window" }, { label: "Holding them for you", note: "For ten minutes" }, { label: "Printing your tickets" }]}
        done="All set. See you on the quay."
      />
      <div className="row"><Button size="sm" variant="secondary" onClick={() => start(false)}>Start again</Button><Button size="sm" variant="secondary" onClick={() => start(true)}>Make it go wrong</Button></div>
    </div>
  );
}

/** A small window with the line along its top edge. */
function PageProgressDemo() {
  const pages = [{ name: "The Calf", photo: PHOTOS.bay }, { name: "High Cabins", photo: PHOTOS.winter }, { name: "The Old Light", photo: PHOTOS.lighthouse }];
  const [at, setAt] = React.useState(0);
  const [to, setTo] = React.useState<number>();
  React.useEffect(() => {
    if (to === undefined) return;
    const timer = window.setTimeout(() => {
      setAt(to);
      setTo(undefined);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [to]);
  const page = pages[at]!;
  return (
    <div className="stack">
      <div className="window-demo">
        <PageProgress active={to !== undefined} within="parent" label="Loading the next page" />
        <strong>{page.name}</strong>
        <img {...page.photo} />
      </div>
      <Button size="sm" variant="secondary" onClick={() => setTo((at + 1) % pages.length)}>Next page</Button>
    </div>
  );
}

const WALKS = ["Lighthouse loop", "The long beach", "Seal rocks", "Peat road", "High Cabins", "Old harbour", "The two churches", "Gull Stack view", "Post road", "Wreck bay", "The Calf, all round", "North Holm ridge"];

/** The second press fails on purpose, to show what that looks like. */
function LoadMoreDemo() {
  const [shown, setShown] = React.useState(4);
  const presses = React.useRef(0);
  return (
    <div className="stack narrow more-demo">
      <ul className="demo-list">{WALKS.slice(0, shown).map((walk, at) => <li key={walk}><span>{walk}</span><b>{((at * 37) % 90) / 10 + 2} km</b></li>)}</ul>
      <LoadMore
        shown={shown}
        total={WALKS.length}
        noun="walks"
        onMore={async () => {
          presses.current += 1;
          const fails = presses.current === 2;
          await new Promise((next) => setTimeout(next, 1100));
          if (fails) throw new Error("No signal");
          setShown((now) => Math.min(WALKS.length, now + 4));
        }}
      />
    </div>
  );
}

function HelpfulDemo() {
  return (
    <Again>{() => (
      <div className="stack narrow">
        <p className="lead">Dogs travel free, on a lead, on the outside deck.</p>
        <Helpful />
      </div>
    )}</Again>
  );
}

/** Ends the day after tomorrow, whenever that is. */
function OfferDemo() {
  const [ends, setEnds] = React.useState<string>();
  React.useEffect(() => setEnds(new Date(Date.now() + 2.3 * 864e5).toISOString()), []);
  return ends ? <div className="page-demo"><Block block="offer-bar" props={{ ...sample("offer-bar"), ends }} /><img className="cover" {...PHOTOS.bay} /></div> : null;
}

export const DEMOS: Record<string, () => React.ReactNode> = {
  section: () => <Section headline="Before you sail" intro="Two things worth knowing, whichever boat you take." split><p className="lead">Boats leave on time. If you can see the ramp lifting, wave, and we will see what we can do.</p></Section>,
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
  "contour-field": () => <div className="fill accent"><ContourField /></div>,
  odometer: OdometerDemo,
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
  compare: () => <Compare className="fill" {...SAMPLES.compare} />,
  stories: () => <Stories className="stories-demo" {...SAMPLES.stories} />,
  dock: DockDemo,
  pagination: PaginationDemo,
  consent: () => <Consent inline storageKey="demo-cookie-choice" policyHref="#policy" onChoice={() => undefined} purposes={[{ id: "stats", label: "Counting visits", about: "Which pages are read, with no names attached." }, { id: "maps", label: "Maps", about: "Lets the map remember where you were." }]} />,
  "hero-aperture": () => <Scroller label="Aperture hero preview"><Block block="hero-aperture" props={{ ...sample("hero-aperture"), height: "var(--scroller)" }} /></Scroller>,
  "feature-scroll": () => <Scroller label="Scrolling story preview"><Block block="feature-scroll" props={{ ...sample("feature-scroll"), height: "var(--scroller)" }} /></Scroller>,
  timeline: () => <Scroller label="Timeline preview"><Block block="timeline" props={sample("timeline")!} section={{}} /></Scroller>,
  "cta-photo": () => <Scroller label="Photo call to action preview"><div className="scroll-gap" /><Block block="cta-photo" props={sample("cta-photo")!} /><div className="scroll-gap" /></Scroller>,
  "slide-confirm": SlideDemo,
  "ink-button": () => <div className="row"><InkButton href="#preview">See the islands</InkButton><InkButton>Book a crossing</InkButton></div>,
  "copy-button": CopyDemo,
  "tilt-card": () => (
    <TiltCard className="tilt-demo"><img {...PHOTOS.lighthouse} /><div><strong>The Old Light</strong><span>Fl(3) 15s 41m 18M</span></div></TiltCard>
  ),
  "flip-card": () => (
    <FlipCard className="flip-demo" label="the way to High Cabins" front={<div className="flip-front"><img {...PHOTOS.winter} /><strong>High Cabins</strong></div>} back={<div className="flip-back"><strong>Getting there</strong><p>Boat to North Holm, then two hours on foot. The key is under the third stone.</p></div>} />
  ),
  "tear-ticket": TicketDemo,
  checkbox: CheckboxDemo,
  "radio-cards": () => <div className="form"><RadioCards legend="Ticket" name="demo-ticket" defaultValue="day" options={[{ value: "single", label: "Single", text: "One crossing, any boat today.", price: "£14" }, { value: "day", label: "Day ticket", text: "Hop on and off until midnight.", price: "£22" }, { value: "week", label: "Week", text: "Seven days, all three islands.", price: "£68" }]} /></div>,
  "otp-input": OtpDemo,
  "range-slider": RangeDemo,
  stepper: StepperDemo,
  calendar: CalendarDemo,
  "date-picker": () => <div className="form fields-demo"><DatePicker id="demo-sailing" label="When are you sailing?" description="Type it or pick it. No boats on a Tuesday." min="today" isFree={(date) => fare(date) > 0} quick={[{ label: "Tomorrow", in: 1 }, { label: "In a week", in: 7 }, { label: "In a month", in: 30 }]} /><DatePicker id="demo-born" label="Date of birth" max="today" placeholder="14 June 1984" /></div>,
  "date-range": () => <div className="form"><DateRange legend="Your stay at High Cabins" shortest={2} isFree={(night) => !taken(night)} note={(night) => (taken(night) ? undefined : `£${fare(night) + 60}`)} summary={(from, _to, nights) => `£${Array.from({ length: nights }, (_, at) => fare(new Date(Date.parse(from) + at * 864e5).toISOString().slice(0, 10)) + 60).reduce((sum, price) => sum + price, 0)} for the cabin`} /></div>,
  combobox: () => <div className="form fields-demo"><Combobox id="demo-from" label="Where from?" options={HARBOURS} defaultValue="dunmore" /><Combobox id="demo-to" label="Where to?" placeholder="Try typing eglise" options={HARBOURS} /></div>,
  "tags-input": () => <div className="form fields-demo"><TagsInput id="demo-interests" label="What do you like?" defaultValue={["Lighthouses", "Wild swimming"]} suggestions={["Lighthouses", "Wild swimming", "Seabirds", "Long walks", "Old boats", "Cake", "Photography"]} most={6} /><TagsInput id="demo-guests" label="Who should get a ticket?" placeholder="name@example.com" check={(tag) => (/^\S+@\S+\.\S+$/.test(tag) ? undefined : `${tag} is not an email address.`)} /></div>,
  segmented: SegmentedDemo,
  "password-field": () => <div className="form"><PasswordField id="demo-password" label="Choose a password" avoid={["Bea Lindqvist"]} /></div>,
  slider: SliderDemo,
  swatches: SwatchesDemo,
  signature: SignatureDemo,
  "hover-card": HoverCardDemo,
  tour: TourDemo,
  picture: PictureDemo,
  "inline-edit": InlineEditDemo,
  popover: PopoverDemo,
  rating: RatingDemo,
  "file-drop": () => <FileDrop label="Drop photos of the lost item" hint="Or tap to choose. Pictures up to 10 MB." accept="image/*" />,
  "toast-stack": () => <ToastStackProvider><StackToastButtons /></ToastStackProvider>,
  "toast-island": () => <ToastIslandProvider><IslandButtons /></ToastIslandProvider>,
  "toast-undo": () => <UndoProvider><UndoDemo /></UndoProvider>,
  "toast-receipt": () => <ReceiptProvider><ReceiptButtons /></ReceiptProvider>,
  "task-tray": () => <TaskTrayProvider><TaskButtons /></TaskTrayProvider>,
  "notification-bell": BellDemo,
  "offline-notice": OfflineDemo,
  icon: () => <ul className="icon-demo">{ICONS.map((name) => <li key={name}><Icon name={name} size={26} /><span>{name}</span></li>)}</ul>,
  "tab-bar": TabBarDemo,
  "side-nav": SideNavDemo,
  "cta-bar": () => <div className="phone-demo"><img {...PHOTOS.winter} /><CtaBar inline note="Open until 18:00" quick={[{ label: "Call", href: "#call", icon: "phone" }, { label: "Message", href: "#message", icon: "message" }]} primary={{ label: "Book a visit", href: "#book" }} /></div>,
  "footer-reveal": () => <Scroller label="Reveal footer preview"><div className="scroll-page"><p className="big-word">Keep going</p></div><Block block="footer-reveal" props={sample("footer-reveal")!} /></Scroller>,
  chart: WindDemo,
  "line-chart": () => <LineChart title="Passengers" text="Both boats, by month" labels={MONTHS} series={[{ name: "This year", values: [820, 910, 1340, 2210, 3050, 4120, 5380, 5610, 3720, 2480, 1290, 1060] }, { name: "Last year", values: [760, 880, 1190, 1870, 2640, 3480, 4310, 4650, 3150, 1940, 1120, 940] }]} />,
  "bar-chart": () => <div className="stack wide charts-demo"><BarChart title="Tickets sold" text="Last week, all crossings" labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]} series={[{ name: "Tickets", values: [120, 98, 134, 160, 310, 480, 420] }]} highlight="Sat" target={{ label: "Break even", value: 150 }} /><BarChart layout="rows" title="Where people get off" labels={["Great Orra", "North Holm", "The Calf", "Little Skerry, when the tide allows"]} series={[{ name: "People", values: [5210, 2380, 1140, 260] }]} /></div>,
  sparkline: () => <ul className="demo-list spark-demo"><li><span>Great Orra</span><Sparkline values={[40, 44, 41, 52, 58, 62]} label="Up from 40 to 62" /><b>62</b></li><li><span>North Holm</span><Sparkline values={[31, 29, 33, 30, 32, 31]} label="Level at about 31" /><b>31</b></li><li><span>The Calf</span><Sparkline values={[22, 24, 19, 17, 12, 9]} label="Down from 22 to 9" colour="var(--novara-color-danger)" /><b>9</b></li></ul>,
  "stat-card": () => <div className="stats-demo"><StatCard label="Takings" value={48210} was={43900} versus="last month" format={{ style: "currency", currency: "GBP", maximumFractionDigits: 0 }} trend={[31, 34, 33, 38, 43.9, 48.21]} href="#takings" /><StatCard label="Average wait" value={11} was={14} versus="last month" lowerIsBetter format={{ style: "unit", unit: "minute" }} trend={[16, 15, 17, 15, 14, 11]} /><StatCard label="Boats cancelled" value={4} was={2} versus="last month" lowerIsBetter trend={[1, 0, 3, 1, 2, 4]} /></div>,
  "share-bar": () => <ShareBar title="Where the money goes" format={{ style: "currency", currency: "GBP", maximumFractionDigits: 0 }} parts={[{ label: "Fuel", value: 41200 }, { label: "Crew", value: 36800 }, { label: "Repairs", value: 17500 }, { label: "Harbour dues", value: 9100 }, { label: "Soup", value: 2300 }]} />,
  "calendar-heat": () => <CalendarHeat title="Bookings" text="Every day of 2027" unit={["booking", "bookings"]} days={BOOKINGS} />,
  "activity-feed": FeedDemo,
  board: () => <Board label="Boatyard jobs" columns={[{ id: "todo", title: "To do" }, { id: "doing", title: "On the slip", limit: 2 }, { id: "done", title: "In the water" }]} cards={JOBS} />,
  sheet: SheetDemo,
  menu: MenuDemo,
  progress: ProgressDemo,
  skeleton: () => <div className="form"><Skeleton picture="16 / 9" avatar lines={2} label="Loading the article" /></div>,
  "tide-loader": () => <TideLoader size={132} label="Waiting for the tide" />,
  "text-reveal": () => <Again>{() => <TextReveal as="h3" className="big-word">Out past the last lamp, the sea keeps its own time.</TextReveal>}</Again>,
  "weight-wave": () => <p className="huge-word"><WeightWave weights={[100, 700]}>Low tide</WeightWave></p>,
  marker: () => (
    <Again>{() => (
      <p className="marker-demo">The boat is <Marker kind="strike" colour="var(--novara-color-danger)">sometimes</Marker> <Marker kind="underline" delay={700}>always</Marker> on time, the soup is <Marker delay={1200}>properly hot</Marker>, and the view costs <Marker kind="circle" delay={1700} colour="var(--novara-color-success)">nothing</Marker>.</p>
    )}</Again>
  ),
  "scroll-highlight": () => <Scroller label="Scroll highlight preview"><Room><ScrollHighlight className="read-demo">We started with one rowing boat and a promise to the post office. A hundred years on, the boats are bigger and the promise is the same: if it can cross, we will carry it.</ScrollHighlight></Room></Scroller>,
  typewriter: () => <p className="big-word type-demo"><Typewriter loop lines={["Somewhere quiet.", "Somewhere with seals.", "Somewhere by the sea."]} /></p>,
  scramble: ScrambleDemo,
  caustics: () => <div className="fill"><Caustics /></div>,
  "dot-field": () => <div className="fill accent"><DotField /></div>,
  "route-steps": () => <Scroller label="Route steps preview"><Block block="route-steps" props={sample("route-steps")!} section={{}} /><div className="scroll-gap" /></Scroller>,
  "event-list": () => <Soon block="event-list" />,
  countdown: () => <Soon block="countdown" />,
  contents: ContentsDemo,
  product: () => <BasketProvider storageKey="demo-basket" {...shop}><ProductDemo /></BasketProvider>,
  basket: () => <BasketProvider storageKey="demo-basket" {...shop}><BasketButtons /></BasketProvider>,
  snow: () => (
    <div className="fill snow-demo">
      <div className="snow-note"><p className="lead">Winter sailings</p><p className="quiet">Four a day, and soup on all of them.</p></div>
      <div className="snow-note small"><p>Brush it off</p></div>
      <Snow density={0.45} settle=".snow-note" />
    </div>
  ),
  "night-sky": () => <NightSky className="fill" place={[57.1, -6.2]} at="2027-01-15T21:00:00Z" facing="south" speed={60} names />,
  meadow: () => <div className="fill meadow-demo"><Meadow /></div>,
  drafting: () => <div className="fill accent"><Drafting /></div>,
  halftone: () => <HalftoneDemo />,
  reflection: () => <Reflection className="fill" {...PHOTOS.winter} waterline={0.64} />,
  "scratch-card": () => <ScratchDemo />,
  "wait-steps": WaitDemo,
  "page-progress": PageProgressDemo,
  "load-more": LoadMoreDemo,
  helpful: HelpfulDemo,
  "offer-bar": OfferDemo,
  "month-events": () => <Soon block="month-events" />,
  "rain-glass": () => <RainGlass className="fill" {...PHOTOS.harbour} />,
};

/** Demos that keep some space around them. Everything else that is a section, or listed here as full, runs to the edges. */
const PADDED = new Set(["stories", "consent", "pagination", "dock", "loupe"]);
const FULL = new Set(["snow", "night-sky", "meadow", "drafting", "halftone", "reflection", "side-nav", "lantern", "develop", "mist", "contour-field", "marquee", "caustics", "dot-field", "rain-glass", "scroll-highlight", "section"]);
/** Navigation is shown over a page, because that is where it lives. */
const OVER_PAGE = new Set(["service-status", "nav-island", "nav-overlay", "announcement", "nav-mega", "nav-bar"]);
/** These hold a drawing context, and phones allow only a few, so they are taken down again when they are far away. */
const HUNGRY = new Set(["snow", "night-sky", "meadow", "drafting", "halftone", "reflection", "mist", "develop", "caustics", "rain-glass", "dot-field", "contour-field", "hero", "lantern"]);

function Preview({ name }: { name: string }) {
  const Custom = DEMOS[name];
  if (Custom) return <Custom />;
  // Only the spacing of a section here. Its heading belongs to a page, not to the component.
  const { headline: _, intro: __, split: ___, ...spacing } = FRAMES[name] ?? {};
  const block = <Block block={name} props={sample(name)!} section={FRAMES[name] ? spacing : undefined} />;
  return OVER_PAGE.has(name) ? <div className="page-demo">{block}<img className="cover" {...(name === "nav-overlay" ? PHOTOS.stack : PHOTOS.bay)} /></div> : block;
}

export const hasDemo = (name: string) => name in DEMOS || isBlock(name);

/** Draws a demo in its frame. With lazy, it waits until it is nearly on screen. */
export function Demo({ name, lazy = false }: { name: string; lazy?: boolean }) {
  const frame = React.useRef<HTMLDivElement>(null);
  const [near, setNear] = React.useState(!lazy);
  React.useEffect(() => {
    if (!lazy) return;
    const element = frame.current!;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry!.isIntersecting) {
        setNear(true);
        if (!HUNGRY.has(name)) watch.disconnect();
      } else setNear((was) => {
        // Hold the height, so the page does not jump when the demo goes.
        if (was) element.style.minHeight = `${element.offsetHeight}px`;
        return false;
      });
    }, { rootMargin: "80% 0px" });
    watch.observe(element);
    return () => watch.disconnect();
  }, [lazy, name]);
  const section = isBlock(name);
  return (
    <div ref={frame} className="stage" data-demo={name} data-section={section || undefined} data-bleed={FULL.has(name) || (section && !PADDED.has(name)) || undefined}>
      {near ? <Preview name={name} /> : null}
    </div>
  );
}
