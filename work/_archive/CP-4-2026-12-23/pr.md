## Description

Ticket: CP-4 - [UI Validation] Vacation Portal Dashboard Overview & Navigation Tab Names Verification
Link: https://team-elitea.atlassian.net/browse/CP-4
Branch: CP-4-dashboard-validation (commit 24201ed), base: master

What: Static UI validation of the Vacation Portal dashboard. The change touches three files (src/App.tsx, src/App.test.tsx, e2e/dashboard.spec.js), 54 insertions and 13 deletions.
- AC1: the nav renders exactly Dashboard, Requests, Balances, Notifications in order. `aria-current="page"` is set on Dashboard only.
- AC2: the "+ Add request" button sits in the top-right of the header. This is verified by DOM order (unit test) and by geometry (e2e).
- AC3: the Regular vacation (32.1d), Overtime vacation (0h) and Sick leave (3d of 6d) cards render with their circular progress rings.
- AC4: the "My requests" header and the filter pills with count badges render (All requests 10, Regular vacation 1, Sick leave 3). The redundant `aria-label` attributes were removed so the accessible names match the visible text (WCAG 2.5.3).

Why: the ticket requires the dashboard labels and values to be verified against the enterprise portal design, with automated unit and e2e checks as evidence.

## Review Findings

Code review (Stage 5a, work/CP-4/code-review.md): verdict APPROVE. No blockers and no major findings. AC1-AC5, accessibility and security checks all pass.

Five minor findings, none of which block the PR:
1. e2e/dashboard.spec.js:20-26 - "top-right" is proven only at Playwright's default desktop viewport. A media query switches to a column layout on narrow screens. Responsive layout is out of scope, so this is accepted as a known limit.
2. src/App.test.tsx:23 - the unit "top-right" check is DOM order only, because jsdom has no layout. The e2e geometry check covers real position. Accepted.
3. src/App.test.tsx:54 - `pill.querySelector('span')` and `.badge` depend on markup, so the test is brittle if markup changes. Intended by the plan (visible-text assertions). Accepted.
4. e2e/dashboard.spec.js:17 - `getByRole('button', { name: tab })` uses substring matching. It is unambiguous today because the four names are distinct. Adding `exact: true` is a possible hardening and is not required.
5. FR-2 / NFR-1 (styling parity with the reference) remain UNVERIFIED, because no reference screenshot was available. The only styling signal checked is `aria-current` and the `active` class. This must be reported as unverified in Stage 6.

## Test Evidence

Re-run during Stage 5b in C:\Users\GanamanthiSurekha\OneDrive - EPAM\Desktop\Project\Vacation Portal. These results were produced by this run, not copied from earlier reports.

`npm run check` (typecheck, vitest, build): passed.
- `tsc --noEmit`: no errors
- vitest: Test Files 1 passed (1), Tests 3 passed (3)
- vite build: 19 modules transformed, built in 124ms

`npm run test:e2e` (Playwright): passed.
- `e2e\dashboard.spec.js:3:1 - CP-4 dashboard happy path` passed
- 1 passed (2.6s)

## Risks & Rollback

Risks:
- Styling parity (FR-2 / NFR-1) with the reference portal is UNVERIFIED, because there is no reference screenshot. Passing tests do not show visual conformance.
- The progress rings are decorative. Tests confirm they render, not that they encode the data values.
- Only three filter categories are covered (All requests, Regular vacation, Sick leave). The ticket's "etc." implies there may be others, and they are not validated.
- Responsive and narrow-viewport layout is untested. The "top-right" check holds at the desktop viewport only.
- Some tests depend on markup structure (minor finding 3), so they may need updating when markup changes.

Rollback: `git revert 24201ed`. The change is limited to three files with no data, config or dependency changes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
