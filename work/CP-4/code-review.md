# CP-4 Code Review (Stage 5a, re-run after fixes)

Target: uncommitted changes in `src/App.test.tsx` and `e2e/dashboard.spec.js` on branch `CP-4-dashboard-validation-tests` (HEAD 51bdcd3, accepted). Reviewed via `git diff -- src/App.test.tsx e2e/dashboard.spec.js`. `src/data/dashboardFixture.ts` has a pre-existing edit declared out of scope and was not reviewed. Read-only git only.

## Verdict

All findings resolved. No blocker, major or new findings. M-1 and M-3 are fixed in the diff; M-2 is left as an accepted minor per the human's decision.

## Previous findings

| ID | Status | Evidence |
|---|---|---|
| M-1 tautological fixture-equality test | Fixed | The third unit test is renamed "renders exact literal tab, card and pill labels and values". It now uses literal arrays: tabs `Dashboard/Requests/Balances/Notifications`; card titles `Regular vacation/Overtime vacation/Sick leave`; values `['32.1d', '0h', '3d of 6d']`; pill labels `All requests/Regular vacation/Sick leave`; badges `['10', '1', '3']`. The diff has no `dashboardFixture` import and no fixture-derived expected values. |
| M-2 duplicate tab assertion | Accepted, left as is | The tab `textContent` check is still in the literal test. This is a minor maintenance cost only and keeps the plan T-2(d) row literally satisfied. |
| M-3 unguarded `boundingBox()` / no visibility wait | Fixed | The row test has `toHaveCount(3)`, then `toBeVisible()` per card, then `expect(box).not.toBeNull()` before use. The ring test has `toBeVisible()` per ring and `expect(ringBox).not.toBeNull()` before the width and height checks. |

## New issues from the fixes

None found. The edits are confined to the two files and add no imports, dependencies or config. Style matches the files (single quotes, no semicolons, 2-space indent). The row test still uses the default viewport (no `setViewportSize`), which is above the 800 px breakpoint. There are no forbidden ring fill or `active` class assertions. Loop-based `await` in the e2e tests is fine (3 items, sequential is intended). Security and error paths: not applicable (no input, network or secrets).

## Observations (no action required)
- The row (2 px) and square (1 px) tolerances remain reasonable. The square check mostly proves the CSS rule exists (a shape proxy, per plan).
- Class selectors (`.badge`, `.leave-value`, `article.leave-card`) are brittle to renames, but existing tests already use them and the plan allows it.
- Hygiene: the repo has many other modified or untracked files. Stage only the two test paths (`git add src/App.test.tsx e2e/dashboard.spec.js`), never `git add -A`, and do not stage `dashboardFixture.ts`.

## Per-AC coverage (new tests plus existing)
| AC | Coverage | Note |
|---|---|---|
| AC-1 tabs | existing unit and e2e; new literal tab check (duplicate, M-2 accepted) | Styling not verified (plan OQ-2) |
| AC-2 `+ Add request` | existing tests only | No new test needed per plan |
| AC-3 cards, title, value, ring | new: h2 titles and order, one ring per card, one row, ring box visible, non-zero, square | Ring fill not asserted by design |
| AC-4 heading and pills | new: label span plus badge span per pill; literal pill labels | |
| AC-5 card values | new literal `32.1d`, `0h`, `3d of 6d`, plus existing | |
| AC-6 badge counts | new literal `10`, `1`, `3`, plus existing | |
| AC-7 all visible at once | new desktop one-row test; existing narrow-viewport test | |

## Limits of this review
- Static diff review only. I did not run typecheck, vitest, build or Playwright, so the executor's results after the fixes are unverified by me. The re-run must pass `npm run typecheck`, `npm run test`, `npm run build` and `npm run test:e2e`.
- No mutation check was done. Failure-sensitivity statements come from reading code (`App.tsx`, `LeaveBalanceCard.tsx`, `ProgressRing.tsx`) in the earlier pass. I did not re-read the sources this pass; the literal values were compared against the existing tests and the earlier review.
- Visual styling, NFR-2 and the reference screenshot were not evaluated (plan marks them "not verified").
- `src/data/dashboardFixture.ts` and all other uncommitted files were not reviewed. Because the unit tests render from the fixture, its out-of-scope edit could affect test results. It is not reviewed here.
