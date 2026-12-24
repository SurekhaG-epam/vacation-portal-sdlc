# CP-4 Architecture Review

Reviewed `requirements.md` and `architecture.md`. Claims about the product repo were spot-checked read-only against `Vacation Portal/src/App.tsx` and `playwright.config.js`.

## Findings

Coverage: every FR (1-9), NFR (1-4) and AC (1-5) appears in the traceability table with a component and a verification method. Security and privacy are addressed by P-9 (no data, no auth). Performance is not relevant for a synchronous static fixture. Testability is addressed by the Vitest and Playwright flows. Consistency with the codebase is good: the description of `App.tsx` matches the source (tabs array, `active` class, `aria-label` on filters, `h1#my-requests-heading`).

1. Severity: major. Location: P-12 (option b) and Recommended change 3.
   Issue: P-12 recommends removing the button `aria-label` so the accessible name becomes "All requests 10". In `App.tsx` the badge span also has `aria-label="{count} requests"`. Name-from-content would use that child label, so the button name would become "All requests 10 requests", the same divergence the decision is meant to remove. The architecture does not mention the badge label.
   Fix: State in P-12 that the badge `aria-label` must be removed as well (or changed so the computed name equals the visible text). Make the impl plan assert the computed name exactly. The NFR-4 reference to "badge `aria-label`" in the traceability table should be updated to match.

2. Severity: minor. Location: Risks R-7.
   Issue: it says `webServer` is used "if configured". It is configured (`playwright.config.js`, port 4173, `reuseExistingServer: true`). Playwright browsers still need to be installed.
   Fix: Update R-7 to state the fact and keep only the browser-install caveat.

3. Severity: minor. Location: Traceability, FR-2 / NFR-1 / AC-1 and P-1.
   Issue: P-1 is DECIDED, but FR-2 and NFR-1 remain "not verifiable" until the user supplies the reference. This is a sign-off dependency, not an open design decision. The Stage 6 verifier must report it as unverified, not as passed.
   Fix: Add a line to P-1 or R-1 naming Stage 6 as the checkpoint where the user either supplies the reference or accepts the gap in writing.

4. Severity: minor. Location: Recommended change 1 and P-5.
   Issue: `aria-current="page"` is listed as "covered by P-5". P-5 only fixes which tab is active and calls the attribute "recommended". It is unclear whether the attribute is in scope for the impl plan.
   Fix: State that the impl plan includes it (it is cheap and supports NFR-4) or explicitly drop it.

5. Severity: minor. Location: Recommended change 2 (Playwright bounding-box check).
   Issue: "Right edge to the right of the last tab" does not prove "top-right area". Fix: also assert the button is near the right edge of the header, for example within the right half of the viewport.

6. Severity: minor. Location: NFR-3 row in the gap table.
   Issue: it says exactness of "filter label text" is covered only via `aria-label`. After P-12(b) the name-based tests also cover visible text, but visible badge text `10` still needs its own assertion (change 3 covers this). This is consistent, but the impl plan must keep it.

No blockers found.

## Unresolved Policy Decisions

- none

(P-1, P-2, P-4 and P-12 are now DECIDED per user approval. P-3, P-5 to P-8 are recorded assumptions, and P-9 to P-11 come from the requirements' Out of Scope list. Finding 1 is a correction to the P-12 decision's detail, not a new undecided policy.)

## Verdict

APPROVE

Condition for the next stage: the impl plan must address finding 1 (remove the badge `aria-label` together with the button `aria-label`, and update both test files in the same change).
