import registry from "../registry.json";

export interface Family {
  /** Also the address of its page. */
  slug: string;
  label: string;
  about: string;
  group: "sections" | "components" | "effects";
}

export const GROUPS = [
  { value: "sections", label: "Website sections", short: "Sections", about: "Whole pieces of a page. Give them your words and pictures." },
  { value: "components", label: "Components", short: "Components", about: "The working parts inside a page or an app." },
  { value: "effects", label: "Effects", short: "Effects", about: "Type, backgrounds and photographs that move." },
] as const;

export const FAMILIES: Family[] = [
  { slug: "navigation", label: "Navigation", group: "sections", about: "Headers, menus and ways to get around. All of them work with a thumb and a keyboard." },
  { slug: "banners", label: "Banners and notices", group: "sections", about: "Things to say above, below or across the page." },
  { slug: "heroes", label: "Heroes", group: "sections", about: "The first screen, and the reason to keep reading." },
  { slug: "features", label: "Features", group: "sections", about: "Show what it does, how it works or how it happened." },
  { slug: "carousels", label: "Carousels", group: "sections", about: "Rows and piles to swipe through, built on native scrolling." },
  { slug: "galleries", label: "Galleries", group: "sections", about: "Photographs to open, compare and look into." },
  { slug: "testimonials", label: "Testimonials and logos", group: "sections", about: "Other people saying it for you." },
  { slug: "about", label: "Numbers and people", group: "sections", about: "How much, how many, and who." },
  { slug: "pricing", label: "Pricing", group: "sections", about: "Plans for subscriptions, and lists for menus, treatments and rates." },
  { slug: "shop", label: "Shop", group: "sections", about: "Shelves, a product page and a basket that remembers." },
  { slug: "contact", label: "Contact and booking", group: "sections", about: "Forms that check themselves, a diary to book from and hours that know the time." },
  { slug: "events", label: "Events and dates", group: "sections", about: "What is on, and how long there is to wait." },
  { slug: "journal", label: "News and articles", group: "sections", about: "A list of things to read, and somewhere comfortable to read them." },
  { slug: "faqs", label: "FAQs", group: "sections", about: "Answers for six questions or sixty." },
  { slug: "calls-to-action", label: "Calls to action", group: "sections", about: "The last push before the footer." },
  { slug: "footers", label: "Footers", group: "sections", about: "How the page ends." },
  { slug: "pages", label: "Whole pages", group: "sections", about: "The pages every site needs and nobody enjoys making." },
  { slug: "buttons", label: "Buttons", group: "components", about: "From an everyday button to ones that need holding or sliding." },
  { slug: "cards", label: "Cards", group: "components", about: "Surfaces that lean, turn over and tear." },
  { slug: "forms", label: "Forms", group: "components", about: "Fields with labels, help text and errors already wired up." },
  { slug: "toasts", label: "Toasts and notifications", group: "components", about: "Say that something happened, show how it is going, or let them take it back." },
  { slug: "overlays", label: "Overlays", group: "components", about: "Dialogs, sheets, menus and hints, with focus handled." },
  { slug: "data", label: "Tables, tabs and boards", group: "components", about: "For showing records, moving them along and switching between views of them." },
  { slug: "charts", label: "Charts and figures", group: "components", about: "Figures drawn to be read at a glance, by touch, by keyboard or as a table." },
  { slug: "loading", label: "Loading", group: "components", about: "Something honest to look at while they wait." },
  { slug: "foundation", label: "Theme and layout", group: "components", about: "The values and spacing everything else is built on." },
  { slug: "text", label: "Text effects", group: "effects", about: "Headings, numbers and paragraphs that arrive with some character." },
  { slug: "backgrounds", label: "Backgrounds", group: "effects", about: "Living surfaces that pause when nobody can see them." },
  { slug: "photos", label: "Photo effects", group: "effects", about: "Rain, darkroom and lantern light over any photograph." },
];

export interface CatalogueItem {
  name: string;
  title: string;
  description: string;
  family: string;
  files: string[];
}

/** Font pairs are installed the same way but have pages of their own, in lib/fonts.ts. */
export const ITEMS: CatalogueItem[] = registry.items.filter((item) => item.categories[0] !== "fonts").map((item) => ({
  name: item.name,
  title: item.title,
  description: item.description,
  family: item.categories[0]!,
  files: item.files.map((file) => file.path),
}));

export const inFamily = (slug: string) => ITEMS.filter((item) => item.family === slug);
export const familyOf = (item: CatalogueItem) => FAMILIES.find((family) => family.slug === item.family);
export const isSection = (item: CatalogueItem) => familyOf(item)?.group === "sections";
/** The theme is a stylesheet, so it is not counted as a component. */
export const COUNT = ITEMS.length - 1;
