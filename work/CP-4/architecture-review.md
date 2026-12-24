# CP-4 Architecture Review (Stage 3, re-run)

Inputs: `work/CP-4/requirements.md` and the revised `work/CP-4/architecture.md`, both re-read in full for this run. Product repo (`../Vacation Portal/`) was not touched. Nothing was executed (no tests, typecheck or build). Repo facts confirmed in the previous review (App.tsx structure, fixture values, ring is CSS-only, `reuseExistingServer: true`, single-quote style) were not re-inspected this run; the revised architecture does not change any claim about them.

## Findings

Ranked by severity. "Confirmed" = checked against files; "Assumption" = not verified.

### Check 1: Human decisions match the defaults recommended earlier (confirmed, no discrepancy)

The architecture's "Decided by human" table (basis: human reply "Accept all defaults", 2026-12-24) was compared with each default in the previous review:

| Decision | Previous recommended default | Recorded in architecture.md | Match |
|---|---|---|---|
| OQ-1 | Exactly three pills, no `Overtime vacation` pill | Exactly three pills (10, 1, 3), no `Overtime vacation` pill | yes |
| OQ-2 | Structural proxies only; styling "not verified" | Structural checks only; styling reported "not verified", never passed; no pixel comparison | yes |
| OQ-3 | Keep `3d of 6d` | Keep `3d of 6d` | yes |
| OQ-4 | Keep fixed fixture values | Fixed static values, no live data | yes |
| OQ-5 | Decorative static ring, no `percent` prop or fixture fields | Same; nothing asserted or computed about fill | yes |
| OQ-6 | Keep current casing | Keep `Regular vacation`, `Overtime vacation`, `Sick leave` | yes |
| OQ-7 | Local app, Vitest and Playwright, not the reference URL | Same | yes |
| OQ-8 | Right end of header at desktop; at 800px or less only visible, no horizontal overflow | Same | yes |
| Plan policy | Test-only Stage 4 additions allowed; "no production change" acceptable | Same; no production edits planned | yes |

The UNRESOLVED section reads `none`, which is consistent with the table. The decisions are consistent with each other and with requirements.md: OQ-5 and OQ-1 imply no production change, and the Changes-needed section says so.

### Check 2: Disposition of prior findings

- F-1 (Medium): addressed. Visible `h2` text and DOM order are covered by G-1.
- F-2 (Medium): addressed. A test-only Playwright check that each ring's bounding box is nonzero and square is planned, with no fill proportion (consistent with OQ-5).
- F-3 (Medium): addressed. G-4 (cards on one row on desktop) is added; the narrow viewport check stays at visible with no horizontal overflow (OQ-8).
- F-4 (Medium): carried as risk R-F. Mitigation is to confirm port 4173 is free before `npm run test:e2e` and report it; `npm run build` stays a separate gate; the Playwright config is not changed without human approval. This is a residual risk, not a blocker.
- F-5 (Low, assumption): carried as R-G. Tool versions are verified only by running the commands in Stage 4b.
- F-6 (Low): carried as R-D. Class selectors are accepted; do not rename classes.
- F-7 (Low): carried as R-B. NFR-2 and the styling part of AC-1 must be reported as "not verified" at Stage 6, and the `active` class is never asserted. The AC traceability table in the architecture still covers AC-1..AC-7.
- F-8 (Info): resolved by the human decision on OQ-5. The three rings look identical regardless of value, and this is an accepted, documented outcome.

### N-1 (Low, confirmed): Residual risks to carry into Stage 4+ and Stage 6 reporting
- A green run proves structure and labels only. It does not prove conformance to enterprise design standards (R-B).
- Stage 4 may produce no production diff or a small test-only diff; this is acceptable (R-C).
- Reversal of any human decision would require re-revising and re-approving architecture.md (stated in the document; R-A).

### N-2 (Info, confirmed): Style conflict is handled
A-3 and R-H state that `src/` uses single quotes and no semicolons, against the workspace CLAUDE.md note. The "follow the file you edit" rule applies. No action is needed.

No new blockers and no new unresolved items were found.

## Unresolved Policy Decisions

none

## Verdict

Pass. The revised architecture accurately records all eight open questions and the plan policy as decided by the human, each matching the default recommended in the previous review. Every prior finding F-1..F-8 is addressed in the plan or carried as an explicit risk. Nothing new is unresolved, and there are no blockers to Stage 4 planning. Carry-forward conditions for later stages are as follows.
- Stage 4b must confirm port 4173 is free and run `npm run typecheck`, `npm run test`, `npm run build` and `npm run test:e2e`, reporting exact outcomes.
- Stage 6 must report NFR-2 and the styling part of AC-1 as "not verified", not passed.
