# CP-4 Architecture: Vacation Portal Dashboard Overview and Navigation Tab Names Verification

## Context

CP-4 is a static-render UI validation ticket. The Vacation Portal app (read-only, `Vacation Portal/`) already renders the dashboard, so this design records what exists, the gaps against `requirements.md`, and how the requirements will be validated. It does not propose a redesign.

Stack (from `package.json`): React 19, Vite 8, TypeScript, Vitest with jsdom and Testing Library for unit tests, Playwright for e2e (`playwright.config.js`, `e2e/dashboard.spec.js`). Scripts: `npm test`, `npm run test:e2e`, `npm run typecheck`, `npm run build`, `npm run check`. There is no backend, router, or state store.

Existing implementation:
- `src/App.tsx`: a single component. A `<header class="topbar">` holds `<nav aria-label="Primary navigation">` with four `<button>` tabs built from the constant array `['Dashboard','Requests','Balances','Notifications']`. "Dashboard" gets the `active` CSS class. A `+ Add request` button sits in the same header, placed right by flex `space-between`. A `<section aria-label="Dashboard overview">` maps three cards. A `<section>` contains `<h1>My requests</h1>` and a `role="group"` filter bar. Each filter is a button with `aria-label="<label> <count> requests"` containing a label span and a `.badge` span.
- `src/components/LeaveBalanceCard.tsx`: `<article aria-label={title}>` with `<h2>` title, a `.leave-value` paragraph, and a `ProgressRing`.
- `src/components/ProgressRing.tsx`: a `div role="img"` with an `aria-label`, drawn purely with CSS borders (fixed 88px ring, fixed colours).
- `src/data/dashboardFixture.ts`: static data. Cards are Regular vacation `32.1d`, Overtime vacation `0h`, Sick leave `3d of 6d`. Filters are All requests 10, Regular vacation 1, Sick leave 3.
- `src/App.test.tsx` (3 Vitest tests) and `e2e/dashboard.spec.js` (1 Playwright test) assert tab order and text, the Add request button, the three cards with values, ring `img` roles, the My requests heading, the three filter buttons and the badge-bearing accessible names.
- `src/styles.css`: the visual treatment. White rounded top bar, blue active tab (`#1d4ed8` on `#edf4ff`), blue Add request button, three-column card grid, pill filters, and an 800px mobile breakpoint.

Constraints:
- The product repo must not be modified in this stage. Any change belongs to the later implementation stage.
- The reference screenshot and reference portal are not available. Styling parity (FR-2, NFR-1) therefore cannot be verified against a source of truth.
- Requirements Open Questions 1 to 8 are unanswered. The user approved the requirements as-is, so they are handled as assumptions in Policy Decisions.

Gap analysis against requirements:

| Req | Status in current app | Gap |
|---|---|---|
| FR-1 | Met. Exact labels and order, covered by unit and e2e tests. | None. |
| FR-2 / NFR-1 | Cannot be confirmed. Styling is a plausible approximation. | No reference to compare. See P-1. |
| FR-3 | Met for text and top-right position by flex layout. Tests assert presence only. | Position (right of the nav, inside the header) is not asserted by any test. |
| FR-4, FR-5, FR-6 | Met for label, value and ring presence. | The ring is decorative. Its fill does not reflect any value. See P-4. |
| FR-7 | Met. Data is a static import and renders synchronously. | None. |
| FR-8 | Met. | None. |
| FR-9 | Met for the three listed categories. | Whether more categories exist is open. See P-2. |
| NFR-3 | Met for text. | Tests use exact strings. Heading and card title exactness is covered, but filter label text is only checked through the combined `aria-label`. |
| NFR-4 | Mostly met. Rings expose `role="img"` with labels. Badges have labels. | The active tab is not exposed programmatically (no `aria-current`). The filter button `aria-label` overrides visible text ("All requests 10 requests"), which diverges from the visible text "All requests 10". |

## Components

No new modules are required to satisfy the requirements as approved. Existing modules and their responsibilities:

- `App` (`src/App.tsx`): page shell. Owns the tab list, header, Add request button, overview section and My requests section. Interface: no props, default export.
- `LeaveBalanceCard` (`src/components/LeaveBalanceCard.tsx`): presentational card. Props `title`, `value`, `progressLabel`.
- `ProgressRing` (`src/components/ProgressRing.tsx`): presentational ring. Prop `label`. Presentational only, with no fill value.
- `dashboardFixture` (`src/data/dashboardFixture.ts`): the single source of displayed data (cards and filter categories). All expected values in the tests are duplicated literals of this fixture.
- `styles.css`: the sole styling source.

Validation components (existing, to be kept as the verification mechanism):
- Vitest and Testing Library, `src/App.test.tsx`: fast checks for FR-1, FR-3 to FR-9 and NFR-3 and NFR-4 by role and accessible name.
- Playwright, `e2e/dashboard.spec.js`: the AC-5 happy path in a real browser, checking visibility.
- Manual visual check by QA against the reference portal (FR-2, NFR-1), since styling cannot be unit tested without a reference.

Recommended minimal changes for the implementation stage, to be confirmed by the plan reviewer. They are optional hardening, not redesign:
1. Add `aria-current="page"` to the Dashboard tab (supports NFR-4 and open question 5). It is covered by P-5.
2. Add a unit assertion that the Add request button is inside the `header` and follows the `nav` in DOM order, plus a Playwright bounding-box check that its right edge is to the right of the last tab (FR-3, AC-2).
3. Add a unit assertion that the visible text of each filter pill and each badge is exact (for example badge text `10`), independent of `aria-label` (NFR-3).
4. Add a unit assertion that the nav has exactly four buttons and the overview has exactly three cards (already present for cards and tabs). Keep it.
5. Optionally derive the ring fill from data. This is only if P-4 is decided that way. Otherwise leave `ProgressRing` decorative.

## Data Model

There is no persistent data and no migration. The only data is the static in-memory fixture:

- `LeaveCardFixture`: `id: string`, `title: string`, `value: string` (a preformatted display string such as `32.1d`, `0h` or `3d of 6d`), `progressLabel: string` (accessible name of the ring).
- `RequestCategoryFixture`: `label: string`, `count: number`.
- `dashboardFixture`: `{ leaveCards: LeaveCardFixture[]; requestCategories: RequestCategoryFixture[] }`.

Current values: cards `regular` (Regular vacation, 32.1d), `overtime` (Overtime vacation, 0h), `sick` (Sick leave, 3d of 6d). Categories: All requests 10, Regular vacation 1, Sick leave 3.

Observation: `value` is a display string, so there is no numeric field from which progress could be computed. If P-4 is decided to require a data-driven fill, the model would need numeric fields (for example `used`, `total`, `unit`) added in the implementation stage. Today nothing needs that, since balance calculation is out of scope.

## Flows

Render and validation flow for the static dashboard:

```mermaid
sequenceDiagram
    participant U as User / QA
    participant B as Browser
    participant A as App
    participant F as dashboardFixture
    U->>B: open "/" (Vite dev server or preview)
    B->>A: mount App (main.tsx)
    A->>F: import leaveCards, requestCategories (synchronous)
    A-->>B: render header tabs, Add request, 3 cards, My requests, 3 filters
    U->>B: check tab names, cards, button, filter bar (AC-5 steps 2 to 4)
```

Automated validation flow:

```mermaid
flowchart LR
    S[Source change] --> T[npm run typecheck]
    T --> V[npm test: Vitest + Testing Library]
    V --> BLD[npm run build]
    BLD --> E[npm run test:e2e: Playwright happy path]
    E --> M[Manual visual comparison with reference portal: FR-2, NFR-1]
```

There is no asynchronous loading, so there is no loading or error state to design. This satisfies FR-7 and NFR-2.

## Policy Decisions

The requirements' Open Questions were not answered. Each is recorded below as an explicit assumption or as a decision. Nothing here has been silently chosen.

- P-1 Styling reference for "correct styling" (Open Question 1; FR-2, NFR-1): DECIDED (user approved the recommendation). The reference screenshot is inaccessible, so exact colours, fonts and spacing cannot be specified. Options: (a) the user supplies the screenshot or a design spec, and QA compares; (b) accept the current CSS as the baseline and verify only structure and labels; (c) add visual regression snapshots against an approved baseline. Recommendation: (b) for this ticket's automated gate, plus (a) to close FR-2 and NFR-1 by a manual comparison before final sign-off. Until then FR-2 and NFR-1 are reported as "not verifiable".
- P-2 Filter category set (Open Question 2; FR-9): DECIDED (user approved the recommendation). The ticket says "etc." after three examples. Options: (a) exactly the three in the fixture; (b) add further categories such as Overtime vacation with counts supplied by the user. Recommendation: (a) now, and request the full list from the ticket owner. Tests currently assert exactly three pills, so adding categories would require a test update.
- P-3 Are the values fixed or examples (Open Question 3): DECIDED (assumption). The listed values (32.1d, 0h, 3d of 6d, counts 10, 1, 3) are treated as the fixed expected values for this static validation, because Happy Path Step 3 states them without "e.g.". The fixture is the single source and tests assert these literals.
- P-4 Meaning and fill of the progress ring (Open Question 4): DECIDED (user approved the recommendation). Options: (a) keep the ring decorative with a fixed look and an accessible label (current); (b) drive the fill from data (remaining or used over total), which needs numeric fixture fields. Recommendation: (a), because the Out of Scope list excludes calculation of balances, quotas and progress percentages. The ticket only requires that a circular graphic is present.
- P-5 Active tab (Open Question 5): DECIDED (assumption). "Dashboard" is the active tab on this page, matching the current UI and the page's identity. Recommended hardening is to expose it with `aria-current="page"`. Nothing in the ticket forbids it.
- P-6 "+ Add request" label (Open Question 6): DECIDED (assumption). The label is the literal text `+ Add request` (plus sign, one space), as written in the ticket and as asserted by the existing tests. If the reference uses an icon, the ticket owner must say so.
- P-7 Validation environment (Open Question 7): DECIDED (assumption). Validation runs against the local app (Vite dev or preview server per `playwright.config.js`). Comparison with `onehub.epam.com` is visual and manual only. No automated access to the reference portal is assumed, since it requires enterprise sign-in.
- P-8 Heading text (Open Question 8): DECIDED (assumption). The heading text is exactly `My requests`, as in the ticket scope list and as rendered.
- P-9 Data source and security: DECIDED (requirements Out of Scope). No backend, API, authentication or live data. There is no user data or secret handled in this ticket, so there are no security or privacy rules to apply.
- P-10 Responsive behaviour: DECIDED (requirements Out of Scope). Responsive and mobile layout is not validated for this ticket. The existing 800px breakpoint is left as is and untested.
- P-11 Navigation, Add request action and filter behaviour: DECIDED (requirements Out of Scope). These controls are inert buttons for CP-4. No routing or handlers are designed.
- P-12 Accessible name of filter pills: DECIDED (user approved the recommendation). The current `aria-label` ("All requests 10 requests") replaces the visible text ("All requests" plus badge "10"), so screen reader text differs from the visible label. Options: (a) keep it, as current tests rely on it; (b) remove the button `aria-label` so the name derives from visible content ("All requests 10") and update the tests; (c) keep the label but make it start with the visible text, as now. Recommendation: (b), because it aligns the accessible name with the visible text and NFR-3. Choosing (b) changes the test selectors, so the impl plan must update both test files in the same change.

## Requirement Traceability

| Requirement | Component (existing) | Verification |
|---|---|---|
| FR-1 | `App` tabs array and nav | Vitest "exact navigation" test; Playwright `toHaveText` on nav buttons |
| FR-2 | `styles.css` (`.nav-tab`, `.nav-tab.active`) | Manual visual comparison; blocked by P-1 |
| FR-3 | `App` header, `.add-request`, `.topbar` flex | Vitest button presence; proposed position assertions; Playwright visibility |
| FR-4 | `LeaveBalanceCard`, `ProgressRing`, fixture `regular` | Vitest article text plus ring `img` role; Playwright |
| FR-5 | `LeaveBalanceCard`, `ProgressRing`, fixture `overtime` | Same |
| FR-6 | `LeaveBalanceCard`, `ProgressRing`, fixture `sick` | Same |
| FR-7 | Synchronous fixture import in `App` | Vitest renders with no await; Playwright checks after `goto` |
| FR-8 | `App` `h1#my-requests-heading` | Vitest heading role; Playwright |
| FR-9 | `App` filter group, `.badge`, fixture `requestCategories` | Vitest and Playwright button names plus count of 3; blocked in part by P-2 |
| NFR-1 | `styles.css` | Manual; blocked by P-1 |
| NFR-2 | Static fixture, no async | Test design (no waits) |
| NFR-3 | Exact string literals in `App`, fixture and tests | Vitest and Playwright exact-text assertions; proposed visible-text assertions |
| NFR-4 | `ProgressRing` `role="img"`, badge `aria-label`, proposed `aria-current` | Role-based queries in Vitest and Playwright |
| AC-1 | FR-1, FR-2 | Automated for labels and order; manual for styling |
| AC-2 | FR-3 | Automated |
| AC-3 | FR-4 to FR-7 | Automated |
| AC-4 | FR-8, FR-9 | Automated |
| AC-5 | FR-1, 3, 4, 5, 6, 8, 9, NFR-3 | Playwright `CP-4 dashboard happy path` |

## Risks

- R-1 Styling parity cannot be proven. The reference screenshot is unavailable (P-1), so FR-2 and NFR-1 may be signed off without evidence. Mitigation: report them explicitly as unverified and require the user to supply the reference before final sign-off.
- R-2 Test and fixture coupling. Tests duplicate the fixture literals, so a fixture change that is also wrong in the tests will still pass. Mitigation: treat the ticket text as the independent source and keep the literals in the tests.
- R-3 Accessible-name divergence (P-12). The filter `aria-label` differs from the visible text, so a human reading and an automated reader may differ. Changing it requires synchronised test updates.
- R-4 The ring is not data-driven (P-4). A reviewer may read "circular progress indicator" as a meaningful value. Mitigation: record the decision in the PR description.
- R-5 The "etc." in the ticket (P-2) may hide extra filter categories, which would fail a later comparison with the reference.
- R-6 Toolchain versions in `package.json` are very recent (React 19.3, Vite 8, Vitest 5, TypeScript 7). Install or build failures may be environmental. Mitigation: run `npm run check` and `npm run test:e2e` early in the verification stage.
- R-7 Playwright needs a running dev server and installed browsers. Mitigation: rely on `webServer` in `playwright.config.js` if configured, and otherwise document the start command in the impl plan.
- R-8 Scope creep. Navigation, Add request behaviour and filtering are tempting additions but are out of scope (P-11). Mitigation: reviewers reject changes beyond hardening items 1 to 4.
