# CP-4 Implementation Plan (Stage 4a)

Inputs: `work/CP-4/requirements.md`, `work/CP-4/architecture.md` (approved; open decisions recorded as "Decided by human"), `work/CP-4/architecture-review.md` (verdict Pass). The product repo `C:\Users\GanamanthiSurekha\OneDrive - EPAM\Desktop\Project\Vacation Portal` was inspected read-only (`package.json`, `playwright.config.js`, `src/App.tsx`, `src/App.test.tsx`, `src/components/*`, `e2e/dashboard.spec.js`, grep of `src/styles.css`). Nothing was changed, run or committed in this stage.

## Scope and constraints

- Production code change planned: none. A "no production change, tests only" outcome is acceptable. Files under `src/` other than `src/App.test.tsx` are not edited.
- Allowed edits (test-only): `src/App.test.tsx` and `e2e/dashboard.spec.js`.
- Not allowed without separate human approval: new dependencies, any change to `playwright.config.js`, `package.json`, `vite.config.js`, `tsconfig.json`, fixtures, `ProgressRing` (rings stay decorative: no `percent` prop, no fill proportion asserted).
- Branch in the product repo: `CP-4-dashboard-validation-tests`, created from the current default branch, only after the human gives the go-ahead for Stage 4b. No work on the default branch.
- Code style in both test files: single quotes, no semicolons, 2-space indent (matches the existing files; this differs from the workspace CLAUDE.md note and the "follow the file you edit" rule applies). Reuse the existing `render`, `screen`, `within` imports and the existing Playwright locators. Do not reformat unrelated lines (for example the existing blank lines and `goto('/' )` in the e2e file stay as they are).
- Exact labels preserved: tabs `Dashboard`, `Requests`, `Balances`, `Notifications`; cards `Regular vacation`, `Overtime vacation`, `Sick leave`; button `+ Add request`; heading `My requests`; pills `All requests` 10, `Regular vacation` 1, `Sick leave` 3.

## Tasks

Priority: P1 must be done, P2 should be done. Implementation tasks (T-1..T-4) are separate from review (T-5) and verification (T-6, T-7).

### Implementation

| ID | Pri | Task | Depends on | Affected files | Covers |
|---|---|---|---|---|---|
| T-1 | P1 | Human go-ahead for Stage 4b recorded; create branch `CP-4-dashboard-validation-tests` in the product repo; confirm clean working tree (`git status`). Baseline: run `npm run typecheck` and `npm run test` unchanged and record exact outcomes, so later failures can be attributed. | Stage 4a approved in `approvals.json` | none (git only) | all (precondition) |
| T-2 | P1 | Unit tests (G-1, G-2, G-3, F-1) added to the existing `describe` in `src/App.test.tsx`: (a) `h2` elements inside the overview section have text exactly `Regular vacation`, `Overtime vacation`, `Sick leave`, in DOM order (use `screen.getAllByRole('heading', { level: 2 })`); (b) each of the 3 `article` elements contains exactly one `[role="img"]` ring (`within(article).getAllByRole('img')` has length 1); (c) each pill contains a first `span` (label) and a `.badge` span (count); (d) the visible text of tabs and pills equals the values in `dashboardFixture` / `tabs` expectations (import `dashboardFixture` from `./data/dashboardFixture`; map `requestCategories` and `leaveCards` to expected text), guarding NFR-3 casing. No change to existing assertions. | T-1 | `src/App.test.tsx` | AC-1, AC-3, AC-4, AC-5, AC-6, AC-7 (strengthens); NFR-3 |
| T-3 | P1 | E2E tests (G-4, F-2, F-3) added to `e2e/dashboard.spec.js` as new `test(...)` blocks, leaving the two existing tests intact: (a) desktop (default viewport, no resize): the three `article.leave-card` bounding boxes share the same row (y values within 2 px of each other, x strictly increasing); (b) each of the three rings (`page.getByRole('img')` filtered by the existing names) has a bounding box with width and height greater than 0 and `Math.abs(width - height) <= 1` (shape proxy only; no fill assertion). The 390 px test is not changed beyond what exists (visible plus no horizontal overflow, per OQ-8). | T-1 | `e2e/dashboard.spec.js` | AC-3, AC-7 |
| T-4 | P2 | Fix-up pass: if T-6 shows a failing new test, correct the test (not the production code) and rerun. If a failure shows an existing behavior differs from the approved architecture (for example a label drift), do not edit `src/`; stop per the stop conditions below. | T-2, T-3, T-6 | the two test files only | all |

### Review (separate from implementation)

| ID | Pri | Task | Depends on | Affected | Covers |
|---|---|---|---|---|---|
| T-5 | P1 | Code review of the diff (`git diff` on the feature branch) by the reviewer agent: confirm only `src/App.test.tsx` and `e2e/dashboard.spec.js` changed, no new dependency, no `package.json` or `playwright.config.js` change, quote and semicolon style matches, no assertion about ring fill or the `active` CSS class, no hard-coded values that bypass the exact labels. | T-2, T-3 | review notes only | AC-1..AC-7 |

### Verification (separate from implementation and review)

| ID | Pri | Task | Depends on | Affected | Covers |
|---|---|---|---|---|---|
| T-6 | P1 | Run gates in order in the product repo on the feature branch: `npm run typecheck`, `npm run test`, `npm run build`; record exact command, exit code and pass/fail counts. | T-2, T-3 (T-5 findings applied via T-4) | none | AC-1..AC-7 |
| T-7 | P1 | Confirm port 4173 is free, then run `npm run test:e2e`; record exact command, exit code, the port-check output and pass/fail counts. Report NFR-2 and the styling part of AC-1 as "not verified" (not passed) in the Stage 6 verification report, and state that a green run proves structure and labels only. | T-6 | none | AC-1..AC-7 (structure); NFR-2 not verified |

Dependency chain: T-1 -> {T-2, T-3} -> T-5 -> T-6 -> T-7; T-4 only if T-5 or T-6 yields a test defect, then T-6 and T-7 are rerun in full. T-2 and T-3 touch different files and are independent of each other.

## AC -> task -> test traceability

| AC | Task(s) | Existing test(s) | New or strengthened test(s) | Notes |
|---|---|---|---|---|
| AC-1 Tab labels and order | T-2, T-6, T-7 | Unit test 1 (4 buttons, text order, `aria-current`); e2e happy path (`toHaveText`, `aria-current`) | T-2(d) tab text equals expected list | Styling part: not verified (OQ-2); `active` class never asserted |
| AC-2 `+ Add request` in top right | T-6, T-7 | Unit test 1 (button inside `header.topbar`, after nav); e2e geometry (right of last tab, right half of header) | none needed | Desktop only; 800 px or less only needs visibility (OQ-8) |
| AC-3 Cards with title, value, ring | T-2, T-3, T-6, T-7 | Unit test 2 (3 articles, values, 3 named rings); e2e cards and rings visible | T-2(a) visible `h2` text and order; T-2(b) one ring per card; T-3(a) cards on one row; T-3(b) ring box nonzero and square | Ring proportion not asserted (OQ-5) |
| AC-4 Heading and pills with badges | T-2, T-6, T-7 | Unit test 3 (heading, 3 pills, label span and `.badge`); e2e badges and labels | T-2(c) label span plus badge span per pill; T-2(d) pill text equals fixture | Exactly three pills (OQ-1) |
| AC-5 Card values `32.1d`, `0h`, `3d of 6d` | T-2, T-6, T-7 | Unit test 2 (`textContent` contains); e2e `toContainText` | T-2(d) values equal fixture | Fixed values (OQ-3, OQ-4) |
| AC-6 Badge counts 10, 1, 3 | T-2, T-6, T-7 | Unit test 3; e2e `.badge` `toHaveText(['10','1','3'])` | T-2(d) | No extra pills |
| AC-7 Page opens, all visible together | T-3, T-6, T-7 | Unit render with no interaction; e2e `goto('/')` | T-3(a) three cards on one row at desktop | Narrow viewport: visible, no horizontal overflow (existing test) |

NFR-1, NFR-3 are covered by the same tests (static render; exact labels). NFR-2 is not verified.

## Test Plan

All commands run in `C:\Users\GanamanthiSurekha\OneDrive - EPAM\Desktop\Project\Vacation Portal` on branch `CP-4-dashboard-validation-tests`, in this order. Each outcome is reported with the exact command, exit code and counts; nothing is reported as passing unless it was run.

1. `git status` and `git branch --show-current` - expect branch `CP-4-dashboard-validation-tests` and only the two allowed test files modified.
2. `npm run typecheck` (`tsc --noEmit`, the lint gate; no ESLint or Prettier exists) - exit code 0, no diagnostics.
3. `npm run test` (Vitest, jsdom) - exit code 0; all tests pass (3 existing plus the new ones from T-2), 0 failed, 0 skipped.
4. `npm run build` (Vite build) - exit code 0, bundle emitted to the default output folder (`dist`, which is gitignored by the repo's `.gitignore` if listed; if `dist` shows up in `git status`, do not stage it).
5. Port check before e2e (Windows PowerShell): `Get-NetTCPConnection -LocalPort 4173 -State Listen -ErrorAction SilentlyContinue`. Expect no output. Report the result in the verification output. `playwright.config.js` has `reuseExistingServer: true`, so a stale server on 4173 could let e2e run against an old tree.
6. `npm run test:e2e` (Playwright starts `npm run dev -- --host 127.0.0.1 --port 4173`) - exit code 0; the existing 2 tests plus the new ones pass, 0 failed, 0 flaky. Note in the report that e2e runs the dev server, not the built bundle, so `npm run build` is the separate gate for the bundle.

Optional convenience: `npm run check` (typecheck, test, build) may be used for steps 2 to 4, but the individual commands are still reported.

### Exit criteria

- Steps 1 to 6 all succeed on the feature branch with the exact outcomes recorded.
- Diff contains only `src/App.test.tsx` and `e2e/dashboard.spec.js` (or is empty, if the human decides during Stage 4b that no test additions are wanted; that is an accepted "no production change" outcome).
- Review (T-5) reports no blocking findings.
- The Stage 6 report lists NFR-2 and the styling part of AC-1 as "not verified" and notes that the reference screenshot and URL were not used.

### Stop conditions

- Stop and report to the human, without editing `src/` or config, if: any existing test fails on the baseline in T-1 (record it, do not fix production code); a new test fails because the app differs from the approved architecture (label, count, order, role); `npm run typecheck`, `npm run build` or `npm run test:e2e` fails for an environment reason (missing `node_modules`, Playwright browsers not installed, tool version in `package.json` not resolving - risk R-G); port 4173 is occupied by a process this plan did not start (do not kill it; ask the human to free it or approve a config change); a fix would need a new dependency or a change to `playwright.config.js`, `package.json` or any production file.
- Stop after two failed fix attempts on the same test (T-4) and report instead of weakening the assertion.
- Do not install browsers or packages without human approval.
- Do not commit, push or open a PR until the human approves; the repo's pre-commit hook (when `.githooks` is configured) runs the same gates, so commit only after step 6 has passed.

## Rollback

- Before commit: `git restore src/App.test.tsx e2e/dashboard.spec.js` in the product repo returns the tree to the branch point. Remove any `dist` output only if it was untracked by this run.
- After commit on the feature branch (nothing merged): `git switch <default branch>` then `git branch -D CP-4-dashboard-validation-tests`; or `git revert <commit>` if the branch must stay. Because only two test files change and no production, config or dependency file is touched, rollback has no runtime impact.
- If pushed: delete the remote branch only with the human's approval.
- Workspace side: artifacts in `work/CP-4/` stay; an `approvals.json` entry is never edited to undo a gate, a new decision is recorded instead.
