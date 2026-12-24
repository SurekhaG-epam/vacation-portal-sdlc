---
paths: ["**/src/**/*.ts", "**/src/**/*.tsx"]
---
# React + TypeScript

- Typed props, semantic HTML, reusable components; no `any` without justification.
- Fixture data (e.g. `src/data/dashboardFixture.ts`) is immutable: use `as const` / `readonly`, never mutate.
- Accessible by default: roles, labels, accessible names; never rely on color alone for meaning.
- Client env vars must be `VITE_`-prefixed and read via `import.meta.env`; no secrets.
- Keep `vite.config` aliases and `tsconfig` `paths` in sync; avoid mixing default and named exports.
