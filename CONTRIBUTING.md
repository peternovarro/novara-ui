# Contributing

Novara UI is a public source library. Components should stay copy-pasteable.

1. Keep each primitive readable without the private Novara monorepo.
2. Read design values from `--novara-*` variables. Do not hard-code brand colours in a component.
3. Preserve keyboard access, labels, and announced errors.
4. Add or update a test when behaviour changes.
5. Add new items to `registry.json` so the shadcn CLI can install them.

Open an issue before a large new block. Industry kits and client-specific sections stay out of this repo.
