# Novara UI

187 open-source React components, from a single toast to a whole footer. Copy the source into your project. You own the files.

[See them all working](https://ui.novarastudios.co.uk), or [put a page together](https://ui.novarastudios.co.uk/builder) in the browser and take the code. There are [148 free fonts](https://ui.novarastudios.co.uk/fonts) to go with them.

## Install

You need a React 19 project with the [shadcn CLI](https://ui.shadcn.com/docs/cli).

```bash
npx shadcn@latest add peternovarro/novara-ui/theme
npx shadcn@latest add peternovarro/novara-ui/hero-split
```

Then import the theme once:

```ts
import "./novara.css";
```

List every item:

```bash
npx shadcn@latest list peternovarro/novara-ui
```

## What's included

| Website sections | |
| --- | --- |
| Navigation | Mega menu, Island nav, Overlay menu, Dock, Breadcrumbs, Pagination, Nav bar, Contents, Tab bar, Side nav |
| Banners and notices | Announcement bar, Cookie consent, Marquee, Offline notice, Offer bar, Service status |
| Heroes | Hero, Split hero, Reel hero, Aperture hero, Letters hero, Mosaic hero, Form hero |
| Features | Bento grid, Scrolling story, Timeline, Route steps, Feature accordion |
| Carousels | Carousel, Coverflow, Card stack, Stories, Wheel carousel, Film strip, Drift carousel, Blinds, Carousel ring |
| Galleries | Lightbox, Image accordion, Compare, Loupe, View through the day, Photo rows, Panorama, Photo table |
| Testimonials and logos | Quote spotlight, Quote wall, Logo wall, Review summary, Guest book, Case studies, Proof bar |
| Numbers and people | Stat band, Team grid, Goal, Letter |
| Pricing | Pricing, Price list, Estimate, Plan table |
| Shop | Product grid, Product, Basket, Shop the picture |
| Contact and booking | Booking, Contact form, Opening hours, Newsletter, Enquiry, Areas covered |
| Events and dates | Event list, Countdown, Schedule, Month of events, Seat picker |
| News and articles | Journal, Article, Front page, Read aloud, Archive |
| FAQs | FAQ, Searchable FAQ, FAQ chat, Question pane, Was it helpful? |
| Calls to action | Lighthouse call to action, Photo call to action, Call bar, Moving words |
| Footers | Footer, Giant footer, Reveal footer, Horizon footer |
| Whole pages | Not found, Sign in, Coming soon, Policy page |

| Components | |
| --- | --- |
| Buttons | Button, Hold button, Slide to confirm, Ink button, Copy button |
| Cards | Card, Tilt card, Flip card, Tear-off ticket, Scratch card |
| Forms | Input, Select, Textarea, Switch, Checkbox, Radio cards, One-time code, Range slider, Stepper, Rating, File drop, Calendar, Date picker, Date range, Combobox, Tags input, Segmented control, Password field, Slider, Swatches, Signature, Inline edit |
| Toasts and notifications | Toast, Toast stack, Toast island, Undo toast, Receipt toast, Task tray, Notification bell |
| Overlays | Dialog, Sheet, Menu, Command menu, Tooltip, Popover, Hover card, Guided tour |
| Tables, tabs and boards | Tabs, Table, Badge, Activity feed, Board |
| Charts and figures | Chart frame, Line chart, Bar chart, Sparkline, Stat card, Share bar, Calendar heat |
| Loading | Progress, Skeleton, Tide loader, Picture, Wait steps, Page progress, Load more |
| Theme and layout | Theme, Section, Icon |

| Effects | |
| --- | --- |
| Text | Split flap, Odometer, Text reveal, Weight wave, Marker, Scroll highlight, Typewriter, Scramble, Redact |
| Backgrounds | Contour field, Caustics, Dot field, Mist, Snow, Night sky, Meadow, Drafting paper |
| Photos | Rain on glass, Develop, Lantern, Halftone, Reflection |

Components carry their own CSS through React's `<style href precedence>`, so there is no Tailwind setup, no stylesheet to import per component and no animation library. They work with a finger and from the keyboard, and calm down when the visitor asks for reduced motion.

## Build a page

Sections take plain data: words, links and pictures. Put the ones that need a heading and space around them inside `Section`, and everything lines up.

```tsx
<HeroSplit headline="Three islands, one ticket, no rush." image={{ src: "/harbour.webp", alt: "Boats in the harbour" }} />
<Section headline="Places worth the crossing">
  <Carousel label="Places" items={places} />
</Section>
```

The [page builder](https://ui.novarastudios.co.uk/builder) writes this for you. It also gives you the page as a recipe, a JSON file any generator can read:

```json
{ "library": "novara-ui", "version": 1, "draft": true, "sections": [{ "block": "carousel", "props": { "label": "Places" }, "section": { "headline": "Places worth the crossing" } }] }
```

`draft` is there because the page may still hold our sample words and invented customers. Take it out when the words are yours.

Contact, booking and newsletter forms need `onSend`, `onBook`, `onSubscribe` or an `action` address. Until they have one they tell the visitor that nothing was sent.

## Make it yours

Every component reads `--novara-*` CSS variables. Swap the values in `novara.css` to restyle the set. Dark is the default. Put `data-novara-theme="light"` on `<html>` or any section for light.

## Fonts

The theme names two fonts, Josefin Sans and Jura, and does not load them. A font pair does. There are 24, each made for a kind of business, and one command restyles every component:

```bash
npx shadcn@latest add peternovarro/novara-ui/type-table
```

```ts
import "./novara.css";
import "./novara-type.css";
```

`type-table` is Young Serif with Figtree, for restaurants. `type-house` is the pair the theme names. [See them all](https://ui.novarastudios.co.uk/fonts/pairs), or choose one in the page builder, which adds `"fonts": "table"` to the recipe.

A pair sets `--novara-font-display`, `--novara-font-body`, `--novara-weight-display` and `--novara-weight-title`. Set the same four to use fonts of your own. The files come from [Fontsource](https://fontsource.org) packages and are served by your site, so visitors never contact Google.

[The font list](https://ui.novarastudios.co.uk/fonts) has 117 from Google Fonts and 31 from independent makers. Every one names who drew it, links to its home and carries its licence, and all of them may be used for paid work. Got something from DaFont? [Drop the ZIP in](https://ui.novarastudios.co.uk/fonts/try) to see it on a page and read what its licence says. The file stays in your browser.

## Catalogue

The public catalogue is [https://ui.novarastudios.co.uk](https://ui.novarastudios.co.uk).

Hosted registry:

```bash
npx shadcn@latest registry add @novara=https://ui.novarastudios.co.uk/r/{name}.json
npx shadcn@latest add @novara/button
```

Local catalogue:

```bash
npm install
npm run dev
```

Open [http://localhost:3030](http://localhost:3030).

## Develop

```bash
npm install
npm test
npm run typecheck
npm run build
```

## License

MIT. See [LICENSE](LICENSE). The demo pictures in `public/demo` were drawn in code for this project and are covered too. The fonts in `public/fonts` are not ours: each belongs to the people named in `fonts.json`, under the licence in `public/fonts/licences`. The stars in Night sky are from the Yale Bright Star Catalogue, 5th edition, by Dorrit Hoffleit and Wayne H. Warren Jr. The Novara name and logo are not.
