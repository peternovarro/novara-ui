import { PHOTOS } from "./samples";

export interface PairSample {
  headline: string;
  text: string;
  button?: string;
  /** Short lines with something on the right, such as a price or a time. */
  list?: [string, string][];
  photo?: { src: string; alt: string };
  theme?: "light" | "dark";
  wide?: boolean;
  /** Evens out fonts that run very wide or very narrow. */
  fit?: number;
}

/** Imaginary businesses, one for each pair, in the order the pairs page shows them. Narrow ones come in twos so the grid has no holes. */
export const PAIR_SAMPLES: Record<string, PairSample> = {
  table: { headline: "Sunday lunch, all afternoon", text: "One sitting, one long table and whatever came in from the market.", list: [["Roast chicken, bread sauce", "£19"], ["Leeks and brown butter", "£8"], ["Quince tart", "£7"]], theme: "light", wide: true },
  maison: { headline: "One ring at a time", text: "Made to order in eleven weeks. By appointment only.", button: "Book a visit", theme: "light", fit: 1.05 },
  salon: { headline: "An hour with nobody asking for anything", text: "Facials, brows and quiet, up the stairs beside the florist.", list: [["Slow facial", "75 min"], ["Brow shape", "25 min"]], theme: "light", fit: 1.05 },
  chambers: { headline: "Wills, trusts and difficult conversations", text: "The first half hour is free. After that you will know what it costs before we start.", button: "Arrange a call", theme: "light", fit: 0.85 },
  toolbox: { headline: "Boiler down? We are up.", text: "Out before nine if you ring before seven. No call-out charge in town.", button: "Ring the van", theme: "dark", fit: 1.25 },
  terrace: { headline: "Saturday. Three o’clock. Be loud.", text: "Under-elevens play first and get in free.", photo: PHOTOS.day, theme: "dark", wide: true, fit: 1.1 },
  mentor: { headline: "Get better at the hard part", text: "Six weeks, eight people and one honest conversation a week.", button: "See the next dates", theme: "light" },
  studio: { headline: "Odd by design", text: "Identities for food, places and books.", theme: "dark", fit: 0.95 },
  gallery: { headline: "Weather, 1998 to now", text: "Forty photographs of the same bay. Open until dusk.", photo: PHOTOS.bay, theme: "dark" },
  clinic: { headline: "See someone this week", text: "Physiotherapy and sports injuries, with step-free access and parking outside.", list: [["First visit", "45 min"], ["Follow-up", "30 min"]], theme: "light" },
  keys: { headline: "The house with the blue door", text: "Three bedrooms, a walled garden and a view of the harbour.", photo: PHOTOS.harbour, theme: "dark", wide: true },
  vows: { headline: "Ottilie & James", text: "Request the pleasure of your company on the ninth of May, at four in the afternoon.", theme: "light", fit: 1.35 },
  barber: { headline: "Hot towel, straight razor", text: "Walk in, sit down, say very little.", list: [["Cut", "£22"], ["Shave", "£18"], ["Both", "£36"]], theme: "dark", fit: 0.8 },
  matinee: { headline: "Double bill tonight", text: "Doors at seven. The bar opens when the lights go down.", button: "Choose a seat", theme: "dark" },
  seaside: { headline: "Two scoops, no rush", text: "Eleven flavours made this morning. When they are gone, they are gone.", button: "Today’s flavours", theme: "light" },
  launch: { headline: "Payday, minus the panic", text: "Wages, tax and pensions for teams of two to two hundred.", button: "Try it free", theme: "dark", wide: true, fit: 0.72 },
  nursery: { headline: "Muddy knees welcome", text: "Forest mornings for two to five year olds. Spare socks provided.", theme: "light", fit: 0.95 },
  press: { headline: "Ferry held for a late cow", text: "The 08:10 left eleven minutes behind time on Tuesday after a passenger refused to board. She has crossed before, the crew said, and usually enjoys it.", theme: "light", fit: 1.5 },
  arcade: { headline: "One more go", text: "Forty cabinets, no phones, open late.", list: [["All-night pass", "£12"], ["Under-16s", "£6"]], theme: "dark", fit: 1.05 },
  terminal: { headline: "Ship it on a Friday", text: "Every change gets its own copy of production, and a button that puts it back.", button: "Read the docs", theme: "dark", fit: 0.72 },
  encore: { headline: "The Winter Tour", text: "Nine towns, one van. Doors at eight.", photo: PHOTOS.winter, theme: "dark", wide: true, fit: 1.35 },
  milano: { headline: "Chairs worth sitting in", text: "Made in small numbers from ash and patience.", button: "See the workshop", theme: "light" },
  house: { headline: "Websites that behave", text: "Designed, built and looked after by the same two people.", button: "Start a project", theme: "dark" },
  moonrise: { headline: "Stay up with us", text: "Three nights of music in the pines. Bring a coat.", photo: PHOTOS.pines, theme: "dark", wide: true, fit: 0.95 },
};
