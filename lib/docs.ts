export interface PropDoc {
  name: string;
  type: string;
  fallback?: string;
  about: string;
}

export interface Doc {
  usage: string;
  props?: PropDoc[];
  /** Keyboard, screen reader and reduced motion behaviour, or a limit worth knowing. */
  notes?: string[];
}

const p = (name: string, type: string, about: string, fallback?: string): PropDoc => ({ name, type, about, fallback });
const field = [
  p("id", "string", "Ties the label, help text and error to the control. Required."),
  p("label", "string", "Visible label. Required."),
  p("description", "string", "Help text under the label."),
  p("error", "string", "Marks the field invalid and announces the message."),
];

export const DOCS: Record<string, Doc> = {
  theme: {
    usage: `import "./novara.css";

// Dark is the default. For light, on the page or any section:
<html data-novara-theme="light">`,
    notes: ["Every component reads these variables, so changing a value restyles the whole set.", "The theme names Josefin Sans and Jura but does not load them. Load them yourself, or point the two font variables at your own."],
  },
  "split-flap": {
    usage: `<SplitFlap value={platform} length={12} />`,
    props: [
      p("value", "string", "Text to show. Changing it flips the board. Required."),
      p("length", "number", "Fixed number of tiles. Shorter text is padded.", "value.length"),
      p("speed", "number", "Milliseconds per flip.", "70"),
      p("stagger", "number", "Extra delay for each tile to the right, in milliseconds.", "35"),
    ],
    notes: ["Screen readers get the whole value, not single letters.", "With reduced motion the new text appears at once.", "Set font-size on it to scale the tiles."],
  },
  "hold-button": {
    usage: `<HoldButton tone="danger" doneLabel="Deleted" onComplete={deleteProject}>
  Hold to delete
</HoldButton>`,
    props: [
      p("onComplete", "() => void", "Runs after a full hold. Required."),
      p("duration", "number", "Milliseconds to hold.", "1100"),
      p("tone", '"accent" | "danger"', "Fill colour.", '"accent"'),
      p("holdingLabel", "string", "Shown during the hold.", '"Keep holding"'),
      p("doneLabel", "string", "Shown briefly afterwards.", '"Done"'),
    ],
    notes: ["Works by holding Enter or Space as well as a pointer.", "Assistive technology that sends a plain click completes at once, because it cannot hold. Keep an undo for anything serious."],
  },
  loupe: {
    usage: `<Loupe src="/chart.webp" alt="Sea chart of the Orra Isles" zoom={3} />`,
    props: [
      p("src", "string", "Image to show. Required."),
      p("alt", "string", "Description of the image. Required."),
      p("zoomSrc", "string", "A sharper file for the lens.", "src"),
      p("zoom", "number", "Magnification.", "3"),
      p("size", "number", "Lens diameter in pixels.", "170"),
      p("rest", "[x, y] | null", "Where the lens waits, from 0 to 1. null hides it.", "[0.5, 0.5]"),
    ],
    notes: ["Focus it and use the arrow keys to move the lens.", "On a touch screen, drag the lens itself in any direction, or tap where you want it. The rest of the image still scrolls the page.", "The lens is only as sharp as the file, so use an image about as wide as display width times zoom."],
  },
  lantern: {
    usage: `<Lantern radius={220} rest={[0.3, 0.6]}>
  <img src="/room.webp" alt="The dining room" />
</Lantern>`,
    props: [
      p("radius", "number", "Reach of the light in pixels.", "220"),
      p("darkness", "number", "0 is a bright room, 1 is pitch black.", "0.82"),
      p("rest", "[x, y]", "Where the light waits, from 0 to 1.", "[0.5, 0.5]"),
    ],
    notes: ["Links and buttons inside still work.", "On a touch screen, drag the light to carry it, or tap to send it somewhere.", "The flicker stops with reduced motion.", "Do not put essential text in the dark parts."],
  },
  redact: {
    usage: `<p>
  The buyer was <Redact>a shell company in Jersey</Redact>.
</p>

// Or control it yourself
<Redact revealed={open}>the full amount</Redact>`,
    props: [
      p("revealed", "boolean", "Controls the bar. Leave it out to reveal on scroll."),
      p("delay", "number", "Milliseconds to wait. Use it to stagger several.", "0"),
    ],
    notes: ["This is decoration, not security. The words are always in the page source.", "Without JavaScript, the scroll version shows the text plainly."],
  },
  develop: {
    usage: `<Develop className="photo" src="/ridge.webp" alt="A cabin below the ridge" />

/* It fills its box, so give it a size. */
.photo { aspect-ratio: 4 / 3; }`,
    props: [
      p("src", "string", "Same-origin image, or one served with CORS headers. Required."),
      p("alt", "string", "Description of the image. Required."),
      p("duration", "number", "Milliseconds to develop.", "2600"),
      p("colour", "boolean", "Finish in colour rather than black and white.", "false"),
      p("focus", "[x, y]", "Point kept in frame when cropped, from 0 to 1.", "[0.5, 0.5]"),
    ],
    notes: ["Plays once, when it scrolls into view. Change its key to play it again.", "Without WebGL, or with reduced motion, the finished photo shows straight away."],
  },
  mist: {
    usage: `<div style={{ position: "relative" }}>
  <img src="/ridge.webp" alt="Hills at dawn" />
  <Mist density={0.9} />
</div>`,
    props: [
      p("density", "number", "0 is clear, 1 is thick.", "0.9"),
      p("speed", "number", "Drift speed.", "1"),
      p("colour", "[r, g, b]", "Mist colour, from 0 to 255.", "[235, 238, 242]"),
    ],
    notes: ["Clicks pass straight through it.", "It stops drawing when off screen, and holds still with reduced motion.", "Each one uses a WebGL context. Browsers allow about sixteen on a page."],
  },
  stories: {
    usage: `<Stories
  label="A day on the ridge"
  stories={[
    { src: "/day.webp", alt: "The ridge at noon", caption: "Noon, looking north" },
    { src: "/dusk.webp", alt: "The ridge at dusk", caption: "Lamps on by six" },
  ]}
/>`,
    props: [
      p("stories", "Story[]", "Each has src, alt and an optional caption. Required."),
      p("duration", "number", "Milliseconds per story.", "5000"),
      p("label", "string", "Name for screen readers.", '"Stories"'),
    ],
    notes: ["Left and right arrow keys work when it has focus.", "It pauses while hovered or held, and has a pause button.", "With reduced motion it only moves when asked."],
  },
  "contour-field": {
    usage: `<section style={{ position: "relative", color: "steelblue" }}>
  <ContourField />
  <h1>Your heading</h1>
</section>`,
    props: [
      p("levels", "number", "Number of height lines.", "11"),
      p("cell", "number", "Pixels between samples. Smaller is smoother and slower.", "9"),
      p("speed", "number", "How fast the ground shifts.", "1"),
      p("lift", "number", "How far the pointer raises the ground. 0 turns it off.", "0.55"),
    ],
    notes: ["Lines use the current text colour.", "It stops drawing when off screen, and holds still with reduced motion."],
  },
  odometer: {
    usage: `<Odometer value={total} format={{ style: "currency", currency: "GBP" }} />`,
    props: [
      p("value", "number", "The number to show. Required."),
      p("format", "Intl.NumberFormatOptions", "Currency, decimals, units and so on."),
      p("locale", "string", "Number format locale.", '"en-GB"'),
      p("duration", "number", "Milliseconds to settle.", "900"),
    ],
    notes: ["Screen readers get the formatted number."],
  },
  compare: {
    usage: `<Compare
  before={{ src: "/day.webp", alt: "The ridge by day" }}
  after={{ src: "/night.webp", alt: "The ridge by night" }}
/>`,
    props: [
      p("before", "{ src, alt }", "Left image. Required."),
      p("after", "{ src, alt }", "Right image, the same shape as the left. Required."),
      p("start", "number", "Starting position, from 0 to 100.", "50"),
      p("label", "string", "Name of the slider for screen readers.", '"Reveal before or after"'),
    ],
    notes: ["Drag from anywhere on the picture.", "A native range input sits behind it, so arrow keys, Home and End all work."],
  },
  marquee: {
    usage: `<Marquee duration={24} gap="3rem">
  {clients.map((client) => <img key={client.name} src={client.logo} alt={client.name} />)}
</Marquee>`,
    props: [
      p("duration", "number", "Seconds per loop.", "24"),
      p("reverse", "boolean", "Run left to right.", "false"),
      p("gap", "string", "Space between items.", '"2.5rem"'),
    ],
    notes: ["The repeated copy is hidden from screen readers and the keyboard.", "With reduced motion it becomes a plain scrolling row."],
  },
  "command-menu": {
    usage: `const [open, setOpen] = useState(false);

<CommandMenu
  open={open}
  onOpenChange={setOpen}
  commands={[
    { id: "new", label: "New invoice", group: "Create", hint: "N", onSelect: createInvoice },
  ]}
/>`,
    props: [
      p("open", "boolean", "Whether it is showing. Required."),
      p("onOpenChange", "(open: boolean) => void", "Asks you to open or close it. Required."),
      p("commands", "Command[]", "Each has id, label and onSelect, plus optional group, hint and keywords. Required."),
      p("placeholder", "string", "Prompt in the search box.", '"Type a command"'),
      p("hotkey", "string | null", "Letter used with Ctrl or Cmd. null turns it off.", '"k"'),
    ],
    notes: ["The search on this site is this component."],
  },
  tabs: {
    usage: `<Tabs
  label="Invoice"
  items={[
    { value: "summary", label: "Summary", content: <Summary /> },
    { value: "history", label: "History", content: <History /> },
  ]}
/>`,
    props: [
      p("items", "TabItem[]", "Each has value, label and optional content. Required."),
      p("label", "string", "Name of the tab list for screen readers. Required."),
      p("value", "string", "Selected tab, when you control it."),
      p("defaultValue", "string", "Starting tab.", "first item"),
      p("onValueChange", "(value: string) => void", "Runs when the tab changes."),
    ],
    notes: ["Arrow keys, Home and End move between tabs."],
  },
  dialog: {
    usage: `<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title="Send this invoice?"
  footer={<Button onClick={send}>Send invoice</Button>}
>
  It goes to accounts@example.com.
</Dialog>`,
    props: [
      p("open", "boolean", "Whether it is showing. Required."),
      p("onClose", "() => void", "Runs on Escape or a click outside. Required."),
      p("title", "string", "Heading and accessible name. Required."),
      p("footer", "ReactNode", "Row of actions."),
      p("initialFocusRef", "RefObject<HTMLElement>", "What to focus first.", "the panel"),
    ],
    notes: ["Focus stays inside and returns to where it was on close.", "The page behind does not scroll."],
  },
  toast: {
    usage: `// Once, around your app
<ToastProvider>{children}</ToastProvider>

// Anywhere inside it
const toast = useToast();
toast({ message: "Invoice deleted", action: { label: "Undo", onClick: restore } });`,
    props: [
      p("message", "string", "What happened. Required."),
      p("tone", '"info" | "success" | "error"', "Marker colour. Errors interrupt screen readers.", '"info"'),
      p("action", "{ label, onClick }", "One button, such as undo."),
      p("duration", "number", "Milliseconds on screen. 0 keeps it.", "5000"),
    ],
    notes: ["Hovering or focusing pauses the timer.", "At most three show at once. Change it with max on the provider."],
  },
  tooltip: {
    usage: `<Tooltip content="Copies the public link">
  <Button variant="secondary">Share</Button>
</Tooltip>`,
    props: [
      p("content", "string", "The hint. Required."),
      p("side", '"top" | "bottom"', "Which side it opens on.", '"top"'),
      p("delay", "number", "Milliseconds of hovering before it opens.", "250"),
    ],
    notes: ["Opens at once on keyboard focus and closes on Escape.", "On a touch screen a tap opens it, and a tap elsewhere closes it. Never put essential information here."],
  },
  switch: {
    usage: `<Switch label="Email me receipts" defaultChecked onCheckedChange={save} />`,
    props: [
      p("label", "string", "Visible label. Required."),
      p("checked", "boolean", "State, when you control it."),
      p("defaultChecked", "boolean", "Starting state.", "false"),
      p("onCheckedChange", "(checked: boolean) => void", "Runs on change."),
    ],
  },
  button: {
    usage: `<Button loading={saving} onClick={save}>Save changes</Button>
<Button variant="secondary" size="sm">Preview</Button>`,
    props: [
      p("variant", '"primary" | "secondary" | "ghost" | "danger"', "Look.", '"primary"'),
      p("size", '"sm" | "md" | "lg"', "Height and text size.", '"md"'),
      p("loading", "boolean", "Shows a spinner and ignores clicks.", "false"),
    ],
    notes: ["While loading it stays focusable, so keyboard users do not lose their place."],
  },
  badge: {
    usage: `<Badge tone="success" dot="pulse">Live</Badge>`,
    props: [
      p("tone", '"neutral" | "accent" | "success" | "danger"', "Colour.", '"neutral"'),
      p("dot", 'boolean | "pulse"', "Adds a status dot.", "false"),
      p("srLabel", "string", "Replaces the text for screen readers."),
    ],
  },
  card: {
    usage: `<Card as="article" interactive>
  <h3><a href="/work/orra">Orra Ferries</a></h3>
</Card>`,
    props: [
      p("as", '"div" | "article" | "li"', "Element to render.", '"div"'),
      p("padded", "boolean", "Inner padding.", "true"),
      p("interactive", "boolean", "Lift on hover and focus.", "false"),
    ],
  },
  table: {
    usage: `<Table
  caption="Sailings today"
  rows={sailings}
  rowKey={(row) => row.id}
  columns={[
    { key: "to", header: "To", render: (row) => row.to, sortValue: (row) => row.to },
    { key: "free", header: "Spaces", numeric: true, render: (row) => row.free, sortValue: (row) => row.free },
  ]}
/>`,
    props: [
      p("caption", "string", "Names the table. Required."),
      p("columns", "TableColumn<Row>[]", "key, header and render, plus optional numeric and sortValue. Required."),
      p("rows", "Row[]", "Your data. Required."),
      p("rowKey", "(row, index) => string", "Stable key for each row. Required."),
      p("captionVisible", "boolean", "Hide the caption visually but keep it for screen readers.", "true"),
      p("emptyMessage", "string", "Shown when there are no rows.", '"No results."'),
    ],
    notes: ["Wide tables scroll inside their own box."],
  },
  input: {
    usage: `<Input id="email" type="email" label="Work email" description="We send the quote here." error={errors.email} />`,
    props: [...field, p("...rest", "InputHTMLAttributes", "Everything a normal input takes.")],
  },
  select: {
    usage: `<Select
  id="berth"
  label="Berth"
  placeholder="Choose a berth"
  options={[{ label: "Inner harbour", value: "inner" }, { label: "Pontoon", value: "pontoon" }]}
/>`,
    props: [...field, p("options", "SelectOption[]", "label, value and optional disabled. Required."), p("placeholder", "string", "Shown until something is chosen.")],
    notes: ["It is the browser's own select, so phones show their native picker."],
  },
  textarea: {
    usage: `<Textarea id="notes" label="Notes for the crew" rows={5} />`,
    props: [...field, p("rows", "number", "Visible lines.", "4")],
  },
  hero: {
    usage: `<Hero
  headline="Cross before the tide turns."
  sub="Four sailings a day between the Orra Isles."
  primary={{ href: "/book", label: "Book a crossing" }}
/>`,
    props: [
      p("headline", "string", "The heading. Required."),
      p("eyebrow", "string", "Short line above the heading."),
      p("sub", "string", "Supporting sentence."),
      p("primary, secondary", "{ href, label }", "Links."),
      p("as", '"h1" | "h2"', "Heading level.", '"h1"'),
      p("background", "ReactNode", "Replaces the contour lines. null for none.", "<ContourField />"),
    ],
  },
  pricing: {
    usage: `<Pricing
  plans={[
    {
      name: "Harbour",
      description: "For a single boat.",
      monthly: 18,
      yearly: 15,
      features: ["One berth", "Tide alerts"],
      cta: { label: "Choose Harbour", href: "/join" },
    },
  ]}
/>`,
    props: [
      p("plans", "PricingPlan[]", "name, description, monthly, yearly, features, cta and optional featured. Required."),
      p("currency", "string", "ISO currency code.", '"GBP"'),
      p("locale", "string", "Number format locale.", '"en-GB"'),
      p("yearlyLabel", "string", "Label on the switch.", '"Pay yearly"'),
    ],
    notes: ["Columns respond to the width of the block, not the screen."],
  },
  faq: {
    usage: `<Faq items={[{ question: "Can I bring a dog?", answer: "Yes, on every sailing." }]} />`,
    props: [p("items", "{ question, answer }[]", "The questions. Required."), p("defaultOpen", "number", "Index open at the start. -1 for none.", "0")],
  },
  footer: {
    usage: `<Footer
  brand="Orra Ferries"
  tagline="Four sailings a day, weather allowing."
  columns={[{ title: "Travel", links: [{ label: "Timetable", href: "/times" }] }]}
  legal="Registered in Scotland."
/>`,
    props: [
      p("brand", "string", "Name. Required."),
      p("tagline", "string", "Line under the name."),
      p("columns", "{ title, links }[]", "Groups of links."),
      p("legal", "ReactNode", "Last line."),
    ],
  },
};
