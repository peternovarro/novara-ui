# Contributing

Novara UI is a public source library. Components should stay copy-pasteable.

1. Keep each primitive readable without the private Novara monorepo.
2. Read design values from `--novara-*` variables. Do not hard-code brand colours in a component.
3. Preserve keyboard access, labels, and announced errors.
4. Add or update a test when behaviour changes.
5. Keep the CSS in the component file, under one `<style href="nv-name" precedence="novara">`, with every class prefixed `nv-`.
6. Respect `prefers-reduced-motion`, and stop canvas work when the component is off screen.
7. Test on a phone. Pointer effects need a touch version, nothing may scroll the page sideways at 360 pixels, and pressing a button must not move it.
8. Add new items to `registry.json`, with the family they belong to as the first category. Families are listed in `lib/catalogue.ts`.
9. Explain every prop with a comment above it. The props table is read from the source. Notes and examples go in `lib/docs.ts`, and a live demo in `app/demos.tsx`.
10. A website section takes plain data only, so it can be saved as a recipe. Give it sample content in `lib/samples.ts` and it appears in the page builder by itself. Measure with `cqw` and container queries, and use `var(--novara-gutter, 1.25rem)` at the sides.

The tests fail if an item has no demo, no docs, an unexplained prop or a missing dependency. Run `npm run registry` after changing `registry.json`.

## Adding a font

1. Add a line to `fonts/list.mjs` with its Fontsource id and a sentence about how it looks. Check the sentence against the letters, not from memory.
2. Run `npm run fonts`. It needs the internet. It fetches the credit, the licence and the files, and writes everything else. It stops if the licence is not an open one, or if it cannot prove who made the font. If the proof is on the maker's own page, add that page to `MAKERS`.
3. A font whose download says "personal use" does not belong here, however good it is.
4. A pair needs a sample business in `lib/pair-samples.ts`. The second font of a pair must be comfortable in a paragraph.

Do not edit `fonts.json`, `pairs.json`, `public/fonts` or `src/styles/type` by hand. No colour fonts for now: Safari does not support the format they use, so they fail on an iPhone.

Open an issue before a large new block. Industry kits and client-specific sections stay out of this repo.
