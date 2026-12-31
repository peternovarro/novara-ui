import type * as UI from "../src";

/**
 * Sample content for every website section. It is plain data with no functions or elements in it, so the same object
 * feeds the live previews, the page builder, the code examples and anything that builds pages from a recipe.
 * Orra Ferries is imaginary.
 */
const photo = (name: string, alt: string) => ({ src: `/demo/${name}.webp`, alt });
export const PHOTOS = {
  harbour: photo("harbour", "Painted houses along the quay at Great Orra, with fishing boats at anchor"),
  lighthouse: photo("lighthouse", "The Old Light on its headland at night, beam sweeping out to sea"),
  stack: photo("stack", "Gull Stack rising from a flat sea at sunrise"),
  pines: photo("pines", "Mist lying between rows of pine trees"),
  winter: photo("winter", "A log cabin in snow below white mountains, smoke rising from its chimney"),
  storm: photo("storm", "A small fishing boat among steep grey waves"),
  ferry: photo("ferry", "The evening ferry crossing at sunset with its cabin lights on"),
  bay: photo("bay", "A sandy bay from above, with parasols on the beach and one boat heading out"),
  day: photo("ridge-day", "Layered hills and a cabin in daylight"),
  dusk: photo("ridge-dusk", "The same hills at dusk, lamps lit in the cabin"),
  night: photo("ridge-night", "The same hills under a full moon"),
};

const LINKS = [
  { label: "Timetable", href: "#timetable" },
  { label: "Fares", href: "#fares" },
  { label: "Islands", href: "#islands" },
  { label: "Contact", href: "#contact" },
];
const COLUMNS = [
  { title: "Travel", links: [{ label: "Timetable", href: "#timetable" }, { label: "Fares", href: "#fares" }, { label: "Live status", href: "#status" }] },
  { title: "Islands", links: [{ label: "Great Orra", href: "#great-orra" }, { label: "North Holm", href: "#north-holm" }, { label: "The Calf", href: "#the-calf" }] },
  { title: "Help", links: [{ label: "Access", href: "#access" }, { label: "Lost property", href: "#lost" }, { label: "Contact", href: "#contact" }] },
];
const QUOTES = [
  { quote: "They held the last boat eleven minutes so my mother could make it. I will not forget that.", name: "Isla Renwick", role: "Great Orra" },
  { quote: "Booked from a bus stop with one bar of signal. It just worked.", name: "Tomas Vell", role: "Walker" },
  { quote: "The crew knew which side the dolphins would be on. They were right both ways.", name: "Priya Anand", role: "Day visitor" },
  { quote: "Our whole stall goes over on the 06:20. Nothing broken in four years.", name: "Joss Harker", role: "Holm Bakery" },
  { quote: "The text arrived before I had even looked at the weather.", name: "Wen Li", role: "Commuter" },
  { quote: "Step-free all the way to the deck, and nobody made a fuss about it.", name: "Aled Price", role: "The Calf" },
];

export const SAMPLES = {
  "nav-mega": {
    brand: "Orra Ferries",
    items: [
      { label: "Travel", columns: [
        { title: "Plan", links: [{ label: "Timetable", href: "#timetable", note: "Every sailing, winter and summer" }, { label: "Fares", href: "#fares", note: "From £14 each way" }, { label: "Bringing a car", href: "#cars", note: "Book from May to September" }] },
        { title: "On the day", links: [{ label: "Live status", href: "#status", note: "Updated by the crew" }, { label: "Finding the pier", href: "#pier", note: "Ten minutes from the station" }] },
      ], feature: { ...PHOTOS.ferry, title: "The last boat now leaves at 21:45", href: "#timetable" } },
      { label: "Islands", columns: [
        { title: "Where we go", links: [{ label: "Great Orra", href: "#great-orra" }, { label: "North Holm", href: "#north-holm" }, { label: "The Calf", href: "#the-calf" }] },
      ], feature: { ...PHOTOS.bay, title: "A day at Calf Sands", href: "#the-calf" } },
      { label: "Contact", href: "#contact" },
    ],
  } satisfies UI.NavMegaProps,
  "nav-island": { brand: "Orra", links: LINKS, cta: { label: "Book", href: "#book" }, current: "#timetable" } satisfies UI.NavIslandProps,
  "nav-overlay": {
    brand: "Orra Ferries",
    links: [{ label: "Timetable", href: "#timetable", note: "Four a day" }, { label: "Islands", href: "#islands", note: "Three to visit" }, { label: "Fares", href: "#fares", note: "From £14" }, { label: "Contact", href: "#contact" }],
    details: [{ label: "01632 960 104", href: "tel:+441632960104" }, { label: "The Pier, Great Orra" }],
  } satisfies UI.NavOverlayProps,
  breadcrumbs: { items: [{ label: "Home", href: "#home" }, { label: "Islands", href: "#islands" }, { label: "Great Orra", href: "#great-orra" }, { label: "Where to stay" }] } satisfies UI.BreadcrumbsProps,
  announcement: { messages: [{ text: "Winter timetable starts on 4 November.", link: "See the times", href: "#timetable" }, { text: "Dogs now travel free on every sailing." }, { text: "The 11:05 to The Calf is full today." }] } satisfies UI.AnnouncementProps,
  hero: { as: "h2", headline: "Cross before the tide turns.", sub: "Four sailings a day between the Orra Isles, weather allowing.", primary: { href: "#book", label: "Book a crossing" }, secondary: { href: "#timetable", label: "See the timetable" } } satisfies UI.HeroProps,
  "hero-split": { as: "h2", headline: "Three islands, one ticket, no rush.", sub: "Hop on and off all day between Great Orra, North Holm and The Calf.", primary: { label: "Book a day ticket", href: "#book" }, secondary: { label: "See the route", href: "#route" }, image: PHOTOS.harbour, note: "Boats every day from 06:20 to 21:45" } satisfies UI.HeroSplitProps,
  "hero-reel": { as: "h2", headline: "The long way round is the good way.", sub: "Slow crossings through the Orra Isles.", primary: { label: "Plan a crossing", href: "#book" }, slides: [{ ...PHOTOS.stack, label: "Gull Stack" }, { ...PHOTOS.ferry, label: "The evening boat" }, { ...PHOTOS.lighthouse, label: "The Old Light" }, { ...PHOTOS.winter, label: "Winter cabins" }] } satisfies UI.HeroReelProps,
  "hero-aperture": { as: "h2", before: "Out past", after: "the Old Light", image: PHOTOS.lighthouse, children: "Night sailings run every Friday until March." } satisfies UI.HeroApertureProps,
  bento: {
    headline: "Everything but the weather",
    intro: "We look after the crossing. You look out of the window.",
    items: [
      { title: "A seat outside", text: "Two open decks, blankets in the locker.", image: PHOTOS.ferry, span: 4 },
      { title: "Texts, not apps", text: "If a boat is late, you hear before you leave the house.", span: 2 },
      { title: "Step-free", text: "Level boarding at Great Orra and North Holm.", span: 2 },
      { title: "Winter crossings", text: "Heated saloon, hot soup, half the crowd.", image: PHOTOS.storm, span: 4, href: "#winter" },
    ],
  } satisfies UI.BentoProps,
  "feature-scroll": {
    headline: "A day out, start to finish",
    steps: [
      { title: "06:20, the first boat", text: "Coffee is on before the ropes are off. Sit on the left for the sunrise.", image: PHOTOS.stack },
      { title: "Noon at Calf Sands", text: "Twenty minutes on foot from the pier. Bring something to sit on.", image: PHOTOS.bay },
      { title: "19:10, homeward", text: "The evening boat goes the long way when the sea is flat.", image: PHOTOS.ferry },
    ],
  } satisfies UI.FeatureScrollProps,
  timeline: {
    headline: "How we got here",
    items: [
      { when: "1911", title: "One rowing boat", text: "Ada Orr carries post and passengers for a penny each." },
      { when: "1954", title: "The first car ferry", text: "Room for six cars, or eleven cows." },
      { when: "1987", title: "Owned by the islands", text: "Four hundred residents buy the company for £1 and its debts." },
      { when: "2024", title: "Quieter engines", text: "The seals came back to the harbour the same summer." },
    ],
  } satisfies UI.TimelineProps,
  carousel: {
    label: "Places to visit",
    items: [
      { ...PHOTOS.harbour, title: "Great Orra", text: "Painted quay, good chips", href: "#great-orra" },
      { ...PHOTOS.bay, title: "Calf Sands", text: "Swimming from June", href: "#calf" },
      { ...PHOTOS.lighthouse, title: "The Old Light", text: "Open at weekends", href: "#light" },
      { ...PHOTOS.pines, title: "Holm Wood", text: "Two hours on foot", href: "#wood" },
      { ...PHOTOS.stack, title: "Gull Stack", text: "Boat trips at dawn", href: "#stack" },
      { ...PHOTOS.winter, title: "High Cabins", text: "Sleep above the snow", href: "#cabins" },
    ],
  } satisfies UI.CarouselProps,
  coverflow: {
    label: "Walks",
    items: [{ ...PHOTOS.pines, title: "Holm Wood" }, { ...PHOTOS.stack, title: "Gull Stack" }, { ...PHOTOS.lighthouse, title: "Old Light" }, { ...PHOTOS.harbour, title: "Harbour loop" }, { ...PHOTOS.bay, title: "Calf Sands" }, { ...PHOTOS.winter, title: "High Cabins" }, { ...PHOTOS.dusk, title: "The Ridge" }],
  } satisfies UI.CoverflowProps,
  "card-stack": {
    label: "Postcards",
    items: [{ ...PHOTOS.harbour, title: "Great Orra", text: "Market on Thursdays" }, { ...PHOTOS.storm, title: "October", text: "Bring a proper coat" }, { ...PHOTOS.bay, title: "Calf Sands", text: "Warmer than it looks" }, { ...PHOTOS.winter, title: "High Cabins", text: "Stove, soup, silence" }],
  } satisfies UI.CardStackProps,
  stories: { label: "A day on the ridge", stories: [{ ...PHOTOS.day, caption: "Noon. Stove out, door open." }, { ...PHOTOS.dusk, caption: "Lamps on by six." }, { ...PHOTOS.night, caption: "Full moon, no torch needed." }] } satisfies UI.StoriesProps,
  lightbox: {
    minWidth: "15rem",
    photos: [
      { ...PHOTOS.harbour, caption: "Great Orra at high water" }, { ...PHOTOS.stack, caption: "Gull Stack, 05:40" }, { ...PHOTOS.lighthouse, caption: "The Old Light, lit since 1868" },
      { ...PHOTOS.bay, caption: "Calf Sands from the kite" }, { ...PHOTOS.storm, caption: "The crab boats in October" }, { ...PHOTOS.pines, caption: "Holm Wood before rain" },
    ],
  } satisfies UI.LightboxProps,
  "image-accordion": {
    items: [
      { ...PHOTOS.harbour, title: "Great Orra", text: "Shops, chips and the only cash machine." },
      { ...PHOTOS.pines, title: "North Holm", text: "Four miles of forest and no road." },
      { ...PHOTOS.bay, title: "The Calf", text: "One beach, two cafés, forty seals." },
      { ...PHOTOS.winter, title: "High Cabins", text: "Open all winter. The stove is lit for you." },
    ],
  } satisfies UI.ImageAccordionProps,
  compare: { before: PHOTOS.day, after: PHOTOS.night, start: 46, label: "Reveal day or night" } satisfies UI.CompareProps,
  "quote-spotlight": { quotes: QUOTES.slice(0, 3) } satisfies UI.QuoteSpotlightProps,
  "quote-wall": { quotes: QUOTES } satisfies UI.QuoteWallProps,
  "logo-wall": { slots: 8, logos: ["Holm Bakery", "Calf Cycles", "Orra Oysters", "The Light Room", "Skerry & Sons", "Tidewright", "North Pier Books", "Gull Radio", "Saltmarsh Gin", "Kelp Works"].map((name) => ({ name })) } satisfies UI.LogoWallProps,
  "stat-band": { stats: [{ value: 212400, label: "passengers last year" }, { value: 98.2, label: "of sailings ran", suffix: "%", decimals: 1 }, { value: 14, label: "each way, dogs free", prefix: "£" }], source: "Figures for an imaginary company, year to March." } satisfies UI.StatBandProps,
  "team-grid": {
    headline: "On deck today",
    people: [
      { name: "Marit Sund", role: "Captain", bio: "Has crossed the sound eleven thousand times and still looks up for the lighthouse." },
      { name: "Dev Okafor", role: "Engineer", bio: "Keeps two forty-year-old engines quieter than the galley kettle." },
      { name: "Bea Lindqvist", role: "Mate", bio: "Runs boarding. Knows every dog by name and most of the people." },
      { name: "Callum Reyes", role: "Galley", bio: "Soup at noon. Do not ask for the recipe." },
    ],
  } satisfies UI.TeamGridProps,
  pricing: {
    plans: [
      { name: "Dinghy", description: "For weekends on the water.", monthly: 9, yearly: 7, features: ["Shared slipway", "Tide alerts"], cta: { label: "Choose Dinghy", href: "#dinghy" } },
      { name: "Harbour", description: "For a boat that lives here.", monthly: 48, yearly: 39, features: ["Your own berth", "Fresh water and power", "Tide alerts"], cta: { label: "Choose Harbour", href: "#harbour" }, featured: true },
      { name: "Fleet", description: "For working crews.", monthly: 180, yearly: 150, features: ["Five berths", "Night access", "Fuel account"], cta: { label: "Choose Fleet", href: "#fleet" } },
    ],
  } satisfies UI.PricingProps,
  "price-list": {
    headline: "From the galley",
    filters: ["Vegan", "Hot"],
    groups: [
      { title: "Before eleven", items: [{ name: "Bacon roll", price: "£4.50", text: "Smoked on North Holm", tags: ["Hot"] }, { name: "Porridge", price: "£3.80", text: "Oat milk, heather honey on the side", tags: ["Vegan", "Hot"] }, { name: "Cardamom bun", price: "£3.20", text: "From Holm Bakery, while they last" }] },
      { title: "All day", note: "Served until the last boat", items: [{ name: "Crew soup", price: "£5.50", text: "Changes daily", tags: ["Vegan", "Hot"] }, { name: "Crab sandwich", price: "£8.90", text: "Landed this morning" }, { name: "Seaweed crisps", price: "£2.10", tags: ["Vegan"] }] },
    ],
  } satisfies UI.PriceListProps,
  booking: { headline: "Book a harbour tour", times: ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00", "18:30"], closed: [1], submitLabel: "Book this tour", action: "/api/bookings" } satisfies UI.BookingProps,
  "contact-form": { headline: "Ask the harbour office", intro: "Lost a glove, planning a wedding, travelling with a horse. We have heard it all.", topics: ["A booking", "Lost property", "Group travel", "Something else"], details: [{ label: "Phone", value: "01632 960 104", href: "tel:+441632960104" }, { label: "Office", value: "The Pier, Great Orra" }], action: "/api/contact" } satisfies UI.ContactFormProps,
  "opening-hours": { headline: "Ticket office", week: [[["08:00", "12:30"], ["13:30", "18:00"]], [["08:00", "12:30"], ["13:30", "18:00"]], [["08:00", "18:00"]], [["08:00", "18:00"]], [["08:00", "21:00"]], [["09:00", "21:00"]], []], note: "Closed on 25 December and in gales." } satisfies UI.OpeningHoursProps,
  newsletter: { headline: "One letter a month, by the evening boat.", text: "New routes, quiet weekends and what the seals are up to.", action: "/api/newsletter" } satisfies UI.NewsletterProps,
  faq: {
    items: [
      { question: "Can I bring a dog?", answer: "Yes, on every sailing, and they travel free. Keep them on a lead on the car deck." },
      { question: "What happens in bad weather?", answer: "We decide two hours before each sailing and text everyone booked. You can move to another day or take a refund." },
      { question: "Do I need to book a car space?", answer: "From May to September, yes. In winter you can usually turn up twenty minutes before." },
    ],
  } satisfies UI.FaqProps,
  "faq-search": {
    headline: "Good questions",
    fallback: { text: "Nothing on that yet.", label: "Ask the harbour office", href: "#contact" },
    groups: [
      { title: "Before you travel", items: [{ question: "Do I need to book?", answer: "Only for a car between May and September. Foot passengers can turn up." }, { question: "How early should I arrive?", answer: "Ten minutes on foot, twenty with a car." }, { question: "Can I change my ticket?", answer: "Yes, free of charge, up to the moment the ramp lifts." }] },
      { title: "On board", items: [{ question: "Is there food?", answer: "The galley serves hot food all day and stops with the last boat." }, { question: "Can I bring a bike?", answer: "Yes. Bikes go on the car deck and cost nothing." }, { question: "Are dogs allowed?", answer: "Everywhere except the galley, and they travel free." }] },
    ],
  } satisfies UI.FaqSearchProps,
  "cta-beam": { headline: "The last boat leaves at 21:45.", text: "Seats are still free tonight.", primary: { label: "Book tonight", href: "#book" }, secondary: { label: "Call the pier", href: "tel:+441632960104" } } satisfies UI.CtaBeamProps,
  "cta-photo": { headline: "See it before the crowds do.", text: "Dawn trips to Gull Stack run from April, twelve seats at a time.", primary: { label: "Choose a morning", href: "#book" }, image: PHOTOS.stack } satisfies UI.CtaPhotoProps,
  footer: { brand: "Orra Ferries", tagline: "Four sailings a day, weather allowing.", legal: "An imaginary company, for this preview.", columns: COLUMNS.slice(0, 2) } satisfies UI.FooterProps,
  "footer-giant": { brand: "Orra Ferries", legal: "An imaginary company, for this preview.", columns: COLUMNS } satisfies UI.FooterGiantProps,
};

/** Spacing and a heading for the ones that do not run edge to edge. */
export const FRAMES: Record<string, Omit<UI.SectionProps, "children">> = {
  bento: {}, timeline: {}, "team-grid": {}, "price-list": {}, "contact-form": {}, booking: {}, "opening-hours": {}, breadcrumbs: {},
  "stat-band": { tinted: true }, newsletter: { tinted: true }, "quote-spotlight": {},
  carousel: { headline: "Places worth the crossing" },
  coverflow: { headline: "Pick a walk", intro: "All of them start within ten minutes of a pier." },
  "card-stack": { headline: "Postcards from the boats", intro: "Flick through what the crew saw this year.", split: true },
  stories: { headline: "A day on the ridge", intro: "Three pictures from the same doorstep.", split: true },
  lightbox: { headline: "From the crew’s own cameras" },
  "image-accordion": { headline: "Three islands and a mountain" },
  compare: { headline: "Same hill, twelve hours apart" },
  "logo-wall": { headline: "Who travels with us" },
  "quote-wall": { headline: "Heard on the pier" },
  pricing: { headline: "Moorings by the month" },
  faq: { headline: "Before you ask", split: true },
};

/** One section of a page: which component, its content, and the spacing and heading around it. */
export interface Section {
  block: string;
  props: Record<string, unknown>;
  section?: Record<string, unknown>;
}
export const sample = (name: string) => (SAMPLES as Record<string, Record<string, unknown>>)[name];
