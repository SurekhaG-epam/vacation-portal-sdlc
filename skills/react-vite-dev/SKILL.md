---
name: react-vite-dev
description: Work with the React and Vite toolchain in the Vacation Portal, covering the dev server, build, env vars, path aliases, testing setup and common pitfalls. Use when designing or running the project setup, adding config or env vars, debugging dev-server, build or import problems, or choosing how to run and verify the app locally.
---

# React + Vite Development

**Owner agents:** `system-architecture-designer` (Stage 2) designs within the existing toolchain. `impl-plan-executor` (Stage 4b) runs the dev and build commands while implementing, and `comprehensive-verifier` (Stage 6) uses them to verify the running app.
Upstream: [agentic-sdlc](../agentic-sdlc/SKILL.md). Related: [react-code-development](../react-code-development/SKILL.md), [code-verification](../code-verification/SKILL.md).

## When to use
A task touches how the Vacation Portal is configured, built or run: config files, scripts, environment variables, aliases or test setup. Also use it when the dev server or build misbehaves and the cause is likely a known Vite pitfall.

## Inputs
- `../Vacation Portal/vite.config.*`, `tsconfig*.json` and `package.json`.
- The repo's test setup file and mocks.

## Procedure
1. **Inspect first.** Read `vite.config.*`, `tsconfig*.json` and `package.json`, and follow what exists rather than imposing structure.
2. **Use the normal commands:** `dev` (HMR server), `build`, `preview`, plus the repo's `test` and `lint` scripts.
3. **Handle env vars safely.** Variables exposed to the client must be prefixed `VITE_` and read via `import.meta.env`. Never put secrets there.
4. **Keep aliases in sync.** Path aliases live in both `vite.config` (`resolve.alias`) and `tsconfig` (`paths`).
5. **Reuse the test setup.** Tests are usually Vitest + Testing Library; reuse the repo's setup file and mocks.
6. **Watch for the known pitfalls:**
   - stale HMR state after hook-order changes
   - case-sensitive imports on CI
   - mixing default and named exports
   - large unsplit bundles (use dynamic `import()` for routes)

## Output
Config or script changes that follow the repo's existing setup, and the commands actually used. For example:

```markdown
| Task | Command | Result |
|---|---|---|
| Dev server | `npm run dev` | starts with HMR |
| Production build | `npm run build` | succeeds |
```

## Quality gates
- Only scripts defined in `package.json` are used.
- No secret is exposed through a `VITE_` variable.
- Aliases match in `vite.config` and `tsconfig`.
- Imports are case-correct and the build passes.

## Project rules
- **Follow the existing config; do not restructure it.**
- Anything that reaches the browser bundle is public.
- Report which commands were run; do not assume the dev server or build works.
