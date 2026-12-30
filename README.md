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

Primitives: Button, Badge, Card, Input, Textarea, Select, Dialog, Table, Toast.

Blocks: Hero, FAQ, Footer.

Every component reads `--novara-*` CSS variables. Swap the values in `novara.css` to restyle the set.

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

MIT. See [LICENSE](LICENSE).
