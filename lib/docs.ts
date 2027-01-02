export interface PropDoc {
  name: string;
  type: string;
  fallback?: string;
  about: string;
}

export interface Doc {
  /** Leave it out for sections: their example is written from lib/samples.ts. */
  usage?: string;
  /** Leave it out to read the props from the source instead. */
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
    notes: ["Every component reads these variables, so changing a value restyles the whole set.", "The theme names Josefin Sans and Jura but does not load them. Install type-house to load them, or pick another of the font pairs.", "Fonts of your own go in --novara-font-display and --novara-font-body. --novara-weight-display and --novara-weight-title say how heavy headlines and small titles are."],
  },
  section: {
    usage: `<Section headline="Places worth the crossing" intro="Six within an hour of the pier.">
  <Carousel label="Places" items={places} />
</Section>

<Section theme="light" split headline="Before you ask">
  <Faq items={questions} />
</Section>`,
    notes: ["Components here that do not run edge to edge have no outer spacing of their own. This gives them the same amount.", "Two plain sections in a row share the space between them, so gaps do not double up."],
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

  /* Navigation */
  "nav-mega": { notes: ["Hovering opens a panel after a short wait, so crossing the bar on the way elsewhere does nothing. Clicking and Enter open it at once.", "Escape, a click outside or tabbing past the end closes it.", "Pass your router's link as linkAs, for example linkAs={Link} in Next.js.", "It is the header of this site."] },
  "nav-island": { notes: ["It sticks to the top of whatever scrolls it, so put it first in the page.", "On a narrow page the links fold into the bar behind a menu button."] },
  "nav-overlay": { notes: ["Focus moves into the menu, stays there and returns to the button on close.", "The page behind does not scroll while it is open."] },
  dock: {
    usage: `<Dock
  current="Map"
  items={[
    { label: "Home", icon: <HomeIcon />, href: "/" },
    { label: "Map", icon: <MapIcon />, href: "/map" },
    { label: "Search", icon: <SearchIcon />, onSelect: openSearch },
  ]}
/>`,
    notes: ["On a touch screen, slide along it and let go on the one you want.", "Icons can be any SVG. They take the text colour."],
  },
  breadcrumbs: { notes: ["On a narrow screen it scrolls sideways instead of wrapping."] },
  pagination: {
    usage: `<Pagination page={page} pages={24} onPageChange={setPage} />

// With real links, so it works without JavaScript
<Pagination page={6} pages={24} hrefFor={(page) => \`/news?page=\${page}\`} />`,
  },

  /* Banners */
  announcement: { notes: ["Pointing at it or tabbing into it stops the messages turning.", "Give it a storageKey and closing it is remembered. Change the key when the message changes.", "With reduced motion the first message stays put, so put the important one first."] },
  consent: {
    usage: `<Consent
  policyHref="/privacy"
  purposes={[
    { id: "stats", label: "Counting visits", about: "Which pages are read, with no names attached." },
  ]}
  onChoice={(choice) => {
    if (choice.stats) startAnalytics();
  }}
/>`,
    notes: ["Load optional scripts from onChoice and nowhere else, or the choice means nothing.", "It asks and remembers. It does not find or block cookies for you, and it is not legal advice."],
  },

  /* Heroes */
  "hero-split": { notes: ["Set note to something practical, such as opening hours. It does more than a second slogan."] },
  "hero-reel": { notes: ["Pointing at it or tabbing into it stops the pictures moving on.", "With reduced motion the pictures change only when asked."] },
  "hero-aperture": { notes: ["It follows the nearest thing that scrolls, which is usually the page.", "A side with more than 14 letters is set a little smaller, so it still fits above or below the picture.", "With reduced motion the title comes first and the whole picture sits below it."] },

  /* Features */
  bento: { notes: ["Give a tile art instead of an image to run something live inside it, including any other component here.", "Spans add up to six on a wide screen. On a phone every tile takes the full width."] },
  "feature-scroll": { notes: ["Use three to five steps. Each one takes about a screen of scrolling.", "On a narrow page the picture sits above the words."] },
  timeline: {},

  /* Carousels and galleries */
  carousel: { notes: ["It is an ordinary scrolling row, so swiping, trackpads and arrow keys behave as they do everywhere else.", "Pass children instead of items to put any component in the slides."] },
  coverflow: { notes: ["Arrow keys work when it has focus, and clicking a cover brings it to the middle.", "With reduced motion the covers stay flat."] },
  "card-stack": { notes: ["Buttons underneath do the same as a flick, for keyboards and anyone who would rather not swipe."] },
  lightbox: { notes: ["Arrow keys browse and Escape closes. Focus goes back to the photo you came from.", "Give each photo a thumb to keep the grid light."] },
  "image-accordion": { notes: ["Point, tap or tab to open a panel. On a narrow page the panels stack."] },

  /* Testimonials and about */
  "quote-spotlight": { notes: ["It never moves on by itself, so nobody loses their place."] },
  "quote-wall": { notes: ["Pointing at it, touching it or tabbing into it stops the drift. With reduced motion it does not drift at all.", "Only publish words people really said, with their permission."] },
  "logo-wall": { notes: ["Leave src out and the name is set in type.", "With reduced motion the names hold still."] },
  "stat-band": { notes: ["Say where the numbers come from in source."] },
  "team-grid": { notes: ["Initials stand in until there is a photograph."] },

  /* Pricing, contact and booking */
  "price-list": { notes: ["Filters dim what does not match and leave everything where it was.", "Prices are text, so you can write From £40 or Market price."] },
  booking: {
    usage: `<Booking
  headline="Book a harbour tour"
  times={["09:00", "10:30", "12:00", "14:00"]}
  closed={[1]}
  isFree={(date, time) => !taken.has(\`\${date} \${time}\`)}
  onBook={async ({ date, time }) => {
    await fetch("/api/bookings", { method: "POST", body: JSON.stringify({ date, time }) });
  }}
/>`,
    notes: ["Without onBook, it posts JSON to action. With neither, it says plainly that nothing was reserved.", "It chooses a time. Taking payment and storing the booking are up to your server, which should check the time is still free.", "Throw from onBook to show that it did not work."],
  },
  "contact-form": {
    usage: `<ContactForm
  headline="Ask the harbour office"
  topics={["A booking", "Lost property"]}
  details={[{ label: "Phone", value: "01632 960 104", href: "tel:+441632960104" }]}
  onSend={async (message) => {
    const reply = await fetch("/api/contact", { method: "POST", body: JSON.stringify(message) });
    if (!reply.ok) throw new Error();
  }}
/>`,
    notes: ["Without onSend, it posts JSON to action. With neither, it says plainly that nothing was sent.", "If sending fails, everything typed stays where it is."],
  },
  "opening-hours": {
    usage: `<OpeningHours
  timeZone="Europe/London"
  week={[
    [["09:00", "17:00"]],                       // Monday
    [["09:00", "12:30"], ["13:30", "17:00"]],   // Tuesday, closed for lunch
    [["09:00", "17:00"]],
    [["09:00", "17:00"]],
    [["09:00", "20:00"]],
    [["10:00", "16:00"]],
    [],                                         // Sunday, closed
  ]}
/>`,
    notes: ["Open or closed is worked out in the visitor's browser from your time zone, and keeps itself up to date.", "It does not know about bank holidays. Say those in note."],
  },
  newsletter: { notes: ["Without onSubscribe, it posts JSON to action. With neither, it says plainly that nothing was saved."] },
  "faq-search": { notes: ["It searches questions and answers, opens what matches and marks the words.", "Without JavaScript every question still opens."] },
  "cta-beam": { notes: ["Point at it, or drag a finger across, to aim the lamp.", "With reduced motion the beam holds still."] },
  "cta-photo": { notes: ["Pick a picture that is quiet in the bottom left, where the words go.", "With reduced motion the picture stays put."] },
  "footer-giant": { notes: ["The name is measured and fitted, so it fills the width whatever the font."] },

  /* Buttons and cards */
  "slide-confirm": {
    usage: `<SlideConfirm doneLabel="Paid" onConfirm={() => pay(basket)}>
  Slide to pay £48
</SlideConfirm>`,
    notes: ["Return a promise from onConfirm and the handle waits. Throw and it slides back.", "Enter or Space confirms at once, because a keyboard cannot slide."],
  },
  "ink-button": { usage: `<InkButton href="/islands">See the islands</InkButton>
<InkButton onClick={book}>Book a crossing</InkButton>` },
  "copy-button": { usage: `<CopyButton text="ORRA-7Q4K" label="Copy booking code" />
<CopyButton text={code} label="Copy code" iconOnly />`, notes: ["Browsers only allow copying on https and localhost."] },
  "tilt-card": {
    usage: `<TiltCard tilt={9}>
  <img src="/lighthouse.webp" alt="The Old Light at night" />
  <h3>The Old Light</h3>
</TiltCard>`,
    notes: ["A finger tilts it too, and the page still scrolls.", "With reduced motion it stays flat."],
  },
  "flip-card": {
    usage: `<FlipCard
  label="the way to High Cabins"
  front={<img src="/cabin.webp" alt="High Cabins in snow" />}
  back={<p>Boat to North Holm, then two hours on foot.</p>}
/>`,
    notes: ["It turns on a press, not on hover, so touch screens and keyboards get both sides.", "The hidden side is taken out of the tab order."],
  },
  "tear-ticket": {
    usage: `<TearTicket
  title="Great Orra to The Calf"
  details={[{ label: "Date", value: "14 June" }, { label: "Leaves", value: "09:40" }]}
  stub={{ title: "Admit one", code: "7Q4K" }}
  onTear={markAsUsed}
/>`,
    notes: ["Drag the stub to the right. The stub is also a button, so Enter tears it."],
  },

  /* Forms */
  checkbox: { usage: `<Checkbox name="bike" label="Bring my bike" description="Free, on the car deck." />`, notes: ["Takes everything a normal checkbox takes."] },
  "radio-cards": {
    usage: `<RadioCards
  legend="Ticket"
  name="ticket"
  defaultValue="day"
  options={[
    { value: "single", label: "Single", text: "One crossing, any boat today.", price: "£14" },
    { value: "day", label: "Day ticket", text: "Hop on and off until midnight.", price: "£22" },
  ]}
/>`,
    notes: ["They are native radio buttons, so arrow keys and forms work as usual."],
  },
  "otp-input": { usage: `<OtpInput id="code" label="Code from our text" onComplete={check} error={wrong ? "That code did not match." : undefined} />`, notes: ["There is one real input behind the boxes, so pasting works and phones offer the code from the message.", "Digits only."] },
  "range-slider": {
    usage: `<RangeSlider
  label="Price a night"
  min={40}
  max={200}
  step={5}
  format={(value) => \`£\${value}\`}
  counts={cabinsPerPrice}
  onValueChange={([low, high]) => filter(low, high)}
/>`,
    notes: ["Tap the track to bring the nearer handle over.", "Arrow keys move whichever handle has focus."],
  },
  stepper: { usage: `<Stepper label="Adults" defaultValue={2} min={1} max={12} onValueChange={setAdults} />`, notes: ["Hold a button to run through quickly."] },
  rating: { usage: `<Rating label="How was the crossing?" onValueChange={setScore} />
<Rating label="Average score" value={4.6} readOnly />`, notes: ["The stars are radio buttons underneath, so arrow keys work and each has a word as well as a number."] },
  "file-drop": { usage: `<FileDrop
  label="Drop photos of the lost item"
  hint="Pictures up to 10 MB."
  accept="image/*"
  onFilesChange={setFiles}
/>`, notes: ["It collects files. Sending them is up to you.", "Check type and size again on your server, because anything in a browser can be bypassed."] },

  /* Toasts and overlays */
  "toast-stack": {
    usage: `// Once, around your app
<ToastStackProvider>{children}</ToastStackProvider>

// Anywhere inside it
const push = useToastStack();
push({ title: "The 11:05 is cancelled", tone: "error", action: { label: "Move to 14:20", onClick: move } });`,
    notes: ["Hover or tap the pile to fan it out, which also stops the clock.", "Swipe one sideways to throw it away."],
  },
  "toast-island": {
    usage: `// Once, around your app
<ToastIslandProvider>{children}</ToastIslandProvider>

// Anywhere inside it
const island = useToastIsland();
await island.track(save(), { busy: "Saving", done: "Saved", failed: "Could not save" });
island.show({ text: "Trip removed", action: { label: "Undo", onClick: restore } });`,
    notes: ["It shows one thing at a time. For several at once, use the toast stack.", "track passes your promise's result and errors straight through."],
  },
  sheet: {
    usage: `<Sheet open={open} onClose={() => setOpen(false)} title="The 09:40 to Great Orra" footer={<Button onClick={add}>Add to my trip</Button>}>
  <p>Boards from pier 2 at 09:25.</p>
</Sheet>`,
    notes: ["On a phone, pull it down by the top to close it.", "Focus stays inside and returns to where it was. The page behind does not scroll."],
  },
  menu: {
    usage: `<Menu
  trigger="Booking 7Q4K"
  items={[
    { label: "Change date", hint: "D", onSelect: changeDate },
    { label: "Download ticket", href: "/ticket.pdf" },
    { label: "Cancel booking", tone: "danger", divided: true, onSelect: cancel },
  ]}
/>`,
    notes: ["Arrow keys, Home, End and first letters all move through it.", "It opens upwards when there is no room below.", "hint is only text. It does not set up the shortcut."],
  },

  /* Loading */
  progress: { usage: `<Progress label="Uploading photos" value={72} />
<Progress label="Tank filling" value={level} shape="ring" />
<Progress label="Looking for a signal" />`, notes: ["Leave value out when you cannot tell how long is left."] },
  skeleton: { usage: `{article ? <Article {...article} /> : <Skeleton picture="16 / 9" avatar lines={3} label="Loading the article" />}`, notes: ["Match the shape of what is coming, so nothing jumps when it arrives.", "With reduced motion the glint stops."] },
  "tide-loader": { usage: `<TideLoader label="Waiting for the tide" />` },

  /* Text */
  "text-reveal": { usage: `<TextReveal as="h2">Out past the last lamp, the sea keeps its own time.</TextReveal>
<TextReveal as="h1" by="letter">Orra</TextReveal>`, notes: ["Screen readers get the sentence once, in one piece.", "With reduced motion, or without JavaScript, the words are simply there."] },
  "weight-wave": { usage: `<h1><WeightWave weights={[100, 700]}>Low tide</WeightWave></h1>`, notes: ["It needs a variable font loaded with its full range of weights. With a fixed font the letters jump between weights or do nothing.", "Best at large sizes and on a few words."] },
  marker: { usage: `<p>
  The soup is <Marker>properly hot</Marker> and the view
  costs <Marker kind="circle" colour="seagreen">nothing</Marker>.
</p>`, notes: ["Keep each one to a few words, because a stroke cannot follow a line break."] },
  "scroll-highlight": { usage: `<ScrollHighlight as="blockquote">
  We started with one rowing boat and a promise to the post office.
</ScrollHighlight>`, notes: ["Works on plain text only.", "With reduced motion the whole paragraph is lit from the start."] },
  typewriter: { usage: `<h1>Take me <Typewriter lines={["somewhere quiet.", "somewhere with seals.", "somewhere by the sea."]} /></h1>`, notes: ["It keeps the space of the longest line, so nothing below it moves.", "Screen readers and reduced motion get the last line."] },
  scramble: { usage: `<Scramble>{destination}</Scramble>
<Scramble hover>GREAT ORRA</Scramble>`, notes: ["Change the text and it shuffles across.", "With reduced motion the new text appears at once."] },

  /* Backgrounds and photos */
  caustics: { usage: `<section style={{ position: "relative" }}>
  <Caustics water={[11, 58, 74]} />
  <h1 style={{ position: "relative" }}>Your heading</h1>
</section>`, notes: ["It fills the nearest positioned parent.", "It stops drawing when off screen, and holds still with reduced motion.", "Uses one WebGL context. Without WebGL you get the plain water colour."] },
  "dot-field": { usage: `<section style={{ position: "relative", color: "steelblue" }}>
  <DotField gap={17} />
  <h1 style={{ position: "relative" }}>Your heading</h1>
</section>`, notes: ["Dots take the text colour.", "It stops drawing when off screen, and holds still with reduced motion."] },
  "rain-glass": { usage: `<RainGlass className="photo" src="/harbour.webp" alt="Painted houses along the quay" />

/* It fills its box, so give it a size. */
.photo { aspect-ratio: 4 / 3; }`, notes: ["Wipe the mist with the pointer or a finger. It slowly comes back.", "Without WebGL the plain photo shows. With reduced motion the rain holds still but the glass still wipes.", "The image must come from your own site, or one that sends CORS headers."] },
  "nav-bar": { notes: ["With over it starts see-through and fills in once the page moves, so put a photograph straight after it.", "Give it a phone number and a phone gets a call button, and a wide screen gets the number itself.", "It never hides while something inside it has focus."] },
  "route-steps": { notes: ["On a phone the route runs down the side. With room it runs across.", "With reduced motion the whole line is already drawn."] },
  estimate: { notes: ["Every question and price is plain data, so it works for a bathroom, a wedding or a moving van.", "Use spread when the real price depends on seeing the job. 0.15 shows 15% either side.", "If the link is a mailto address, the whole sum is written into the message.", "Say what the figure leaves out in note. A rough price should not surprise anyone later."] },
  enquiry: { usage: `<Enquiry
  headline="Plan a trip"
  questions={[
    { name: "trip", question: "What are you planning?", choices: ["A day out", "A wedding", "Something else"] },
    { name: "details", question: "Tell us a little more", kind: "long", optional: true },
    { name: "email", question: "Where should we reply?", kind: "email" },
  ]}
  onSend={async (answers) => {
    await fetch("/api/enquiries", { method: "POST", body: JSON.stringify(answers) });
  }}
/>`, notes: ["Tapping a choice moves on by itself. Going back keeps every answer.", "Changing one answer at the end comes straight back to the end.", "Without onSend or action it says that nothing was sent. It never pretends."] },
  "event-list": { notes: ["Write times as they are on the wall where it happens, such as 2027-06-14T19:30. The calendar entry is worked out for visitors abroad.", "A date without a time is an all-day event.", "Without an end, an event counts as over two hours after it starts."] },
  countdown: { notes: ["Give it a real date. A clock that starts again for every visitor is a lie, and people notice.", "The count is for the eye only. Screen readers get the date in words.", "With reduced motion the digits change without moving."] },
  journal: { notes: ["On a touch screen the pictures sit beside each title.", "Give two or more posts a topic and a filter appears."] },
  article: { notes: ["Write links as [words](/address) and bold as **words**. Nothing else is turned into HTML, so text from a CMS is safe to pass in.", "Contents appear on a wide screen once there are three headings.", "Change contentsFrom to ask for more, or pass 0 to leave them out."] },
  contents: { usage: `<Contents items={[
  { id: "packing", label: "What to pack" },
  { id: "boots", label: "Boots", sub: true },
  { id: "route", label: "The route" },
]} />

// Each id belongs to a heading on the page.
<h2 id="packing">What to pack</h2>`, notes: ["Keep it beside the text with position: sticky.", "Article uses it, so an article needs nothing extra."] },
  "product-grid": { notes: ["The name is the link. Pressing anywhere else on the card follows it too.", "Only show was when it really did cost that."] },
  product: { usage: `const basket = useBasket();

<Product
  name="The evening boat"
  price={32}
  images={photos}
  options={[{ label: "Size", choices: [{ label: "A4" }, { label: "A2", extra: 22 }] }]}
  onAdd={({ name, choices, price, image }) =>
    basket.add({ name, price, image, detail: Object.values(choices).join(", ") })}
/>

// No basket? Link to a payment page instead.
<Product {...print} buy={{ label: "Buy this print", href: "https://buy.stripe.com/..." }} />`, notes: ["A choice can add to the price, show a colour, bring a picture forward or be sold out.", "Give it onAdd for a basket, or buy for a link to pay on. With neither there is no button."] },
  basket: { usage: `// Once, around your shop
<BasketProvider
  freeFrom={60}
  note="Delivery is £4, or free over £60."
  onCheckout={async (lines) => {
    const reply = await fetch("/api/checkout", { method: "POST", body: JSON.stringify(lines) });
    if (!reply.ok) throw new Error("checkout");
    window.location.href = (await reply.json()).url;
  }}
>
  {children}
</BasketProvider>

// In the header
<BasketButton />

// Anywhere inside it
const { add } = useBasket();
add({ name: "The evening boat", detail: "A3, oak", price: 74, image: "/evening.webp" });`, notes: ["It takes no payments. onCheckout hands the basket to your own checkout.", "Look the prices up again on your server. Anyone can change what their browser sends.", "The basket is kept in the browser and stays in step between tabs."] },
  "toast-undo": { usage: `<UndoProvider>
  <App />
</UndoProvider>

// Anywhere inside it
const undoable = useUndo();

hide(invoice);
undoable({
  message: "Invoice 104 deleted",
  onUndo: () => show(invoice),
  onCommit: () => deleteForGood(invoice.id),
});`, notes: ["Hide the thing at once and do the real deleting in onCommit.", "Ctrl or Command and Z works too, unless they are typing in a field.", "Several in a row are added up, and one undo puts all of them back.", "Pointing at it stops the clock. Leaving the page counts as time up."] },
  "toast-receipt": { usage: `<ReceiptProvider>
  <App />
</ReceiptProvider>

// Anywhere inside it
const print = useReceipt();

print({
  title: "Orra Ferries",
  lines: [{ label: "2 adults", value: "£28" }, { label: "Bike", value: "Free" }],
  total: { label: "Paid", value: "£28" },
  note: "We have emailed you a copy.",
});`, notes: ["Push it upwards to put it away.", "It is a toast, not a record. Email the real receipt too.", "With reduced motion it arrives already printed."] },
  "task-tray": { usage: `<TaskTrayProvider>
  <App />
</TaskTrayProvider>

// Anywhere inside it
const run = useTask();

run("harbour.jpg", async ({ report, signal }) => {
  await upload(file, { onProgress: report, signal });
});`, notes: ["Give it the work itself. That is how it can try the same thing again.", "Throw an error with a message people can act on, because it is shown as it is.", "It tucks itself away when everything has worked, and stays when something has not."] },
  "notification-bell": { usage: `<NotificationBell
  items={[
    { id: "1", title: "Boarding at pier 2", text: "Great Orra, 09:40", at: "2027-01-02T09:25:00Z", href: "/trips/7Q4K" },
  ]}
  onRead={(ids) => markAsRead(ids)}
/>`, notes: ["Put new ones at the front of items. Only something it has not met before rings the bell.", "It remembers what has been read until the page is closed. Use onRead to keep it for longer.", "The panel moves sideways by itself to stay on a narrow screen."] },
  "offline-notice": { usage: `// Once, near the top of your app
<OfflineNotice waiting={drafts.length} />`, notes: ["It listens to the browser. Pass online when your own server is the one not answering.", "Only promise to send things later if your app really does keep them."] },
  wheel: { notes: ["Underneath it is an ordinary scrolling row, so a thumb gets the phone’s own momentum.", "Raise bend for a smaller, rounder wheel.", "A card with a link comes to the top first, and opens on the second press."] },
  "film-strip": { notes: ["Give each photo a small thumb when there are many, so the strip loads quickly.", "Large pictures are only fetched as the strip gets close to them."] },
  drift: { notes: ["Pictures are shown wider than their frame, so choose ones with room at the sides.", "Use three to six. Each one is nearly a whole screen."] },
  blinds: { notes: ["It waits to be asked. Set every to have it turn by itself, and it gains a pause button.", "Use more slats for a wide banner and fewer for a card.", "With reduced motion the pictures fade instead."] },
  "carousel-ring": { notes: ["A short list goes round more than once, so the ring is always full.", "Set drift to 0 and it only moves when it is pushed."] },
  icon: { usage: `<Icon name="calendar" />

// On its own it needs a label
<Icon name="heart" label="Saved" size={28} />

// Or bring your own, drawn on a 24 by 24 grid
<Icon name="M4 12h16" />`, notes: ["It takes its size and colour from the text around it unless you say otherwise.", "ICONS lists every name, for a picker."] },
  "tab-bar": { usage: `<TabBar
  current="/trips"
  items={[
    { label: "Home", href: "/", icon: "home" },
    { label: "Trips", href: "/trips", icon: "boat", badge: 2 },
    { label: "Map", href: "/map", icon: "map" },
    { label: "You", href: "/account", icon: "user" },
  ]}
/>`, notes: ["Three to five places. A sixth belongs on one of the pages.", "It covers the bottom of the screen, so give the page 5rem of padding down there on phones.", "Hidden from tablets upwards unless you set always."] },
  "side-nav": { usage: `<div style={{ display: "flex", height: "100dvh" }}>
  <SideNav
    brand="Harbour office"
    current="/berths"
    groups={[
      { items: [{ label: "Today", href: "/", icon: "home" }, { label: "Berths", href: "/berths", icon: "boat", badge: 4 }] },
      { title: "Money", items: [{ label: "Invoices", href: "/invoices", icon: "file" }] },
    ]}
  />
  <main>…</main>
</div>`, notes: ["It remembers being folded. Give each app its own storageKey.", "Folded, a name appears beside its icon when they point at it or reach it by keyboard."] },
  "hero-letters": { notes: ["Every line is stretched to the full width, so a short word comes out taller than a long one.", "Heavy fonts show more of the picture. It asks for the boldest weight the heading font has.", "Choose a picture with plenty of colour all over. A pale sky makes letters disappear on a light page."] },
  "hero-mosaic": { notes: ["Nine pictures fill it without repeats showing. Six is the least that looks good.", "It has a pause button, because anything that moves for more than five seconds needs one."] },
  "hero-form": { usage: `<HeroForm
  headline="A plumber by teatime"
  image={{ src: "/van.webp", alt: "Our van outside a terraced house" }}
  fields={[
    { name: "job", label: "What is wrong?", kind: "select", options: ["A leak", "No hot water", "Something else"] },
    { name: "postcode", label: "Postcode", placeholder: "BT7 1AA", autoComplete: "postal-code" },
  ]}
  submitLabel="See times"
  action="/book"
/>`, notes: ["With action the answers go into the address of the next page, so it works before any JavaScript has loaded.", "Ask for the least you can. One field is often enough."] },
  "cta-bar": { usage: `<CtaBar
  note="Open until 18:00"
  quick={[
    { label: "Call", href: "tel:+441632960104", icon: "phone" },
    { label: "Message", href: "https://wa.me/441632960104", icon: "message" },
  ]}
  primary={{ label: "Book a visit", href: "/book" }}
/>`, notes: ["It waits until they have scrolled a little. Change after to have it sooner or later.", "Use it or Tab bar, not both. They live in the same place."] },
  "footer-reveal": { notes: ["If it is taller than the screen it moves only a little, so nothing is ever hidden.", "Leave the picture out for a plain dark footer."] },
  "review-summary": { notes: ["The average is worked out from the counts, so the two can never disagree.", "Only show real reviews, and link to where they can be read in full."] },
  areas: { notes: ["The check compares the first half of the postcode with your list. Nothing is sent anywhere.", "Give a place a link only if it has a page with something to say."] },
  "plan-table": { notes: ["true is a tick, false is a dash, and anything in words is shown as it is.", "With a fixed header on the page, set --nv-plans-top to its height so the names stop underneath it."] },
  "not-found": { notes: ["In Next.js, return it from app/not-found.tsx.", "Three to six links. Put the likeliest first."] },
  "sign-in": { usage: `<SignIn
  headline="Welcome back"
  onSignIn={async ({ email, password }) => {
    const reply = await fetch("/api/session", { method: "POST", body: JSON.stringify({ email, password }) });
    if (!reply.ok) throw new Error("That email and password do not match.");
    location.assign("/account");
  }}
/>`, notes: ["It only collects the details. Checking them is a job for your server.", "Say that the pair did not match, never which half was wrong.", "Password managers recognise both fields."] },
  chart: { usage: `const scale = chartScale(0, 40);

<Chart title="Wind at the pier" text="Knots" table={{ head: ["", "Gusts"], rows: [["06:00", "18"], ["12:00", "34"]] }}>
  <ChartPlot name="Wind at the pier" labels={["06:00", "12:00"]} scale={scale} side={String} read={(at) => [{ name: "knots", value: String([18, 34][at]), colour: chartColour(0) }]}>
    {(at) => [18, 34].map((value, index) => <i key={index} className="gust" style={{ top: \`\${scale.place(value)}%\`, left: \`\${index * 100}%\` }} />)}
  </ChartPlot>
</Chart>`, notes: ["Line chart and Bar chart are made from this. Reach for it when neither is the right shape.", "chartColour gives five colours in an order that stays clear for people who do not see every colour. They come from --novara-chart-1 to 5 in the theme.", "Set --nv-plot-height to make the plot taller or shorter."] },
  "line-chart": { usage: `<LineChart
  title="Passengers"
  text="Both boats, by month"
  labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun"]}
  series={[
    { name: "This year", values: [820, 910, 1340, 2210, 3050, 4120] },
    { name: "Last year", values: [760, 880, 1190, 1870, 2640, 3480] },
  ]}
/>`, notes: ["Two or three lines. With more, people stop being able to follow any of them, so draw several small charts instead.", "The side starts at zero unless you say otherwise.", "The curve never swings past a point, so it cannot show a high or a low that did not happen."] },
  "bar-chart": { usage: `<BarChart
  title="Tickets sold"
  labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
  series={[{ name: "Tickets", values: [120, 98, 134, 160, 310, 480, 420] }]}
  highlight="Sat"
/>

// Long names read better lying down
<BarChart layout="rows" title="Where people get off" labels={["Great Orra", "North Holm"]} series={[{ name: "People", values: [5210, 2380] }]} />`, notes: ["Bars always start at zero, because their length is what people compare.", "Sort rows by size unless the order means something, such as days of the week.", "Use stacked when the total is the point. It is hard to compare anything but the bottom piece."] },
  sparkline: { usage: `<Sparkline values={[40, 44, 41, 52, 58, 62]} label="Up from 40 to 62 since January" />`, notes: ["It has no side and no numbers, so use it beside a figure, never instead of one.", "Each line fits itself to its own figures. Two of them side by side cannot be compared for height."] },
  "stat-card": { usage: `<StatCard label="Crossings on time" value={0.964} was={0.941} versus="last month" format={{ style: "percent", maximumFractionDigits: 1 }} trend={[0.91, 0.93, 0.92, 0.94, 0.941, 0.964]} />

// Down is good news here
<StatCard label="Average wait" value={11} was={14} lowerIsBetter format={{ style: "unit", unit: "minute" }} />`, notes: ["The change is worked out from was, so it can never disagree with the number.", "Good and bad are shown by an arrow and a sign as well as a colour."] },
  "share-bar": { usage: `<ShareBar
  title="Where the money goes"
  format={{ style: "currency", currency: "GBP", maximumFractionDigits: 0 }}
  parts={[
    { label: "Fuel", value: 41200 },
    { label: "Crew", value: 36800 },
    { label: "Repairs", value: 17500 },
    { label: "Soup", value: 4300 },
  ]}
/>`, notes: ["Put the biggest first. Past five pieces the rest are added together.", "A piece too thin for its number leaves it out. Every number is in the list underneath."] },
  "calendar-heat": { usage: `<CalendarHeat
  title="Bookings this year"
  unit={["booking", "bookings"]}
  days={[
    { date: "2027-06-12", value: 14 },
    { date: "2027-06-13", value: 31 },
  ]}
/>`, notes: ["On a phone it scrolls sideways and starts at the newest week.", "The arrow keys move a day or a week at a time, and each one is read out."] },
  goal: { notes: ["Going past the target is fine. The water simply rises over the line.", "Keep the marks at least a tenth of the way apart, or their words will touch.", "It is drawn from the numbers you give it, so update them when they change."] },
  "activity-feed": { usage: `<ActivityFeed
  entries={[
    { id: "1", who: "Bea Lindqvist", did: "moved", what: { label: "the Maud", href: "/boats/maud" }, at: "2027-06-14T09:30:00Z", icon: "boat" },
    { id: "2", who: "Tom Okafor", did: "left a note on", what: { label: "Berth 4" }, at: "2027-06-14T08:10:00Z", note: "The ring is loose again." },
  ]}
/>`, notes: ["Add an entry to the list and it slides in at the top.", "Times are shown in the visitor's own time zone once the page has loaded."] },
  board: { usage: `const [jobs, setJobs] = useState(firstJobs);

<Board
  label="Boatyard jobs"
  columns={[{ id: "todo", title: "To do" }, { id: "doing", title: "On the slip", limit: 2 }, { id: "done", title: "Back in the water" }]}
  cards={jobs}
  onChange={(next) => {
    setJobs(next);
    save(next);
  }}
/>`, notes: ["On a phone, rest a finger on a card to pick it up, or drag it by the handle straight away.", "A tap on the handle, or Enter on it, gives arrow buttons. Nobody has to drag to use it.", "limit only says so when a column is too full. It does not stop anyone."] },
  calendar: { usage: `<Calendar
  label="Day of the crossing"
  min="today"
  isFree={(date) => !full.includes(date)}
  note={(date) => prices[date]}
  onValueChange={(date) => setDay(date)}
/>`, notes: ["Days go in and out as YYYY-MM-DD, so a time zone can never move one by accident.", "Press the month or the year to change it. On a phone that opens the usual wheel.", "shiftDay, shiftMonth and dayWords come with it, for working with those days yourself."] },
  "date-picker": { usage: `<DatePicker id="sailing" label="When are you sailing?" name="sailing" min="today" quick={[{ label: "Tomorrow", in: 1 }, { label: "In a week", in: 7 }]} />

// A birthday: type it, or choose the year first
<DatePicker id="born" label="Date of birth" max="today" />`, notes: ["On a phone it opens the calendar and leaves the keyboard away, so nothing is covered.", "The day and month are read in the order the locale writes them, so 6/7 is right in London and in New York.", "The form gets YYYY-MM-DD however it was typed."] },
  "date-range": { usage: `<DateRange
  legend="Your stay"
  names={["arrive", "leave"]}
  shortest={2}
  isFree={(night) => !taken.includes(night)}
  note={(night) => \`£\${rate(night)}\`}
  summary={(from, to, nights) => \`£\${total(from, to)} for the cabin\`}
/>

// Hiring something by the day
<DateRange legend="Boat hire" labels={["First day", "Last day"]} unit={["day", "days"]} inclusive />`, notes: ["A day when somebody else arrives can still be the day you leave.", "Two months side by side on a wide screen, one on a phone.", "Check the dates again on your server. Somebody else may have been quicker."] },
  combobox: { usage: `<Combobox
  id="port"
  label="Where from?"
  name="port"
  options={[
    { value: "orr", label: "Great Orra", text: "North pier", group: "Islands" },
    { value: "dun", label: "Dunmore", group: "Mainland", keywords: "car park station" },
  ]}
/>`, notes: ["Accents do not matter: typing cafe finds Café.", "It gets shorter to stay clear of a phone keyboard and never covers what is being typed.", "With onCreate it offers to add whatever was typed."] },
  "tags-input": { usage: `<TagsInput
  id="guests"
  label="Who should we send tickets to?"
  name="guests"
  check={(tag) => (/^\\S+@\\S+\\.\\S+$/.test(tag) ? undefined : \`\${tag} is not an email address.\`)}
/>`, notes: ["Enter or a comma adds one. Anything that cannot be added stays in the box to be put right.", "Backspace picks out the last one first and removes it second, so nothing goes by accident."] },
  segmented: { usage: `<Segmented legend="Ticket" name="ticket" options={[{ value: "single", label: "Single" }, { value: "return", label: "Return" }, { value: "day", label: "Day" }]} />`, notes: ["It changes something straight away. To switch between panels of content use Tabs.", "They are native radio buttons, so arrow keys and forms work as usual."] },
  "password-field": { usage: `<PasswordField id="password" name="password" label="Choose a password" avoid={[name, email]} />

// Signing in with one they already have
<PasswordField id="password" name="password" label="Password" strength={false} />`, notes: ["It asks for length, not for a capital, a number and a symbol. That is what security advice now says too.", "The score is a guide for the person typing. Check the password again on your server, against a list of leaked ones if you can.", "Nothing typed here is sent or kept anywhere by the component."] },
  slider: { usage: `<Slider label="Cabin heating" min={5} max={25} defaultValue={18} format={(value) => \`\${value}°\`} marks={[{ at: 5, label: "Frost" }, { at: 18, label: "Cosy" }]} onValueCommit={save} />`, notes: ["A finger pushes it along from where it was, so it never leaps. A tap goes straight there.", "Scrolling the page over it does not change it.", "Save from onValueCommit, which runs once, when it is let go."] },
  swatches: { usage: `<Swatches
  legend="Colour"
  name="colour"
  options={[
    { value: "harbour", label: "Harbour blue", colour: "#2f5d7c" },
    { value: "stripe", label: "Deckchair", colour: ["#f1ead9", "#b4442f"] },
    { value: "moss", label: "Moss", colour: "#5c6b3c", soldOut: true },
  ]}
/>`, notes: ["Use image for a photograph of the cloth or the wood.", "Names matter: some people cannot tell the circles apart."] },
  signature: { usage: `<Signature
  label="Sign for the keys"
  name="signature"
  hint="Bea Lindqvist"
  onValueChange={(signature) => setSigned(signature !== null)}
/>`, notes: ["A drawn one comes out as SVG, sharp at any size. A typed one comes out as the name.", "Whether a signature like this is binding depends on the country and the document. Ask someone who knows."] },
  "inline-edit": { usage: `<h2>
  <InlineEdit label="Name of the boat" value={name} onSave={async (next) => {
    await rename(next); // throw an Error and its message is shown
    setName(next);
  }} />
</h2>`, notes: ["It takes its size and weight from whatever it sits in.", "Enter saves and Escape puts it back. If saving fails the words are kept."] },
  popover: { usage: `<Popover trigger="2 passengers">
  {(close) => (
    <>
      <Stepper label="Adults" />
      <Button onClick={close}>Done</Button>
    </>
  )}
</Popover>`, notes: ["It opens upwards when there is no room below, and nothing can cut it off.", "PopPanel is the floating part by itself. Date picker and Combobox are built on it.", "For a list of actions use Menu, and for anything that must be answered use Dialog."] },
  "hover-card": { usage: `<p>
  The last stop is <HoverCard href="/the-calf" title="The Calf" text="Nobody lives here but the seals." image={{ src: "/calf.jpg", alt: "" }} note="Twenty minutes away">The Calf</HoverCard>, where the ramp is steep.
</p>`, notes: ["On a touch screen it is only a link, and one tap goes there. Never put anything in the card that people need.", "The keyboard opens it straight away. Escape puts it away without moving.", "Use Popover when there is something to press inside."] },
  tour: { usage: `<Tour
  open={isNew}
  onClose={(finished) => remember(finished)}
  steps={[
    { title: "Welcome aboard", text: "Three things and you will know your way round." },
    { target: "#next-sailing", title: "Your next boat", text: "It changes by itself if the weather does." },
    { target: "#ticket", title: "Your ticket", text: "Works with no signal." },
  ]}
/>`, notes: ["Show it once, and remember that you did. onClose tells you whether they finished or left.", "Anything not on the page is skipped, so one tour can cover screens that differ a little.", "Left and right arrows move through it and Escape leaves."] },
  picture: { usage: `<Picture src="/harbour.jpg" alt="Painted houses along the quay" ratio="3 / 2" tiny="data:image/webp;base64,..." />

// No tiny copy? Start from a colour in it
<Picture src="/harbour.jpg" alt="Painted houses along the quay" colour="#7fb0bd" />`, notes: ["Always give it a ratio close to the picture's own, so the words below do not jump.", "It waits to load until it is nearly in view. For the first picture on a page, pass loading=\"eager\".", "If it fails, the description is shown with a button to try again."] },
  "feature-accordion": { usage: `<FeatureAccordion headline="What a ticket gets you" items={features} />`, notes: ["It moves on by itself until somebody touches it, and then it stays where they put it.", "It waits while it is off screen, and never moves by itself for people who ask for less motion.", "On a phone the picture opens inside the point it belongs to."] },
  "front-page": { usage: `<FrontPage masthead={{ title: "The Orra Tide", line: "News from three islands" }} posts={posts} more={{ label: "Every story", href: "/journal" }} />`, notes: ["Put the posts in order of importance, not date. The first is the biggest.", "It needs four or more to look like a paper. With two or three, use Journal.", "Only the first three show their pictures."] },
  "faq-chat": { usage: `<FaqChat
  headline="Ask the harbour office"
  greeting="Morning. What would you like to know?"
  from={{ name: "Bea" }}
  items={[{ question: "Can I bring my dog?", answer: "Yes, and they travel free." }]}
  fallback={{ text: "Something else?", label: "Ring us on 01632 960 144", href: "tel:+441632960144" }}
/>`, notes: ["There is no computer making things up here. Every answer is one you wrote.", "Write the questions the way people ask them, and keep each answer to two or three sentences.", "Screen readers hear each answer as it arrives."] },
  schedule: { usage: `<Schedule
  headline="Three days on the quay"
  timeZone="Europe/London"
  saveAs="harbour-festival-2027"
  sessions={[
    { title: "Rope making", start: "2027-06-18T10:00", end: "2027-06-18T11:00", place: "Net loft", who: "Aled Price" },
  ]}
/>`, notes: ["Times are written as they are at the place itself, with no time zone in them. timeZone is only used to mark what is on now.", "What people pick stays on their own device. Change saveAs for each event, so last year's choices do not come back.", "Leave saveAs out to hide the picking altogether."] },
  "shop-look": { usage: `<ShopLook
  headline="The kitchen, as it stands"
  image={{ src: "/kitchen.jpg", alt: "A small kitchen with a green dresser" }}
  products={[{ name: "Green dresser", price: 640, href: "/dresser", at: [0.3, 0.5] }]}
  total
/>`, notes: ["at is measured from the top left: [0.5, 0.5] is the very middle.", "Keep it to six things, and keep pins a thumb's width apart.", "The list says the same as the pins, so nothing is hidden from anyone who cannot see the picture."] },
  letter: { usage: `<Letter
  greeting="Dear whoever is next,"
  paragraphs={["My grandfather bought the first boat with the money for a house."]}
  from={{ name: "Bea Lindqvist", role: "Skipper and owner", photo: { src: "/bea.jpg", alt: "Bea at the wheel" } }}
  signature="/signature.svg"
/>`, notes: ["Write it the way you talk. Three short paragraphs are read, and eight are not.", "The Signature component saves a real signature as SVG, ready to use here.", "A dark signature is turned light in the dark theme by itself."] },
  "cta-words": { usage: `<CtaWords words="Come aboard" href="/book" note="The next boat leaves at 12:20." />`, notes: ["Two to four words. They should say what happens when it is pressed.", "Screen readers hear it once, as an ordinary link.", "Use one on a page, near the end."] },
  "coming-soon": { usage: `<ComingSoon
  headline="Something is coming in"
  when="Opening in May"
  image={{ src: "/lighthouse.jpg", alt: "A lighthouse at night" }}
  light={[0.66, 0.26]}
  onNotify={(email) => saveAddress(email)}
/>`, notes: ["Point light at a lamp, a window or the moon in your own picture. It stays on it at every width.", "With neither onNotify nor action there is no form, so it never pretends to have saved anything.", "The beam stands still for people who ask for less motion."] },
  policy: { usage: `<Policy
  title="Privacy"
  updated="2027-03-14"
  parts={[
    {
      heading: "What we keep",
      short: "Your name, your email and when you sailed.",
      body: ["When you book we ask for:", ["your name", "an email address"], "We keep these for **two years**."],
    },
  ]}
  contact={{ text: "Something not clear?", label: "Ask us", href: "/contact" }}
/>`, notes: ["This is a layout, not legal advice. Have somebody qualified check the words.", "Each part has its own address, so you can send someone straight to it.", "It prints cleanly, without the contents or the buttons."] },
  "footer-horizon": { usage: `<FooterHorizon brand="Orra Ferries" text="Four sailings a day, weather allowing." columns={columns} legal="© 2027 Orra Ferries" />

// Always dusk
<FooterHorizon brand="Orra Ferries" hour={19.5} />`, notes: ["The sun and moon are where they would be at that hour, more or less. It goes by the clock and does not know the season or the place.", "It starts at dusk and changes once the visitor's own clock is known.", "The ground stays dark at every hour, so the links are always easy to read."] },
  snow: { usage: `<section style={{ position: "relative" }}>
  <div className="card">Christmas sailings are on sale</div>
  <Snow settle=".card" density={0.4} />
</section>`, notes: ["Put it last inside something positioned. It lets every press through to what is underneath.", "settle takes any selector. It looks best on things with a flat top and a colour of their own.", "People who ask for less motion get snow that has already landed."] },
  "night-sky": { usage: `// Over the harbour tonight
<NightSky place={[57.1, -6.2]} facing="south" />

// The night you met
<NightSky place={[51.5, -0.12]} at="2019-08-14T23:10:00+01:00" facing="north" names />`, notes: ["It holds 802 stars from the Yale Bright Star Catalogue, which is every one bright enough to see from a town and many that are not.", "The moon and the planets are left out.", "It needs no network. Left without a time, it shows the sky at this minute, even in daylight."] },
  meadow: { usage: `<footer style={{ position: "relative", minHeight: "24rem" }}>
  <Meadow kind="wheat" wind={0.4} />
  <p>See you in the spring.</p>
</footer>`, notes: ["The colours go from the back to the front. Start near the colour behind it and it will look deep.", "Keep words above the grass, or give them a background."] },
  drafting: { usage: `<div style={{ position: "relative", color: "#2f5f8f" }}>
  <Drafting square={16} worth={50} unit="mm" />
</div>`, notes: ["Everything is drawn in the text colour, so set color on the parent.", "worth and unit are only for show. They change the numbers on the rulers, not the drawing."] },
  halftone: { usage: `<Halftone src="/harbour.jpg" alt="Painted houses along the quay" />

// One ink on coloured paper
<Halftone src="/harbour.jpg" alt="Painted houses along the quay" inks="one" ink="#1c2a5e" paper="#f4d9c6" dot={8} />`, notes: ["Pictures with one clear subject print best.", "Give it a height or an aspect ratio. It fills whatever it is given.", "Without WebGL the photograph is shown as it is."] },
  reflection: { usage: `<Reflection src="/stack.jpg" alt="Gull Stack at sunrise" waterline={0.6} ripple={0.3} deep="#16324a" />`, notes: ["The bottom edge of the picture becomes the edge of the water, so choose one that ends on a beach, a quay or a flat horizon.", "A move or a tap sends out rings."] },
  "scratch-card": { usage: `<ScratchCard cover="Scratch here" onReveal={() => save("gull20")}>
  <h3>A fifth off your next crossing</h3>
  <p>Use GULL20 before the end of March.</p>
</ScratchCard>`, notes: ["What is underneath is in the page from the start, so do not use it to hide anything that matters. Decide prizes on your server.", "The button underneath does the same job for a keyboard, a screen reader or a tired thumb.", "Screen readers are told what is there once it is uncovered."] },
  "view-hours": { usage: `<ViewHours
  headline="The same window, all day"
  startNow
  views={[
    { src: "/day.jpg", alt: "The bay in daylight", label: "Afternoon", hour: 14 },
    { src: "/dusk.jpg", alt: "The bay at dusk", label: "Dusk", hour: 18.5 },
    { src: "/night.jpg", alt: "The bay under a moon", label: "Night", hour: 23 },
  ]}
/>`, notes: ["Every picture must be taken from exactly the same spot, or the edges will swim.", "Two pictures are enough. Four or five make it feel alive.", "Good for rooms, gardens, rooftops and anything lit after dark."] },
  "photo-rows": { usage: `<PhotoRows
  headline="Sent in by passengers"
  rowHeight={260}
  photos={[{ src: "/harbour.jpg", thumb: "/harbour-600.jpg", alt: "The quay", width: 1200, height: 900 }]}
/>`, notes: ["Give each picture its real width and height. That is how the rows are worked out, before anything has loaded, so the page never jumps.", "Mix wide, square and tall pictures. With one shape only, use Gallery.", "Pressing one opens it large, with arrow keys and swiping."] },
  panorama: { usage: `<Panorama
  headline="From the top of Kirk Hill"
  image={{ src: "/view.jpg", alt: "The sound and its islands", width: 3600, height: 900 }}
  spots={[{ label: "The Old Light", note: "1871", at: [0.13, 0.2] }]}
  start={0.3}
/>`, notes: ["A panorama from a phone works as it is. Aim for three or four times as wide as it is tall.", "at is where the line points: across, then down, each from 0 to 1.", "It scrolls like anything else, so a finger, a trackpad and the arrow keys all work. A mouse can drag it."] },
  "photo-table": { usage: `<PhotoTable headline="Things we kept" photos={[{ src: "/quay.jpg", alt: "The quay", caption: "Opening day, 1998" }]} />`, notes: ["Four to eight prints. More than that and nobody can find the one they saw.", "Press a print to pick it up and press again to put it down. Arrow keys push one about.", "Pictures are cut to a square, so keep the subject in the middle."] },
  "guest-book": { usage: `<GuestBook
  headline="From the visitors’ book"
  entries={[
    { text: "We came for two nights and stayed for five.", name: "Isla and Rob", place: "Leeds", date: "2026-08-14", hand: "Caveat" },
    { text: "Saw a whale.", name: "Kofi, aged 8", hand: "Reenie Beanie" },
  ]}
/>`, notes: ["Everybody can have handwriting of their own. Caveat, Reenie Beanie and Homemade Apple are free and in the fonts section here. Without one, it uses whatever handwriting the device has.", "Keep each entry under sixty words or so, which is about what fits on a page.", "Swipe or use the two buttons."] },
  "case-study": { usage: `<CaseStudy
  headline="What we changed"
  cases={[
    {
      client: "Holm Bakery",
      result: "Bread on three islands by breakfast.",
      image: { src: "/bakery.jpg", alt: "The bakery at dawn" },
      figures: [{ value: "4 years", label: "without a broken loaf" }],
      quote: { text: "We used to close on Sundays. Now we cannot.", name: "Joss Harker", role: "Owner" },
      link: { label: "Read the whole story", href: "/work/holm-bakery" },
    },
  ]}
/>`, notes: ["Say what changed for them, not what you did.", "Two to six. All of them are in the page, so search engines read every one.", "Arrow keys move between the clients."] },
  "proof-bar": { usage: `<ProofBar
  items={[
    { value: "4.8", stars: 4.8, label: "from 2,140 reviews", href: "/reviews" },
    { value: "98.6%", label: "of sailings left on time" },
    { value: "Since 1998", label: "run by the same family" },
  ]}
/>`, notes: ["Only use numbers you could show somebody. Link the ones that have a page behind them.", "Three or four. On a phone they sit two by two."] },
  "offer-bar": { usage: `<OfferBar
  text="A fifth off every spring crossing."
  ends="2027-03-31T23:59:00+01:00"
  code="GULL20"
  link={{ label: "See the boats", href: "/timetable" }}
  storageKey="spring-offer"
/>`, notes: ["Only use a real end. It takes itself away when the time comes, and there is no setting to start again.", "Until the last fortnight it gives the date. After that it counts days and hours, and seconds only in the last hour.", "Change storageKey for a new offer, or people who closed the last one will not see it."] },
  "service-status": { usage: `<ServiceStatus
  updated="2027-01-02T07:10:00Z"
  lines={[
    { name: "Great Orra", state: "good" },
    { name: "North Holm", state: "late", note: "About twenty minutes behind. Fog at the pier." },
    { name: "The Calf", state: "off", note: "Too much swell to land. We look again at noon." },
  ]}
  link={{ label: "Text me when it changes", href: "/alerts" }}
/>`, notes: ["It unfolds by itself only when something is off.", "Each state has its own shape as well as its own colour.", "Say what is wrong and when you will next know, not only that there is a problem."] },
  "wait-steps": { usage: `<WaitSteps
  at={finished}
  steps={[
    { label: "Checking the tides" },
    { label: "Finding your seats", note: "Two together, by the window" },
    { label: "Holding them for you" },
  ]}
  done="All set."
/>`, notes: ["Only list things that are really happening. Move at along as each one finishes.", "failed stops it at the step being done and says what went wrong.", "Each step is read out as it begins."] },
  "page-progress": { usage: `// With a router that tells you
<PageProgress active={isNavigating} />

// With a number you can trust
<PageProgress active={uploading} value={sent / size} within="parent" />`, notes: ["Without a value it slows down as it goes and never claims to be finished.", "It waits a moment before showing, so a fast page does not flash."] },
  "load-more": { usage: `<LoadMore
  shown={posts.length}
  total={131}
  noun="walks"
  onMore={async () => setPosts([...posts, ...(await fetchNext())])}
  unasked={2}
/>`, notes: ["unasked loads that many more by itself as people reach the end. After that it waits to be pressed, so they can get to the footer.", "If the promise fails it says so and offers to try again."] },
  "month-events": { usage: `<MonthEvents headline="What is on" events={events} />`, notes: ["It takes the same list as EventList, so you can offer both.", "It opens on the month of whatever comes next, and the arrows stop where the events do.", "Up to three bars are drawn on a day. Everything is always in the list."] },
  "seat-picker": { usage: `<SeatPicker
  headline="Where would you like to sit?"
  front="The bow"
  kinds={{ a: { label: "Window", price: 18 }, b: { label: "Middle", price: 14 }, w: { label: "Wheelchair space", price: 14, access: true } }}
  rows={[
    { name: "A", seats: "aa bbbb aa" },
    { name: "B", seats: "aa bbbb aa" },
    { name: "C", seats: "ww bbbb aa" },
  ]}
  taken={["A3", "A4"]}
  onBook={async (seats, total) => hold(seats, total)}
/>`, notes: ["Each letter is a seat and each space is a gap to walk through. Seats are numbered from the left.", "It never picks a wheelchair space by itself.", "Check the seats again on your server. Somebody else may have been quicker.", "Arrow keys move about the plan, and every seat says its row, number, kind and price."] },
  "read-aloud": { usage: `<ReadAloud
  title="Why the seals came back"
  paragraphs={["Nobody counted them for thirty years. Then somebody did.", "There were four."]}
/>`, notes: ["Nothing is sent anywhere. The voice is the one built into the phone or computer, so it differs from one to the next.", "Press any sentence while it is reading to go there.", "If you have a fixed header, set --nv-aloud-top to its height so the bar sits below it.", "Where there is no voice at all, the words are simply shown."] },
  archive: { usage: `<Archive headline="Everything so far" posts={posts} />`, notes: ["It takes the same posts as Journal. Nothing is fetched, so a few hundred is fine.", "The search looks in titles, summaries, topics and years, and ignores accents.", "The numbers beside the topics follow what has been typed."] },
  "faq-pane": { usage: `<FaqPane
  headline="Ask away"
  groups={[{ title: "Before you travel", items: [{ question: "How early should I arrive?", answer: "Ten minutes on foot, twenty with a car." }] }]}
/>

// Opens that answer
<a href="/help#how-early-should-i-arrive">How early should I arrive?</a>`, notes: ["A link ending in the question opens it, so you can send people straight to an answer.", "On a phone the answers unfold under their questions.", "A blank line in an answer starts a new paragraph."] },
  helpful: { usage: `<Helpful storageKey={pathname} onAnswer={(answer) => fetch("/api/helpful", { method: "POST", body: JSON.stringify(answer) })} />`, notes: ["Put it at the end of an answer or a guide, not in the middle.", "Give it a storageKey and nobody is asked twice about the same page.", "Write the reasons for what people are likely to say about your pages."] },
};
