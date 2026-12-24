# CP-4 Pull Request Description (Stage 5b)

Status: NOT PUSHED, NO PR CREATED. The product repo has no git remote. The human chose option (b) on 2026-12-24: write this document only. Nothing was pushed and no GitHub call was made.

## Description

**Ticket:** CP-4, [UI Validation] Vacation Portal Dashboard Overview & Navigation Tab Names Verification.

**Branch:** `CP-4-dashboard-validation-tests` (product repo `Vacation Portal`), based on `24201ed`.

**Commits (2):**
- `51bdcd3` test(cp-4): add narrow viewport smoke check (the human's own e2e test, cleaned up).
- `dec7253` test(cp-4): harden dashboard UI validation tests.

**Scope:** test-only. Diff `24201ed..HEAD` touches two files, +110 lines in total:
- `src/App.test.tsx` (+60)
- `e2e/dashboard.spec.js` (+50)

No production code, configuration, dependency or fixture change.

**Behavior added (tests only):**
- Unit: literal-value test for tabs (`Dashboard`, `Requests`, `Balances`, `Notifications`), card titles (`Regular vacation`, `Overtime vacation`, `Sick leave`), card values (`32.1d`, `0h`, `3d of 6d`), pill labels (`All requests`, `Regular vacation`, `Sick leave`) and badges (`10`, `1`, `3`). Also card title order and one ring per card, and label plus badge per pill.
- E2E: the three cards share one row at desktop width; each ring is visible, has a non-zero box and is square; narrow viewport smoke check.

Requirements covered: AC-1 (labels), AC-3 to AC-7. AC-2 relies on existing tests. See `requirements.md` and `code-review.md` for the per-AC table.

## Review Findings

Source: `work/CP-4/code-review.md` (Stage 5a re-run). Verdict: all findings resolved, no blocker or major.

| ID | Finding | Resolution |
|---|---|---|
| M-1 | Tautological test comparing rendered output to the fixture | Fixed. Test renamed "renders exact literal tab, card and pill labels and values" and uses literal expected arrays. No `dashboardFixture` import. |
| M-2 | Tab `textContent` assertion duplicates an existing tab check | Accepted as a minor maintenance cost, left as is. It keeps the plan T-2(d) row literally satisfied. |
| M-3 | Unguarded `boundingBox()` and no visibility wait in e2e | Fixed. Row test has `toHaveCount(3)`, `toBeVisible()` per card and a null check on the box. Ring test has `toBeVisible()` per ring and a null check before width and height assertions. |

## Test Evidence

Results below are as reported by the orchestrator and the executor. I did not re-run any command.

- Pre-commit hook (`npm run check` plus Playwright) passed for both commits, `51bdcd3` and `dec7253`.
- Hook output for `dec7253`: typecheck OK; vitest passed; build OK (19 modules); Playwright 4/4 passed (happy path, narrow viewport, desktop cards share one row, rings non-zero square box).
- Unit tests: 6/6 per the executor's run.
- Read-only git check used for this description: `git log --oneline -4` and `git diff 24201ed..HEAD --stat` (2 files, 110 insertions).

**Not verified / limitations:**
- NFR-2 (visual consistency with the enterprise design) and the styling part of AC-1 are not verified. The reference screenshot was unavailable (OQ-2).
- The e2e tests run against the dev server, not the built bundle.
- Ring fill proportion is not asserted by design; the square check is a shape proxy.
- The code review was a static diff review and did not run the tests itself.

## Known Caveats

- No remote exists, so no branch was pushed and no PR was opened.
- `src/data/dashboardFixture.ts` has an unrelated uncommitted readonly-types edit. It is out of scope and not in these commits. The unit tests render from the working-tree fixture, so they ran against that edit.
- Other uncommitted files exist in the repo and are not part of this change.
- `PR_DESCRIPTION.md` and `CHANGELOG.md` in the product repo were not touched, because they hold unrelated uncommitted edits.

## Reviewer Checklist

- [ ] `git diff 24201ed..HEAD --stat` shows only `src/App.test.tsx` and `e2e/dashboard.spec.js`.
- [ ] No production, config, dependency or fixture file is in either commit.
- [ ] Expected values in the unit test are literals, not derived from the fixture.
- [ ] Labels match exactly: tabs, card titles, `+ Add request`, `My requests`, badges 10, 1, 3.
- [ ] E2E tests guard `boundingBox()` with visibility waits and null checks.
- [ ] Row test uses the default desktop viewport (above the 800 px breakpoint).
- [ ] Re-run `npm run typecheck`, `npm run test`, `npm run build` and `npm run test:e2e` on a clean tree, ideally without the unrelated fixture edit.
- [ ] Confirm M-2 acceptance and the NFR-2 / AC-1 styling gap are acceptable.
- [ ] Do not merge until the human has approved opening the PR once a remote exists.
