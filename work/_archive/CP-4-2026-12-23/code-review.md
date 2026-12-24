# CP-4 Code Review (Stage 5a)

Branch `CP-4-dashboard-validation` @ 24201ed vs `master`. Diff is 3 files (src/App.tsx, src/App.test.tsx, e2e/dashboard.spec.js), 54 insertions, 13 deletions. No unplanned scope. Re-ran on the branch: vitest 3/3 pass, Playwright 1/1 pass.

## Blockers
None.

## Major
None.

## Minor
1. e2e/dashboard.spec.js:20-26 - "top-right" is proven only at Playwright's default viewport (desktop). The CSS has a column layout under a media query (styles.css ~110), so the check would not hold on narrow viewports. Responsive layout is out of scope (P-10), so this is acceptable. Note it as a known limit.
2. src/App.test.tsx:23 - the unit "top-right" check is DOM order only (planned; jsdom has no layout). Real position is covered only by the e2e geometry check.
3. src/App.test.tsx:54 - `pill.querySelector('span')` and `.badge` depend on markup. This is intended (visible-text assertions per plan) but is brittle if the markup changes.
4. e2e/dashboard.spec.js:17 - `getByRole('button', { name: tab })` uses substring matching. It is currently unambiguous inside the nav (four distinct names). Adding `exact: true` would be more robust.
5. FR-2 / NFR-1 (styling parity with the reference) remain UNVERIFIED (P-1). The only styling signal is the `aria-current` / `active` class. Stage 6 must report this as unverified.

## Checks
- AC1: 4 tabs, exact text and order, `toHaveLength(4)` / `toHaveCount(4)`. `aria-current="page"` is on Dashboard only, and `undefined` makes React omit it on the others. Both suites assert presence and absence. PASS (styling UNVERIFIED).
- AC2: the button is in `header.topbar`, after the nav in DOM order. e2e checks its left edge is right of the Notifications tab, its centre is in the right half of the header, and it is vertically inside the header. This matches the plan. PASS.
- AC3: the cards and ring assertions are unchanged and pass. PASS.
- AC4: the `aria-label` is removed from both the button (App.tsx:41-44) and the badge. Accessible names are exactly `All requests 10`, `Regular vacation 1` and `Sick leave 3` in jsdom (unit) and in Chromium (e2e `exact: true`). The `{' '}` at App.tsx:45 gives the space in jsdom, where inline spans have no layout. In Chromium the `inline-flex` container drops the whitespace-only text node visually, and the accessible-name algorithm still gets the space. Both engines passed. The negative checks (old "... requests" name count 0, no `[aria-label]` in the group) and the visible label and badge text assertions are non-tautological. Removing `{' '}` or restoring either `aria-label` would fail the tests. PASS.
- AC5: the e2e test follows steps 1-4. PASS.
- Accessibility: `aria-current="page"` is correct for the active tab. Visible text matches the accessible name (WCAG 2.5.3 Label in Name). No regression.
- Security / XSS: static fixture text rendered through React, no `dangerouslySetInnerHTML`, no authz surface. N/A.
- Performance: none.
- Style: consistent with the codebase. Test names unchanged.

## Verdict
APPROVE
