---
name: react-code-development
description: Apply the standards for writing and reviewing React components, hooks, state, forms, dates, types, tests and accessibility in the Vacation Portal. Use when planning, implementing or reviewing React code, designing a component or form, writing component tests, or checking a diff against the project's React conventions.
---

# React Code Development

**Owner agents:** `impl-plan-executor` (Stage 4b) writes the code to these standards. `impl-plan-generator` (Stage 4a) plans tasks around them, and `peer-code-reviewer` (Stage 5a) reviews against them.
Upstream: [agentic-sdlc](../agentic-sdlc/SKILL.md). Related: [react-vite-dev](../react-vite-dev/SKILL.md), [code-verification](../code-verification/SKILL.md).

## When to use
React code in the Vacation Portal is being planned, written or reviewed. Use it before adding a component, hook, form or test, and when judging whether a diff follows the repo's conventions.

## Inputs
- `../Vacation Portal/` — the existing components, styling approach, data fetching and state library.
- `work/<TICKET>/architecture.md` and `work/<TICKET>/impl-plan.md` — the approved design and tasks.
- The acceptance criteria in `work/<TICKET>/requirements.md`.

## Procedure
1. **Match existing patterns.** Follow the repo's component layout, styling approach, data fetching and state library before adding anything new.
2. **Components and hooks.** Use function components and hooks only. Keep components small, lift state only as far as needed, and derive values instead of syncing them in effects.
3. **Effects.** Give effects complete dependency arrays and clean up subscriptions. Do no data fetching without cancellation or handling of stale responses.
4. **Forms.**
   - controlled inputs
   - validate on submit and blur
   - accessible labels and error messages (`aria-describedby`)
   - disabled and loading states on submit
5. **Dates.** Use one date library consistently, store ISO/UTC, treat leave ranges as inclusive, and be explicit about weekends and holidays.
6. **Types.** No `any`. Model API responses and leave statuses as union types.
7. **Tests.** Use Testing Library, query by role or label, and test behaviour rather than implementation. Cover loading, error, empty and permission-denied states.
8. **Accessibility.** Use semantic elements, keep everything keyboard operable, and keep focus visible.

## Output
Code on the feature branch that follows the steps above, with tests alongside. When reviewing, report deviations by file and line, for example:

```markdown
- src/components/RequestForm.tsx:42 — `any` used for the API response; model it as a union type.
```

## Quality gates
- No `any` and no unmanaged effect (missing dependencies, no cleanup, no stale-response handling).
- Forms have labels, `aria-describedby` error messages and loading states.
- Tests query by role or label and cover loading, error, empty and permission-denied states.
- Date handling is consistent, with leave ranges inclusive.
- New code matches the repo's existing patterns instead of introducing a second approach.

## Project rules
- **Follow the repo before introducing anything new.**
- Derive values instead of syncing them in effects.
- Accessibility is part of done, not a follow-up.
