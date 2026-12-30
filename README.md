# Novara UI

Open-source React components from Novara. Copy the source into your project. You own the files.

This is Novara's first public library. The internal `novara-library` monorepo stays private.

## Install

You need a React project with the [shadcn CLI](https://ui.shadcn.com/docs/cli).

```bash
npx shadcn@latest add peternovarro/novara-ui/theme
npx shadcn@latest add peternovarro/novara-ui/button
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

| Group | Components |
| --- | --- |
| Signature | Split flap, Hold button, Loupe, Lantern, Redact, Develop, Mist, Stories |
| Motion | Contour field, Odometer, Compare, Marquee |
| Interface | Command menu, Tabs, Dialog, Toast, Tooltip, Switch, Button, Badge, Card, Table |
| Forms | Input, Select, Textarea |
| Blocks | Hero, Pricing, FAQ, Footer |

You need React 19. Components carry their own CSS through React's `<style href precedence>`, so there is no Tailwind setup, no stylesheet to import per component and no animation library.

They work from the keyboard and calm down when the visitor asks for reduced motion.

Every component reads `--novara-*` CSS variables. Swap the values in `novara.css` to restyle the set. Dark is the default. Put `data-novara-theme="light"` on `<html>` or any section for light.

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

MIT. See [LICENSE](LICENSE). The demo pictures in `public/demo` were drawn in code for this project and are covered too. The Novara name and logo are not.
