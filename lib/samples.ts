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
  wide: photo("panorama", "The view from Kirk Hill: the Old Light, Gull Stack, The Calf, North Holm and the harbour at Great Orra"),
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
  "nav-bar": { brand: "Orra Ferries", links: LINKS, current: "#timetable", phone: "01632 960 104", cta: { label: "Book", href: "#book" } } satisfies UI.NavBarProps,
  "route-steps": {
    headline: "From your door to the island",
    steps: [
      { title: "Pick a boat", text: "Four a day, and you can change your mind for free until the ramp lifts.", note: "Two minutes" },
      { title: "Walk on", text: "Show the ticket on your phone, or just tell us your name.", note: "Ten minutes before" },
      { title: "Look out of the window", text: "Seals on the left, usually. The galley opens once we clear the harbour.", note: "Forty minutes" },
      { title: "Step off", text: "Level ramp, bikes first. The bus waits for every boat.", note: "Straight away" },
    ],
  } satisfies UI.RouteStepsProps,
  estimate: {
    headline: "What would a private boat cost?",
    intro: "Four questions, no phone call. Change anything and watch the price.",
    base: { label: "Skipper and boat", price: 180 },
    questions: [
      { label: "Where to?", choices: [{ label: "Round the harbour", price: 0, note: "About an hour" }, { label: "Calf Sands", price: 90, note: "Half a day" }, { label: "Gull Stack", price: 160, note: "Leaves at dawn" }] },
      { label: "How many of you?", amount: { unit: "people", price: 12, min: 2, max: 24, start: 8 } },
      { label: "Anything else?", many: true, choices: [{ label: "Hot lunch", price: 95, note: "Soup, crab rolls, cake" }, { label: "Blankets and flasks", price: 20 }, { label: "A guide who knows the birds", price: 70 }] },
    ],
    spread: 0.1,
    note: "A guide, not a quote. Weather and tides can move the price by a little either way.",
    cta: { label: "Send this to the harbour office", href: "mailto:hello@example.com?subject=Private%20boat" },
  } satisfies UI.EstimateProps,
  enquiry: {
    headline: "Plan a trip with us",
    questions: [
      { name: "trip", question: "What are you planning?", choices: ["A day out", "A wedding", "A school trip", "Something odd"] },
      { name: "people", question: "Roughly how many of you?", help: "A guess is fine. It tells us which boat.", choices: ["Up to 12", "13 to 40", "More than 40"] },
      { name: "details", question: "Anything we should know?", help: "Dates, wheelchairs, a cake that must stay level.", kind: "long", optional: true },
      { name: "email", question: "Where should we reply?", kind: "email" },
    ],
    submitLabel: "Send to the harbour office",
    action: "/api/enquiries",
  } satisfies UI.EnquiryProps,
  "event-list": {
    headline: "On and off the boats",
    events: [
      { title: "Dawn trip to Gull Stack", start: "2031-04-12T05:10", end: "2031-04-12T08:30", place: "Pier 2, Great Orra", text: "Twelve seats, one flask each. Puffins if we are lucky.", price: "£32", href: "#dawn" },
      { title: "Crab supper on deck", start: "2031-04-25T18:30", end: "2031-04-25T22:00", place: "The Margaret Rose", text: "Three courses and the long way home.", price: "£45", href: "#supper", soldOut: true },
      { title: "Orra Folk Weekend", start: "2031-05-09", end: "2031-05-11", place: "All over the harbour", text: "Forty players, four pubs. Late boats on both nights.", price: "Free", href: "#folk", linkLabel: "See who is playing" },
      { title: "Learn to splice a rope", start: "2031-05-17T14:00", end: "2031-05-17T16:00", place: "The net loft", price: "£10", href: "#splice" },
    ],
  } satisfies UI.EventListProps,
  countdown: { headline: "The summer boats start again", to: "2031-05-01T06:20", done: "They are running.", cta: { label: "Book the first one", href: "#book" } } satisfies UI.CountdownProps,
  journal: {
    headline: "From the logbook",
    posts: [
      { title: "The winter we ran on soup and stubbornness", href: "#winter", date: "2027-02-18", topic: "Stories", minutes: 7, text: "Nineteen gales, one frozen ramp and the longest January anyone could remember.", image: PHOTOS.storm },
      { title: "Where to stand for the best sunset", href: "#sunset", date: "2027-02-02", topic: "Guides", minutes: 3, image: PHOTOS.ferry },
      { title: "Meet the man who lights the Old Light", href: "#light", date: "2027-01-21", topic: "People", minutes: 9, image: PHOTOS.lighthouse },
      { title: "A slow day on North Holm", href: "#holm", date: "2027-01-08", topic: "Guides", minutes: 5, image: PHOTOS.pines },
      { title: "Why the seals came back", href: "#seals", date: "2026-12-11", topic: "Stories", minutes: 6, image: PHOTOS.bay },
    ],
  } satisfies UI.JournalProps,
  article: {
    as: "h2",
    title: "A slow day on North Holm",
    intro: "Four miles of forest, no road, and a café that opens when the kettle is on.",
    author: { name: "Bea Lindqvist", role: "Mate" },
    date: "2027-01-08",
    image: PHOTOS.pines,
    body: [
      { text: "Most people give North Holm two hours, between the morning boat and the noon one. **Give it the whole day.** The island gets better once the other passengers have gone." },
      { heading: "Before the boat leaves" },
      { text: "Bring water, a proper coat and something to sit on. There is no shop. The [timetable](#timetable) has the last boat home, and it does not wait." },
      { list: ["Boots, because the path floods at the second gate", "Cash for the honesty box", "A book, for the bench"] },
      { heading: "The long way round" },
      { text: "Turn left at the pier, not right. Everyone turns right. The left path climbs through pines for an hour and comes out above the whole sound." },
      { quote: "You can hear the ferry turn before you can see it.", by: "Aled Price, who lives there" },
      { image: PHOTOS.stack, by: "Gull Stack from the north path, a little after six" },
      { heading: "If the café is open" },
      { text: "You will smell it first. Order whatever is in the oven and take it to the wall at the back, where the wind cannot find you." },
    ],
  } satisfies UI.ArticleProps,
  "product-grid": {
    headline: "Prints from the boats",
    products: [
      { name: "The evening boat", price: 32, href: "#evening", text: "Giclée print, three sizes", tag: "New", images: [PHOTOS.ferry, PHOTOS.stack], colours: [{ label: "Oak frame", value: "#b98d5b" }, { label: "Black frame", value: "#1b1d20" }, { label: "White frame", value: "#f1efea" }] },
      { name: "Old Light, January", price: 32, href: "#light", text: "Giclée print, three sizes", images: [PHOTOS.lighthouse, PHOTOS.night], colours: [{ label: "Oak frame", value: "#b98d5b" }, { label: "Black frame", value: "#1b1d20" }] },
      { name: "Calf Sands", price: 24, was: 32, href: "#calf", text: "Last of the summer run", images: [PHOTOS.bay, PHOTOS.harbour] },
      { name: "October", price: 38, href: "#october", text: "Signed, edition of fifty", images: [PHOTOS.storm], soldOut: true },
    ],
  } satisfies UI.ProductGridProps,
  product: {
    as: "h2",
    name: "The evening boat",
    price: 32,
    text: "Taken from the stern of the 19:10, the one night in June the sea went completely flat. Printed on the island, on cotton paper.",
    images: [PHOTOS.ferry, PHOTOS.stack, PHOTOS.harbour],
    options: [
      { label: "Size", choices: [{ label: "A4" }, { label: "A3", extra: 14 }, { label: "A2", extra: 36 }, { label: "A1", extra: 70, soldOut: true }] },
      { label: "Frame", choices: [{ label: "Oak", colour: "#b98d5b", extra: 28 }, { label: "Black", colour: "#1b1d20", extra: 28 }, { label: "White", colour: "#f1efea", extra: 28 }] },
    ],
    details: [{ title: "Paper and ink", text: "310 gsm cotton rag and pigment inks. It should outlast the wall." }, { title: "Sending it back", text: "Thirty days, for any reason. We pay if it arrives bent." }],
    note: "Posted on the next boat. Two to four days on the mainland.",
    buy: { label: "Buy this print", href: "#buy" },
  } satisfies UI.ProductProps,
  wheel: {
    label: "Where the boats go",
    items: [
      { ...PHOTOS.harbour, title: "Great Orra", text: "Painted houses and the good bakery" },
      { ...PHOTOS.pines, title: "North Holm", text: "Four miles of forest and no road" },
      { ...PHOTOS.bay, title: "The Calf", text: "White sand, cold water" },
      { ...PHOTOS.lighthouse, title: "The Old Light", text: "Friday nights until March" },
      { ...PHOTOS.stack, title: "Gull Stack", text: "Puffins, if we are lucky" },
      { ...PHOTOS.winter, title: "High Cabins", text: "Two hours on foot from the pier" },
      { ...PHOTOS.storm, title: "Open water", text: "For those who like weather" },
    ],
  } satisfies UI.WheelProps,
  "film-strip": {
    label: "A year on the boats",
    photos: [
      { ...PHOTOS.winter, caption: "January. High Cabins, the morning after" },
      { ...PHOTOS.lighthouse, caption: "February. Night sailing to the Old Light" },
      { ...PHOTOS.pines, caption: "March. Mist on North Holm" },
      { ...PHOTOS.harbour, caption: "April. The fleet, freshly painted" },
      { ...PHOTOS.day, caption: "May. First walk of the season" },
      { ...PHOTOS.stack, caption: "June. Gull Stack, ten past five" },
      { ...PHOTOS.bay, caption: "July. Nobody on board looking back" },
      { ...PHOTOS.ferry, caption: "August. The late boat" },
      { ...PHOTOS.dusk, caption: "September. Lamps lit early" },
      { ...PHOTOS.night, caption: "October. Same hill, full moon" },
      { ...PHOTOS.storm, caption: "November. We stayed in after this one" },
    ],
  } satisfies UI.FilmStripProps,
  drift: {
    label: "Three ways across",
    items: [
      { ...PHOTOS.ferry, title: "The evening boat", text: "Leaves at 19:10, when the light does most of the work.", href: "#evening" },
      { ...PHOTOS.stack, title: "The dawn boat", text: "Twelve seats, one flask each. Back before breakfast.", href: "#dawn" },
      { ...PHOTOS.storm, title: "The winter boat", text: "Twice a week, whatever the sea is doing.", href: "#winter" },
      { ...PHOTOS.lighthouse, title: "The night boat", text: "Out to the Old Light and home by eleven.", href: "#night" },
    ],
  } satisfies UI.DriftProps,
  blinds: {
    label: "Four seasons on the islands",
    slides: [
      { ...PHOTOS.bay, title: "Summer starts at the ramp", text: "Calf Sands is forty minutes out and worth every one." },
      { ...PHOTOS.pines, title: "Autumn belongs to the walkers", text: "North Holm empties in September. The paths do not mind." },
      { ...PHOTOS.winter, title: "Winter is for stoves", text: "High Cabins open all year. Bring socks." },
      { ...PHOTOS.stack, title: "Spring arrives with the birds", text: "Dawn trips from April, twelve seats at a time." },
    ],
  } satisfies UI.BlindsProps,
  "carousel-ring": {
    label: "Postcards",
    items: [
      { ...PHOTOS.harbour, title: "Great Orra" }, { ...PHOTOS.stack, title: "Gull Stack" }, { ...PHOTOS.pines, title: "North Holm" }, { ...PHOTOS.ferry, title: "The evening boat" },
      { ...PHOTOS.winter, title: "High Cabins" }, { ...PHOTOS.bay, title: "Calf Sands" }, { ...PHOTOS.lighthouse, title: "The Old Light" }, { ...PHOTOS.dusk, title: "The ridge" }, { ...PHOTOS.storm, title: "Open water" },
    ],
  } satisfies UI.CarouselRingProps,
  "hero-letters": { as: "h2", lines: ["Somewhere", "by the sea"], image: PHOTOS.bay, sub: "Three islands, four boats a day, and nobody in a hurry.", primary: { label: "Plan a crossing", href: "#book" }, secondary: { label: "See the islands", href: "#islands" } } satisfies UI.HeroLettersProps,
  "hero-mosaic": { as: "h2", headline: "Pack light. Stay longer.", sub: "Cabins, coves and one very good bakery, all a boat ride from the mainland.", primary: { label: "Find a cabin", href: "#cabins" }, secondary: { label: "Meet the islands", href: "#islands" }, images: [PHOTOS.harbour, PHOTOS.lighthouse, PHOTOS.bay, PHOTOS.stack, PHOTOS.pines, PHOTOS.ferry, PHOTOS.winter, PHOTOS.storm, PHOTOS.dusk] } satisfies UI.HeroMosaicProps,
  "hero-form": {
    as: "h2",
    headline: "Which way are you going?",
    sub: "Tell us the day and we will find you a boat.",
    image: PHOTOS.stack,
    fields: [
      { name: "to", label: "Going to", kind: "select", options: ["Great Orra", "North Holm", "The Calf"] },
      { name: "day", label: "Day", kind: "date" },
      { name: "people", label: "People", kind: "number", placeholder: "2" },
    ],
    submitLabel: "Find a boat",
    action: "#timetable",
    note: "Free to change until the ramp lifts.",
  } satisfies UI.HeroFormProps,
  "footer-reveal": { brand: "Orra Ferries", headline: "Come aboard. The kettle is on.", contact: { label: "01632 960 104", href: "tel:+441632960104" }, columns: COLUMNS, image: PHOTOS.ferry, legal: "The Pier, Great Orra" } satisfies UI.FooterRevealProps,
  "review-summary": {
    counts: [261, 41, 9, 4, 3],
    source: { label: "Read them all", href: "#reviews" },
    mentions: [{ label: "Friendly crew", count: 142 }, { label: "On time", count: 97 }, { label: "Hot soup", count: 64 }, { label: "Good with dogs", count: 38 }, { label: "Easy to change", count: 31 }],
    quote: { text: "We missed the boat by a minute and they rang the next one to save us two seats.", name: "Wen Li", when: "last August" },
  } satisfies UI.ReviewSummaryProps,
  areas: {
    headline: "Where we deliver",
    intro: "Parcels, prams and the odd piano, from the pier to your door.",
    places: [{ name: "Great Orra", note: "Every day", href: "#great-orra" }, { name: "North Holm", note: "Monday to Saturday", href: "#north-holm" }, { name: "The Calf", note: "Tuesday and Friday", href: "#the-calf" }, { name: "Little Skerry", note: "When the tide allows" }],
    postcodes: ["OR1", "OR2", "OR3", "OR7"],
    cta: { label: "Ring the office", href: "tel:+441632960104" },
  } satisfies UI.AreasProps,
  "plan-table": {
    plans: [{ name: "Day", price: "£22", cta: { label: "Buy", href: "#day" } }, { name: "Season", price: "£140", cta: { label: "Buy", href: "#season" }, featured: true }, { name: "Crew", price: "£290", cta: { label: "Buy", href: "#crew" } }],
    groups: [
      { title: "Getting across", rows: [{ label: "Crossings", values: ["Until midnight", "No limit", "No limit"] }, { label: "Bring a bike", values: [true, true, true] }, { label: "Bring a car", note: "Book from May to September.", values: [false, "Six a year", "No limit"] }] },
      { title: "On board", rows: [{ label: "Upper deck", values: [true, true, true] }, { label: "Hot drinks", values: [false, true, true] }, { label: "A word with the skipper", note: "Weather allowing.", values: [false, false, true] }] },
    ],
  } satisfies UI.PlanTableProps,
  "not-found": { as: "h2", links: [{ label: "Home", href: "#home" }, { label: "Timetable", href: "#timetable" }, { label: "Book a boat", href: "#book" }, { label: "Islands", href: "#islands" }, { label: "Contact", href: "#contact" }] } satisfies UI.NotFoundProps,
  "sign-in": {
    as: "h2",
    headline: "Welcome aboard",
    text: "Sign in to see your trips.",
    others: [{ label: "Use a work account", href: "#work" }],
    forgot: { label: "Forgotten it?", href: "#forgot" },
    join: { text: "First time?", label: "Make an account", href: "#join" },
    image: PHOTOS.lighthouse,
  } satisfies UI.SignInProps,
  goal: {
    title: "A new engine for the Maud",
    text: "She has carried the post since 1962 and she would like to carry on.",
    value: 6240,
    target: 10000,
    format: { style: "currency", currency: "GBP" },
    milestones: [{ at: 2500, label: "A new propeller" }, { at: 5000, label: "The gearbox" }, { at: 10000, label: "The whole engine" }],
    cta: { label: "Give something", href: "#give" },
    note: "212 people so far.",
  } satisfies UI.GoalProps,
  "feature-accordion": {
    headline: "What a ticket gets you",
    items: [
      { title: "A seat, always", text: "We sell as many tickets as there are seats. Nobody stands for forty minutes with a suitcase.", image: PHOTOS.ferry },
      { title: "The view from the front", text: "The front deck is open to everyone. Get there early and you can stand beside the bell.", image: PHOTOS.stack, link: { label: "See the deck plan", href: "#deck" } },
      { title: "A way home", text: "If the last boat cannot sail we find you a bed on the island, and pay for it.", image: PHOTOS.lighthouse },
      { title: "Soup in winter", text: "From November to March it is free, and it is always leek and potato.", image: PHOTOS.winter },
    ],
  } satisfies UI.FeatureAccordionProps,
  "front-page": {
    masthead: { title: "The Orra Tide", line: "News from three islands, when there is any" },
    posts: [
      { title: "The winter we ran on soup and stubbornness", href: "#winter", date: "2027-02-18", topic: "Stories", minutes: 7, text: "Nineteen gales, one frozen ramp and the longest January anyone could remember. The boats still went, most days, and this is how.", image: PHOTOS.storm },
      { title: "Meet the woman who lights the Old Light", href: "#light", date: "2027-02-11", topic: "People", minutes: 9, text: "It has been automatic since 1988. She goes up anyway.", image: PHOTOS.lighthouse },
      { title: "Where to stand for the best sunset", href: "#sunset", date: "2027-02-02", topic: "Guides", minutes: 3, text: "Not the front, whatever anyone tells you.", image: PHOTOS.ferry },
      { title: "North Holm gets its bakery back", href: "#bakery", date: "2027-01-28", topic: "Islands", minutes: 2 },
      { title: "Why the seals came back", href: "#seals", date: "2027-01-19", topic: "Nature", minutes: 6 },
      { title: "A dog has missed the ferry again", href: "#dog", date: "2027-01-12", topic: "Notices", minutes: 1 },
      { title: "New ramp at The Calf opens in April", href: "#ramp", date: "2027-01-08", topic: "Works", minutes: 2 },
    ],
    more: { label: "Every story", href: "#journal" },
  } satisfies UI.FrontPageProps,
  "faq-chat": {
    headline: "Ask the harbour office",
    intro: "The six things people ring about most. Press one.",
    greeting: "Morning. Bea here, at the harbour office. What would you like to know?",
    from: { name: "Bea" },
    items: [
      { question: "Can I bring my dog?", answer: "Yes, and dogs travel free. On a lead please, and there is a water bowl by the bell." },
      { question: "What if the weather is bad?", answer: "We decide by six in the morning and text everyone who is booked. You can move to another day or have your money back, whichever you like." },
      { question: "Is there space for a bike?", answer: "Twelve on each boat. Book the space with your ticket, because in August they go by breakfast." },
      { question: "How early should I come?", answer: "Fifteen minutes before, or thirty with a car. We cannot hold the boat, although we have been known to." },
      { question: "Can I get on with a wheelchair?", answer: "Yes. It is level all the way from the car park to the deck, and the crew will help if you want them to. There is an accessible toilet on both boats." },
      { question: "Do you take cash?", answer: "On board, yes. The machine on the pier takes cards only." },
    ],
    fallback: { text: "Something else?", label: "Ring us on 01632 960 144", href: "tel:+441632960144" },
  } satisfies UI.FaqChatProps,
  schedule: {
    headline: "Three days on the quay",
    timeZone: "Europe/London",
    saveAs: "orra-sample",
    sessions: [
      { title: "The boats come in", start: "2027-06-18T09:30", end: "2027-06-18T10:30", place: "Harbour wall", text: "Everything that floats, from four islands, in no particular order." },
      { title: "Rope making for beginners", start: "2027-06-18T10:00", end: "2027-06-18T11:30", place: "Net loft", who: "Aled Price", text: "Take home whatever you make." },
      { title: "Crab supper", start: "2027-06-18T18:00", end: "2027-06-18T20:00", place: "Long table" },
      { title: "The Holm Shanty Men", start: "2027-06-18T19:30", end: "2027-06-18T21:00", place: "Harbour wall", who: "All eleven of them" },
      { title: "Sunrise swim", start: "2027-06-19T05:00", end: "2027-06-19T06:00", place: "Calf Sands", text: "There is soup afterwards. You will want it." },
      { title: "How to read the sky", start: "2027-06-19T11:00", end: "2027-06-19T12:00", place: "Net loft", who: "Bea Lindqvist" },
      { title: "The great raft race", start: "2027-06-19T14:00", end: "2027-06-19T16:00", place: "Harbour wall", text: "Nothing that was built to float is allowed." },
      { title: "Blessing of the fleet", start: "2027-06-20T10:00", end: "2027-06-20T10:45", place: "Harbour wall" },
      { title: "Everyone helps tidy up", start: "2027-06-20T12:00", end: "2027-06-20T14:00", place: "Long table", text: "With sandwiches." },
    ],
  } satisfies UI.ScheduleProps,
  "shop-look": {
    headline: "Paint it like the harbour",
    text: "Every colour on the quay, mixed on North Holm and made to stand up to salt. Each tin covers a front door twice.",
    image: PHOTOS.harbour,
    products: [
      { name: "Lifeboat red", price: 38, href: "#red", at: [0.1, 0.5], text: "Number one, since 1911" },
      { name: "Deep water", price: 38, href: "#blue", at: [0.2, 0.46], text: "Goes on almost black, dries to this" },
      { name: "Gull", price: 34, href: "#gull", at: [0.29, 0.56] },
      { name: "Marmalade", price: 38, href: "#orange", at: [0.5, 0.52], soldOut: true },
      { name: "Holm yellow", price: 42, href: "#yellow", at: [0.905, 0.48], text: "You can see it from the boat" },
    ],
    currency: "GBP",
  } satisfies UI.ShopLookProps,
  letter: {
    greeting: "Dear whoever is next,",
    paragraphs: [
      "My grandfather bought the first boat with the money for a house. My grandmother did not speak to him until she had been out on it, and then she would not get off.",
      "We have two boats now, and a timetable, and a telephone that somebody answers. It is still the same forty minutes, and the same bell.",
      "Come and stand at the front. If it is raining, come anyway. I will find you a coat.",
    ],
    from: { name: "Bea Lindqvist", role: "Skipper and owner", photo: PHOTOS.ferry },
    ps: "The soup really is free.",
  } satisfies UI.LetterProps,
  "cta-words": { words: "Come aboard", href: "#book", note: "Four boats a day, from £14 each way." } satisfies UI.CtaWordsProps,
  "coming-soon": {
    headline: "A new light on The Calf",
    when: "Opening in May",
    text: "Four rooms in the old keeper's house, and nobody else on the island but the seals.",
    image: PHOTOS.lighthouse,
    light: [0.666, 0.262],
    links: [{ label: "Ring us", href: "tel:+441632960144" }, { label: "See the ferries", href: "#timetable" }],
  } satisfies UI.ComingSoonProps,
  policy: {
    title: "Privacy",
    updated: "2027-03-14",
    intro: "What we know about you, why we know it, and how to make us forget.",
    parts: [
      { heading: "What we keep", short: "Your name, your email and which boats you were on.", body: ["When you book a crossing we ask for:", ["your name, so the crew can count you on and off", "an email address or a phone number, so we can tell you if the boat is not going", "a number plate, if you are bringing a car"], "We do not ask for your age, your address or your opinion."] },
      { heading: "Who else sees it", short: "The card company and the coastguard. Nobody else.", body: ["Payments are taken by our card company. They see your card and we never do.", "By law we give the **passenger list** to the coastguard before each sailing. They destroy it when the boat is safely in."] },
      { heading: "How long we have it", short: "Two years, then it goes.", body: ["Bookings are kept for two years, because that is how long the tax office may ask about them. After that they are deleted, and so are the copies."] },
      { heading: "Cookies", short: "One. It remembers your basket.", body: ["There is one cookie on this site and it holds your basket until you leave. There is nothing that follows you anywhere else."] },
      { heading: "What you can ask for", short: "See it, fix it or have it deleted. It costs nothing.", body: ["You can ask for a copy of everything we have about you, ask us to correct it, or ask us to delete it. We answer within a week. If you are not happy with what we say, you can complain to the regulator."] },
    ],
    contact: { text: "Anything here that does not make sense?", label: "Write to the harbour office", href: "mailto:hello@orra.example" },
  } satisfies UI.PolicyProps,
  "footer-horizon": { brand: "Orra Ferries", text: "Four sailings a day, weather allowing. The harbour office is open until the last boat is in.", columns: COLUMNS, legal: "An imaginary company, for this preview." } satisfies UI.FooterHorizonProps,
  "view-hours": {
    headline: "The same window, all day",
    text: "From the cabin at North Holm. Drag across it to see what you would wake up to, and what you would fall asleep to.",
    views: [
      { ...PHOTOS.day, label: "Afternoon", hour: 14 },
      { ...PHOTOS.dusk, label: "Lamps lit", hour: 18.5 },
      { ...PHOTOS.night, label: "Moonrise", hour: 23 },
    ],
  } satisfies UI.ViewHoursProps,
  "photo-rows": {
    headline: "Sent in by passengers",
    text: "A year of crossings, from the people who were looking out of the window.",
    photos: [
      { ...PHOTOS.harbour, width: 1200, height: 900, caption: "Great Orra, a Tuesday. By Priya Anand" },
      { ...PHOTOS.wide, width: 3600, height: 900, caption: "From Kirk Hill, with sheep. By Aled Price" },
      { ...PHOTOS.stack, width: 1200, height: 900, caption: "Gull Stack before anyone was up. By Wen Li" },
      { ...PHOTOS.storm, width: 1200, height: 900, caption: "We did not sail that day. By Tomas Vell" },
      { ...PHOTOS.bay, width: 1200, height: 900, caption: "Calf Sands from the cliff path. By Isla Renwick" },
      { ...PHOTOS.ferry, width: 1200, height: 900, caption: "The 21:45, on time. By Joss Harker" },
      { ...PHOTOS.winter, width: 1200, height: 900, caption: "New Year at North Holm. By Priya Anand" },
    ],
  } satisfies UI.PhotoRowsProps,
  panorama: {
    headline: "From the top of Kirk Hill",
    text: "Twenty minutes up from the quay. On a clear day you can see everywhere we go.",
    image: { ...PHOTOS.wide, width: 3600, height: 900 },
    spots: [
      { label: "The Old Light", note: "Lit in 1871", at: [0.1305, 0.19] },
      { label: "Gull Stack", note: "Puffins until July", at: [0.336, 0.3] },
      { label: "The Calf", note: "Twenty minutes by boat", at: [0.457, 0.47] },
      { label: "North Holm", note: "Forty minutes by boat", at: [0.63, 0.395] },
      { label: "Great Orra", note: "You are standing on it", at: [0.93, 0.42] },
    ],
    start: 0.36,
  } satisfies UI.PanoramaProps,
  "photo-table": {
    headline: "Things we kept",
    text: "From a shoebox in the harbour office. Push them about.",
    photos: [
      { ...PHOTOS.harbour, caption: "Quay Street, the year we painted it" },
      { ...PHOTOS.winter, caption: "Bea’s cabin, snowed in" },
      { ...PHOTOS.bay, caption: "Calf Sands, August" },
      { ...PHOTOS.storm, caption: "Why we cancel sailings" },
      { ...PHOTOS.lighthouse, caption: "The Old Light, last night lit by hand" },
      { ...PHOTOS.ferry, caption: "The Maud, her first evening" },
    ],
  } satisfies UI.PhotoTableProps,
  "guest-book": {
    headline: "From the visitors’ book",
    text: "It lives on the shelf by the door of the harbour office. There is always a pen.",
    entries: [
      { text: "We came for two nights and stayed for five. The soup is as good as they say and the dog has asked to live here.", name: "Isla and Rob", place: "Leeds", date: "2026-08-14", hand: "Caveat" },
      { text: "Saw a whale. Nobody believed me until the captain came down and said she had seen it too.", name: "Kofi, aged 8", place: "Cardiff", date: "2026-08-20", hand: "Permanent Marker" },
      { text: "My grandfather kept the Old Light for thirty one years. Thank you for letting me climb it.", name: "Maren Vell", place: "Bergen", date: "2026-09-02", hand: "Homemade Apple" },
      { text: "Rained every day. Would not change a thing.", name: "The Anand family", place: "Leicester", date: "2026-10-27", hand: "Reenie Beanie" },
      { text: "Missed the last boat on purpose.", name: "J. and T.", place: "The Calf", date: "2026-12-31", hand: "Nothing You Could Do" },
    ],
  } satisfies UI.GuestBookProps,
  "case-study": {
    headline: "Who else is on board",
    cases: [
      { client: "Holm Bakery", result: "Bread on three islands by breakfast.", image: PHOTOS.harbour, figures: [{ value: "340", label: "loaves on every 06:20" }, { value: "4 years", label: "without a broken one" }], quote: { text: "We used to shut when the weather turned. Now we ring Bea, and she tells us which boat to aim for.", name: "Joss Harker", role: "Holm Bakery" }, link: { label: "How the morning boat works", href: "#bakery" } },
      { client: "Calf Seal Trust", result: "Six hundred volunteers, and not one of them late.", image: PHOTOS.bay, figures: [{ value: "612", label: "people carried last summer" }, { value: "91", label: "pups counted" }], quote: { text: "They put on an extra boat for the count and would not let us pay for it.", name: "Aled Price", role: "Warden" }, link: { label: "Join the next count", href: "#seals" } },
      { client: "The Old Light", result: "A lighthouse that was closing is full until October.", image: PHOTOS.lighthouse, figures: [{ value: "3×", label: "more visitors in a year" }, { value: "£48k", label: "raised for the new lamp" }], quote: { text: "One ticket for the boat and the stairs. That was the whole idea, and it saved us.", name: "Maren Vell", role: "Keeper" } },
    ],
  } satisfies UI.CaseStudyProps,
  "proof-bar": {
    items: [
      { value: "4.8", stars: 4.8, label: "from 2,140 passengers", href: "#reviews" },
      { value: "98.6%", label: "of sailings left on time" },
      { value: "Since 1998", label: "run by the same family" },
      { value: "Step-free", label: "on every boat and quay" },
    ],
  } satisfies UI.ProofBarProps,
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
  "route-steps": {},
  estimate: {},
  enquiry: {},
  "event-list": {},
  countdown: { tinted: true },
  journal: {},
  "product-grid": {},
  product: {},
  wheel: { headline: "Where the boats go", intro: "Seven stops, all reachable in a day.", bleed: true },
  "film-strip": { headline: "A year on the boats" },
  drift: { bleed: true },
  blinds: {},
  "carousel-ring": { headline: "Postcards from the crew", bleed: true },
  "review-summary": { headline: "What passengers say" },
  areas: {},
  "plan-table": { headline: "Which ticket is yours?" },
  goal: {},
  "feature-accordion": {},
  "front-page": {},
  "faq-chat": {},
  schedule: {},
  "shop-look": {},
  letter: {},
  "view-hours": {},
  "photo-rows": {},
  "photo-table": {},
  "guest-book": {},
  "case-study": {},
  "proof-bar": {},
};

/** One section of a page: which component, its content, and the spacing and heading around it. */
export interface Section {
  block: string;
  props: Record<string, unknown>;
  section?: Record<string, unknown>;
}
export const sample = (name: string) => (SAMPLES as Record<string, Record<string, unknown>>)[name];
