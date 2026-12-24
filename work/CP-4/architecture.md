# CP-4 Architecture (Stage 2)

Input: `work/CP-4/requirements.md` (approved by the human). Open questions OQ-1..OQ-8 were decided on 2026-12-24 by the human response "Accept all defaults" (see Policy Decisions, "Decided by human").
Product repo inspected read-only: `../Vacation Portal/`. Nothing was changed there.

## Context

CP-4 is a static UI validation of the dashboard overview: four nav tabs, the `+ Add request` button, three leave cards with a value and a circular indicator, the `My requests` heading and a filter bar with count badges (FR-1..FR-8, NFR-1..NFR-3).

The product repo already implements this scope. Inspection found:

| Area | Existing file | State |
|---|---|---|
| Page composition | `src/App.tsx` | Renders header with `nav[aria-label="Primary navigation"]` (4 buttons, `Dashboard` has `aria-current="page"` and class `active`), `+ Add request` button in the same `header.topbar`, overview section, `h1` "My requests", filter group |
| Data | `src/data/dashboardFixture.ts` | Typed static fixture: 3 leave cards (`32.1d`, `0h`, `3d of 6d`) and 3 request categories (10, 1, 3) |
| Card | `src/components/LeaveBalanceCard.tsx` | `article[aria-label=title]` with `h2`, value, `ProgressRing` |
| Ring | `src/components/ProgressRing.tsx` | CSS-only decorative ring, `role="img"` with aria-label; no fill proportion is computed |
| Styles | `src/styles.css` | Flex header with `justify-content: space-between`; 3-column grid; single breakpoint at 800px |
| Unit tests | `src/App.test.tsx` | 3 Vitest + Testing Library tests covering labels, tab order, active tab, add-button placement, cards, rings, heading, pills and badges |
| E2E | `e2e/dashboard.spec.js` | Playwright happy path (labels, order, geometry of the add button, cards, pills) plus a 390px viewport smoke test; `playwright.config.js` starts `npm run dev` on 127.0.0.1:4173 |
| Tooling | `package.json`, `vite.config.js`, `tsconfig.json` | React 19, Vite, Vitest (jsdom), Playwright, `tsc --noEmit`; no ESLint or Prettier |

Conclusion: no rebuild. The design is "describe existing structure, confirm it satisfies the ACs, and close any verification gaps". No backend, persistence or integration exists or is introduced. The architect did not run the tests; whether they currently pass is for Stage 4+ to report with actual command output.

Assumptions:
- A-1 (now decided, OQ-7): The target of validation is this local Vacation Portal app, not the reference EPAM URL (see Policy Decisions).
- A-2: The Jira text supplied by the caller is accurate; no Jira or reference-portal read was performed in this stage.
- A-3: Existing code style (single quotes, no semicolons in `src/`) differs from the workspace CLAUDE.md note (double quotes, semicolons). The rule "follow the formatting already present in the file you edit" is applied, so any edit stays in single-quote, no-semicolon style.

## Components

### Hierarchy

```mermaid
graph TD
  main["main.tsx (createRoot)"] --> App["App.tsx (main.portal)"]
  App --> Header["header.topbar"]
  Header --> Nav["nav 'Primary navigation' (4 tab buttons)"]
  Header --> Add["button '+ Add request'"]
  App --> Overview["section.dashboard-overview"]
  Overview --> Card["LeaveBalanceCard x3 (article)"]
  Card --> Ring["ProgressRing (role=img)"]
  App --> Requests["section.requests-section"]
  Requests --> H1["h1 'My requests'"]
  Requests --> Filters["div role=group 'Request category filters' (3 pill buttons with .badge)"]
  Fixture["data/dashboardFixture.ts"] -.-> Overview
  Fixture -.-> Filters
```

### Routing

There is none and none is needed. The app is a single view mounted by `main.tsx`; tabs are inert buttons (NFR-1 and the Out of Scope list exclude tab switching). No router dependency is to be added. `Dashboard` is hard-coded as the active tab in `App.tsx` (the `tabs` constant plus `tab === 'Dashboard'`).

### Responsibilities

- `App.tsx`: layout composition, the tab list constant, the active-tab marker, the add button, the filter pills. Reads only from the fixture.
- `LeaveBalanceCard.tsx`: presentational; title, value, ring. Props `title`, `value`, `progressLabel`.
- `ProgressRing.tsx`: presentational circular graphic with an accessible name. Currently a fixed-look ring.
- `dashboardFixture.ts`: the single source of expected labels and values; typed with `LeaveCardFixture` and `RequestCategoryFixture`.
- `styles.css`: layout (header right alignment, grid, 800px breakpoint) and visuals.

### Changes needed

Production code: none. The human decided OQ-5 (static decorative ring, no `percent` prop, no fixture changes) and OQ-1 (exactly three pills), so no `ProgressRing`, fixture or component change is planned. A "no production change" outcome is acceptable.

Verification gaps (test-only additions approved for Stage 4, in the existing test files):
- G-1: Unit test asserting `h2` card titles by exact text and DOM order (current tests rely on `aria-label`, which would pass even if the visible `h2` text drifted).
- G-2: Unit test asserting each card contains exactly one ring and each pill contains a label span and a badge span (partly present; make explicit for AC-3/AC-4).
- G-3: Test that the visible tab/pill text matches the fixture (guards NFR-3 casing, e.g. `Regular vacation`).
- G-4: Playwright desktop assertion that the three cards are on one row (grid), since AC-7 says everything is visible together.

Review hardening (test-only, from `architecture-review.md`):
- F-1: covered by G-1 (visible `h2` text and order).
- F-2: Playwright assertion that each ring's bounding box is nonzero and square (shape proxy; no fill proportion).
- F-3: covered by G-4; the narrow-viewport check stays "visible, no horizontal overflow" (OQ-8).
- F-4: before `npm run test:e2e`, confirm port 4173 is free and report it (see R-F).

## Data Model

Static, in-memory, compile-time data. No fetch, storage or state.

```mermaid
flowchart LR
  F["dashboardFixture (typed const)"] -->|leaveCards| App
  F -->|requestCategories| App
  T["tabs constant in App.tsx"] --> App
  App -->|"title, value, progressLabel"| LBC[LeaveBalanceCard]
  LBC -->|label| PR[ProgressRing]
  App -->|"label, count"| Pills[Filter pill buttons]
```

Types:
- `LeaveCardFixture { id, title, value, progressLabel }` - `value` is a preformatted string (`32.1d`, `0h`, `3d of 6d`), so no formatting logic exists to test.
- `RequestCategoryFixture { label, count }`.
- Pill accessible name is the concatenation `label + " " + count`, which unit and e2e tests depend on.

## Policy Decisions

### Technology choices
- Reuse the existing stack only: React 19, TypeScript strict, Vite, Vitest + Testing Library, Playwright. No new dependencies, no router, no state library, no chart library (the ring stays CSS-only).
- Keep the fixture as the source of truth for values; do not add an API layer (no backend behavior is specified).
- Lint gate is `npm run typecheck`; do not add ESLint or Prettier.

### Security boundary
- No network calls, auth, user input or persistent storage in scope. Data is hard-coded; React escapes text by default. Do not add `dangerouslySetInnerHTML`. The reference EPAM URL must not be scraped or used from automated tests (internal portal, R-4).

### Accessibility boundary
- Keep the semantics already present: `nav` with label, `aria-current="page"` on the active tab, `article` with `aria-label`, `role="img"` rings with labels, `role="group"` for filters, visible `:focus-visible` outlines, single `h1`.
- Not in scope: keyboard behavior of non-functional tabs and pills, screen-reader live regions, contrast audit.

### Decided by human

Decided on 2026-12-24 by the human response "Accept all defaults" (the reviewer's recommended defaults).

| OQ | Design impact | Decision |
|---|---|---|
| OQ-1 "etc." pills | Fixture content | Exactly the three listed pills (All requests 10, Regular vacation 1, Sick leave 3), matching the current fixture and tests. No `Overtime vacation` pill. |
| OQ-2 "correct styling" | Visual assertions | Structural checks only: tab order, `aria-current="page"` on `Dashboard`, add button right of the tabs in the header. Styling (NFR-2 and the styling part of AC-1) is reported as "not verified", never as passed. No pixel comparison. |
| OQ-3 `3d of 6d` | Fixture value | Keep the current fixture value: Sick leave shows `3d of 6d`. |
| OQ-4 fixed vs example values | Static vs dynamic | Fixed static fixture values (`32.1d`, `0h`, `3d of 6d`); no live data. |
| OQ-5 ring proportion | `ProgressRing` | Decorative static ring; no `percent` prop, no fixture changes, no fill proportion asserted or computed. |
| OQ-6 title casing | Labels | Keep `Regular vacation`, `Overtime vacation`, `Sick leave`. |
| OQ-7 method/environment | Test scope | Validation target is the local app with Vitest and Playwright, not the reference URL. |
| OQ-8 "top right" | Layout test | Desktop: add button at the right end of the header row. At 800px or less the header stacks and the button only needs to be visible with no horizontal page overflow. |
| Plan policy | Stage 4 scope | Stage 4 may add test-only changes (G-1..G-4 and review items F-1..F-4); a "no production change" outcome is acceptable. No production file edits are planned. |

### UNRESOLVED

none

If the human later overturns any decision above (for example, proportional rings or extra pills), the fixture, components and tests must change and this document must be revised and re-approved.

## Risks

- R-A: The decisions rest on the human accepting defaults rather than supplying new facts (no reference screenshot or measurable styling rules); a later reversal would cause rework (mitigation: expectations are isolated in `dashboardFixture.ts` and tests).
- R-B: Styling criteria are unverifiable without the screenshot (OQ-2 decided as "not verified"); a green run does not prove design-standard conformance. Stage 6 must report NFR-2 and the styling part of AC-1 as not verified, not passed (review F-7). The `active` class (visual highlight) is never asserted, only `aria-current`.
- R-C: Existing tests already cover most ACs, so Stage 4 may produce little or no diff; the plan should allow a "no production change, tests only" outcome rather than inventing changes (R-5 in requirements).
- R-D: Tests depend on `aria-label` and on CSS class selectors (`.badge`, `.filter > span:first-child`, `header.topbar`, `article.leave-card`); renaming classes breaks e2e without a behavior change.
- R-E: Playwright geometry checks (add button x/y against header) can be flaky across fonts or viewports; keep thresholds relative as they are now.
- R-F (review F-4): `playwright.config.js` uses `reuseExistingServer: true`, so a stale dev server on port 4173 could make e2e pass against an old tree. Also, e2e runs `npm run dev`, so it does not exercise the built bundle. Mitigation: Stage 4b confirms port 4173 is free before `npm run test:e2e` and reports that; `npm run build` is a separate mandatory gate. The Playwright config is not changed unless the human approves a config change.
- R-G: Installed tool versions in `package.json` (for example TypeScript ^7, Vitest ^5) should be confirmed to resolve in `node_modules` by actually running the commands; this was not verified here.
- R-H: Code style mismatch with CLAUDE.md (A-3) could cause reviewer disagreement; resolved by following the edited file.

## Testing Approach

Layers, all using existing tooling:

1. Unit/component (Vitest + Testing Library, `src/App.test.tsx`): existing 3 tests map to AC-1..AC-6. Add G-1..G-3 (approved, test-only).
2. End-to-end (Playwright, `e2e/dashboard.spec.js`): existing desktop happy path (AC-7, AC-2 geometry) and 390px smoke test. Add G-4 and the square, nonzero ring check (F-2).
3. Static: `npm run typecheck`.
4. Build: `npm run build`.

Traceability to ACs:

| AC | Unit | E2E |
|---|---|---|
| AC-1 | tab count, order, `aria-current` | same, in browser |
| AC-2 | add button in `header.topbar`, after nav | geometry right of last tab and in right half |
| AC-3 | 3 articles, values, 3 rings | cards, rings visible |
| AC-4 | heading, pills, badges | heading, pills, badge text order |
| AC-5 | card values | `toContainText` values |
| AC-6 | pill names and counts | pill names and counts |
| AC-7 | render without interaction | `goto('/')` with no interaction |

Verification commands (run in the product repo, Stage 4b+, on a feature branch): `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e`; report exact outcomes. Manual checks of styling against the reference are excluded by the OQ-2 decision; styling is reported as "not verified".
