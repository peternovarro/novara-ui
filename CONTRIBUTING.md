# Contributing

Novara UI is a public source library. Components should stay copy-pasteable.

1. Keep each primitive readable without the private Novara monorepo.
2. Read design values from `--novara-*` variables. Do not hard-code brand colours in a component.
3. Preserve keyboard access, labels, and announced errors.
4. Add or update a test when behaviour changes.
5. Keep the CSS in the component file, under one `<style href="nv-name" precedence="novara">`, with every class prefixed `nv-`.
6. Respect `prefers-reduced-motion`, and stop canvas work when the component is off screen.
7. Add new items to `registry.json`, a live demo to `app/demos.tsx` and props to `lib/docs.ts`. The tests fail if one is missing.

Open an issue before a large new block. Industry kits and client-specific sections stay out of this repo.
