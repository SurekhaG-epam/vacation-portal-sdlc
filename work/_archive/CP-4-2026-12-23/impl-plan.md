# CP-4 Implementation Plan: Dashboard Overview and Navigation Tab Names Verification

Product repo: `C:\Users\GanamanthiSurekha\OneDrive - EPAM\Desktop\Project\Vacation Portal` (all paths below are relative to it). Inputs: `requirements.md`, `architecture.md`, `architecture-review.md` (verdict APPROVE, condition: finding 1).

Scope: the app already renders the dashboard. This plan makes only the hardening changes from the architecture (items 1 to 4) plus the P-12 accessible-name fix required by the review. Out of scope: routing, click handlers, data-driven ring fill (P-4), extra filter categories (P-2), responsive checks (P-10), CSS changes.

Decisions fixed by this plan:
- `aria-current="page"` IS included (supports NFR-4, P-5, review finding 4). The Dashboard tab gets `aria-current="page"`; the other three tabs get no `aria-current` attribute.
- P-12 option (b) is applied fully: BOTH the button `aria-label` and the badge span `aria-label` are removed. The computed accessible name of each pill must be exactly `All requests 10`, `Regular vacation 1`, `Sick leave 3`.
- A literal space between the label span and badge span is added in the JSX (`{' '}`), so the computed name has a space in every engine. Without it, jsdom (no layout, inline spans) can compute `All requests10`, while Chromium (flex children) computes `All requests 10`. The explicit space makes the name identical in Vitest and Playwright.
- Position check for the Add request button asserts BOTH: its left edge is right of the last tab's right edge, AND its horizontal centre is in the right half of the header bounding box.
- Visible text assertions are kept: the label span text and the badge text (`10`, `1`, `3`) are asserted independently of any accessible name.
- FR-2 and NFR-1 (styling parity) remain "not verifiable" until the reference screenshot is supplied (P-1). No task claims to satisfy them. Stage 6 must report them as UNVERIFIED, and the user must either supply the reference or accept the gap in writing.

## Tasks

- [x] T1 Baseline run (no edits). Run `npm run check` (typecheck, vitest, build) and `npx playwright install chromium` followed by `npm run test:e2e` in the product repo to confirm the 3 unit tests and 1 e2e test pass before changes. Files: none. Satisfies: R-6, R-7 mitigation. Tests: existing suites green. If red for environmental reasons, stop and report.

- [x] T2 Create branch `CP-4-dashboard-validation` from the current default branch of the product repo. Files: none. Satisfies: Branch & Commits.

- [x] T3 Test-first update of unit tests for the new contract. File: `src/App.test.tsx`. Satisfies: FR-1, FR-3, FR-9, NFR-3, NFR-4; AC-1, AC-2, AC-4. Changes:
  - Test "renders exact navigation and action labels": keep the exact four-label order assertion and `toHaveLength(4)` on the nav buttons. Add: Dashboard button `getAttribute('aria-current')` equals `'page'`; the other three buttons have `hasAttribute('aria-current')` false. Add: the `+ Add request` button is contained in `screen.getByRole('banner')` (the `<header>`; note `header` inside `main` has no banner role in some engines, so use `container.querySelector('header.topbar')` and `toContainElement`), and `navigation.compareDocumentPosition(addButton) & Node.DOCUMENT_POSITION_FOLLOWING` is truthy. Geometry is not asserted in jsdom.
  - Test "renders exact overview cards...": unchanged (already exact), keep `getAllByRole('article')` length 3 and the three ring `img` names.
  - Test "renders My requests and exact required filter badges": replace the three `name: '... requests'` queries with exact computed names `'All requests 10'`, `'Regular vacation 1'`, `'Sick leave 3'` (pass string names, which match exactly after whitespace normalisation; for an exact check also assert `computeAccessibleName` from `dom-accessibility-api` is not needed, the Testing Library string match is exact on the full name). Add negative assertions that `queryByRole('button', { name: 'All requests 10 requests' })` is null (proves both aria-labels are gone). Add visible-text assertions per pill: the first `span` text is `All requests` / `Regular vacation` / `Sick leave`, and the `.badge` text is `10` / `1` / `3`. Add `expect(filters.querySelectorAll('[aria-label]')).toHaveLength(0)`. Keep `getAllByRole('button')` length 3.
  - Tests run RED after this task (expected, proves they detect the old markup).

- [x] T4 Implement the markup changes. File: `src/App.tsx` only. Satisfies: NFR-3, NFR-4, P-5, P-12; AC-1, AC-4. Changes:
  - Tab button: add `aria-current={tab === 'Dashboard' ? 'page' : undefined}`.
  - Filter button: delete the `aria-label` prop.
  - Badge span: delete the `aria-label` prop (keep `className="badge"` and `{category.count}`).
  - Insert `{' '}` between the label `<span>` and the badge `<span>`.
  - No change to `src/styles.css`, `src/components/*`, or `src/data/dashboardFixture.ts`. Tests: `npm test` goes GREEN; `npm run typecheck` passes.

- [x] T5 Update the e2e spec in the same change. File: `e2e/dashboard.spec.js`. Satisfies: FR-1, FR-3, FR-9, NFR-3; AC-1, AC-2, AC-4, AC-5. Changes:
  - Keep the existing nav `toHaveText` array and add `toHaveCount(4)` on `navigation.getByRole('button')`.
  - Add `await expect(navigation.getByRole('button', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')`, and for the other three tabs `not.toHaveAttribute('aria-current')`.
  - Position check for `+ Add request`: get `addBox`, `lastTabBox` (`navigation.getByRole('button', { name: 'Notifications' })`) and `headerBox` (`page.locator('header.topbar')`) via `boundingBox()`; assert `addBox.x >= lastTabBox.x + lastTabBox.width` AND `addBox.x + addBox.width / 2 > headerBox.x + headerBox.width / 2`. Also assert `addBox.y` lies within the header's vertical bounds.
  - Replace the three filter name queries with `'All requests 10'`, `'Regular vacation 1'`, `'Sick leave 3'` using `{ name: ..., exact: true }`; add `expect(page.getByRole('button', { name: 'All requests 10 requests' })).toHaveCount(0)`.
  - Add visible text checks scoped to the filter group: each pill `toHaveText('All requests 10')` style is NOT sufficient alone, so also assert `.badge` locators `toHaveText(['10', '1', '3'])` and the label spans (`.filter > span:first-child`) `toHaveText(['All requests', 'Regular vacation', 'Sick leave'])`.
  - Keep the cards, ring `img`, heading and group-count assertions unchanged.

- [x] T6 Full verification run. Commands in the product repo: `npm run check` (typecheck, `vitest run`, `vite build`) then `npm run test:e2e` (Playwright starts `npm run dev -- --host 127.0.0.1 --port 4173` via `webServer`, or reuses it). Files: none. Satisfies: all automated ACs. Gate: all green, no skipped tests. Record test counts (expect 3 unit tests, 1 e2e test) in the PR description.

- [x] T7 Diff review before commit. Confirm only `src/App.tsx`, `src/App.test.tsx`, `e2e/dashboard.spec.js` changed (`git status`, `git diff --stat`), and no `aria-label` remains on `.filter` or `.badge`. Satisfies: R-8 scope control.

- [x] T8 Record carry-forward items for the PR description and Stage 6: (a) FR-2 and NFR-1 UNVERIFIED pending the reference screenshot (P-1), (b) ring is decorative, not data-driven (P-4, R-4), (c) filter set limited to three categories (P-2, R-5), (d) responsive layout untested (P-10). Files: PR description only (no repo file). Satisfies: R-1, review finding 3.

## Test Plan

| AC | Requirements | Unit (Vitest, `src/App.test.tsx`) | e2e (Playwright, `e2e/dashboard.spec.js`) | Manual |
|---|---|---|---|---|
| AC-1 | FR-1, FR-2 | Exactly 4 nav buttons, exact text and order; Dashboard has `aria-current="page"`, others none | Same via `toHaveText`, `toHaveCount(4)`, `aria-current` attribute checks | FR-2 styling comparison with reference: BLOCKED (P-1), reported UNVERIFIED |
| AC-2 | FR-3 | `+ Add request` button exists, is inside `header.topbar`, follows the `nav` in DOM order | Visible; left edge right of last tab's right edge; centre in right half of header; vertically inside header | none |
| AC-3 | FR-4, FR-5, FR-6, FR-7 | Three articles with exact titles and values `32.1d`, `0h`, `3d of 6d`; three ring `img` names; no `await` (static render) | Same assertions after `goto('/')`; rings visible; `article.leave-card` count 3 | none |
| AC-4 | FR-8, FR-9 | Heading `My requests`; pills by exact computed name `All requests 10`, `Regular vacation 1`, `Sick leave 3`; old `... requests` names absent; no `aria-label` inside the filter group; visible label text and badge text `10`, `1`, `3`; exactly 3 pills | Same, with `exact: true`, badge and label text lists, and 3-pill count | none |
| AC-5 | FR-1, 3, 4, 5, 6, 8, 9, NFR-3 | Union of the above | Test `CP-4 dashboard happy path` follows steps 1 to 4 | none |

NFR mapping: NFR-2 (static, no waits) is upheld by the absence of `await`/timeouts in the unit tests and by plain `goto` in e2e. NFR-3 is covered by exact-string and visible-text assertions. NFR-4 is covered by role/name queries, `aria-current`, and the removal of divergent labels. NFR-1 is not covered (see AC-1).

Out-of-scope and not tested: tab click navigation, Add request action, filter click behaviour, responsive layout, fill level of the ring.

Commands: `npm run typecheck`, `npm test`, `npm run build`, `npm run check`, `npm run test:e2e`.

## Rollback

- No migrations, no feature flags, no data, no dependency changes. The change is three source files on a dedicated branch.
- Before merge: delete or abandon branch `CP-4-dashboard-validation`; the default branch is untouched.
- After merge: `git revert <merge-or-commit-sha>` for the commits listed below (revert in reverse order, or revert the merge commit with `-m 1`). Reverting restores the old `aria-label` markup together with the old test expectations, because markup and tests are changed in the same commit (T3 to T5 are squashed into one commit group, see below), so the suite stays consistent after a revert.
- Revert verification: run `npm run check` and `npm run test:e2e` on the reverted tree.

## Branch & Commits

- Branch: `CP-4-dashboard-validation`, created from the product repo default branch (T2).
- Work happens in the product repo only; the `Claude` workspace `work/CP-4/` files are not committed there.
- Commit granularity, following conventional-commit style with the ticket key prefix:
  1. `CP-4: expose active tab and plain-text filter pill names (a11y)` containing T3, T4 and T5 together (`src/App.tsx`, `src/App.test.tsx`, `e2e/dashboard.spec.js`). They must land in one commit so that unit tests, e2e tests and markup are never out of sync (review condition).
  2. Optional only if a follow-up is needed after T6: `CP-4: fix test findings from verification`. No other commits are planned.
- T3 may be run red locally first, but is not committed on its own.
- PR title: `CP-4: Dashboard overview and navigation tab validation hardening`. The PR description includes the T8 carry-forward items and the T6 test counts. PR creation belongs to the later PR Generator stage.
