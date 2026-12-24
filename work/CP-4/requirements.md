# CP-4 Requirements (Stage 1)

Source: Jira CP-4 (Story, status To Do, no comments, no linked issues, no attachments), as supplied verbatim by the caller. The Jira call was not made by this agent; the text was provided in the task prompt.

## Summary

**Ticket title:** [UI Validation] Vacation Portal Dashboard Overview & Navigation Tab Names Verification

**Business objective (ticket wording):** "As a system user, I want to view the vacation portal dashboard with accurate overview summary cards and correct top navigation tab labels, so that I can instantly review my leave balances and verify that the interface matches the enterprise portal design standards."

**Actors:** System user (portal user viewing their own leave balances and requests).

**Reference material:**
- Reference Portal URL: https://onehub.epam.com/epm-vts-web/dashboard
- Reference Screenshot: files/25s8JqRkH4VQncZuqCT1rPEJfhkzhivxvrGxQYofWjeko3C8NxVsuUqpLwj86zZvmL/uploads/2026-12/Screenshot%202026-12-16%2012-13-45.png (not attached to the issue; not available during this stage)

**In scope (static UI validation of the dashboard overview page):**
1. Top Navigation and Tab Names: tabs `Dashboard`, `Requests`, `Balances`, `Notifications`; the `+ Add request` button on the top right.
2. Dashboard Overview Page Cards: `Regular vacation`, `Overtime vacation`, `Sick leave`, each with a value and a circular progress indicator.
3. My Requests Overview Section: `My requests` header and the category filter bar with count badges.

**Existing state observed in the product repo (read-only, informational only):** `src/App.tsx` and `src/data/dashboardFixture.ts` already render the four tabs, `+ Add request`, three cards (32.1d, 0h, 3d of 6d), the `My requests` heading and three filter pills (All requests 10, Regular vacation 1, Sick leave 3). `src/components/ProgressRing.tsx` and `LeaveBalanceCard.tsx` exist, and `src/App.test.tsx` exists. This requirements stage does not assess their correctness; the later stages decide what, if anything, must change.

## Functional and Non-functional Requirements

### Functional Requirements
- **FR-1 Navigation tab labels:** The top navigation bar renders exactly four tabs with the labels `Dashboard`, `Requests`, `Balances`, `Notifications`, in that order.
- **FR-2 Add request button:** A button labeled `+ Add request` is present in the top-right header area.
- **FR-3 Regular vacation card:** A card titled "Regular vacation" displays a numerical balance (ticket example: `32.1d`) and a circular progress indicator.
- **FR-4 Overtime vacation card:** A card titled "Overtime vacation" displays numerical hours (ticket example: `0h`) and a circular progress ring.
- **FR-5 Sick leave card:** A card titled "Sick leave" displays used vs. total quota (ticket example: `3d of 6d`) and a circular progress indicator.
- **FR-6 Cards render on load:** All three overview cards render on page load with their titles, numerical values and circular progress graphics.
- **FR-7 My requests header:** A "My requests" section header is visible on the dashboard overview page.
- **FR-8 Category filter bar:** A category filter bar shows filter pills, each with a count badge, visible on the dashboard overview page. Ticket-stated counts: All requests 10, Regular vacation 1, Sick leave 3 ("etc." is unresolved; see OQ-1).

### Non-functional Requirements
- **NFR-1 Static render:** Validation is of a static render of the dashboard overview page; no interaction behavior (tab switching, filtering, request creation) is required by this ticket.
- **NFR-2 Visual consistency:** The interface should match the enterprise portal design standards, with the tab bar in "correct order and styling" (ticket wording). The measurable definition of "styling" is unresolved (OQ-2).
- **NFR-3 Label fidelity:** All user-facing labels and values are rendered with exact spelling, capitalization and punctuation as given in the ticket (for example, `Regular vacation` with lowercase "v", `+ Add request`).

## Acceptance Criteria

Ticket-supplied criteria are preserved with their original IDs and wording in AC-1 to AC-4; AC-5 to AC-7 make the happy-path steps testable.

- **AC-1 Navigation Tab Labels:** The top navigation bar must render the exact four tab labels (Dashboard, Requests, Balances, Notifications) in correct order and styling. Testable: the nav contains exactly four tab elements whose text, in DOM and visual order, is Dashboard, Requests, Balances, Notifications. The styling portion is testable only once OQ-2 is answered.
- **AC-2 Action Button Presence:** The + Add request button must be present in the top-right header area. Testable: a button with the text `+ Add request` is visible in the header, positioned at the right of the header.
- **AC-3 Overview Cards Data & Visuals:** All three overview cards (Regular Vacation, Overtime Vacation, Sick Leave) must render correctly on page load with their respective titles, numerical values, and circular progress graphics. Testable: on load, three cards are visible with titles "Regular vacation", "Overtime vacation", "Sick leave"; each contains a value and a circular progress graphic.
- **AC-4 Section Header & Filter Labels:** The "My requests" header and all category filter pills with corresponding count badges must be visible on the dashboard overview page. Testable: the heading "My requests" is visible, and every filter pill shows a label and a count badge.
- **AC-5 Card values (happy path step 3):** With the reference data, the Regular vacation card shows `32.1d`, the Overtime vacation card shows `0h`, and the Sick leave card shows `3d of 6d` (subject to OQ-3, OQ-4).
- **AC-6 Filter badge counts:** With the reference data, the pills `All requests` 10, `Regular vacation` 1 and `Sick leave` 3 are visible (subject to OQ-1 for additional pills).
- **AC-7 Page launch (happy path step 1):** The Vacation Portal dashboard page opens and shows the overview without user interaction, with all of the above visible together.

## Out of Scope
- Interactive behavior: switching tabs, applying filters, opening or submitting the `+ Add request` flow.
- Content of the Requests, Balances and Notifications pages.
- Live data from backend or the reference portal; real balance calculation.
- Authentication and authorization.
- Pixel-perfect visual comparison against the reference screenshot (not available; see OQ-2).
- Changes to the reference portal at https://onehub.epam.com/epm-vts-web/dashboard.
- Architecture and implementation design (a later stage).

## Open Questions
- **OQ-1 "etc." in badge counts:** The ticket says "(All requests 10, Regular vacation 1, Sick leave 3, etc.)". Are there further category pills (for example `Overtime vacation`)? If so, what are their labels, counts and order? Is the pill set fixed to the three listed?
- **OQ-2 "correct styling" with no reference screenshot:** The screenshot is not attached or available. What defines correct styling (active-tab highlight, colors, fonts, spacing)? Which tab is active by default (Dashboard)? Can the screenshot be attached to CP-4?
- **OQ-3 "3d of 6d" vs "3d":** AC3's example says "used vs. total quota (e.g., 3d of 6d)" and step 3 says "(32.1d, 0h, 3d of 6d)". Please confirm the Sick leave card text is exactly `3d of 6d`.
- **OQ-4 "32.1d" is an "e.g.":** Are `32.1d`, `0h`, `3d of 6d` fixed expected values (static fixture) or illustrative examples of live data formatting?
- **OQ-5 Progress indicator meaning:** What fill proportion should each circular indicator show (for example, 3 of 6 for sick leave)? What does the ring represent for the Regular vacation (no total given) and Overtime vacation (0h) cards?
- **OQ-6 Card title casing:** The ticket uses "Regular Vacation Card" in headings but the label "Regular vacation". Confirm the exact displayed casing is `Regular vacation`, `Overtime vacation`, `Sick leave`.
- **OQ-7 Validation method and environment:** Should validation target this Vacation Portal app (local run) or the reference URL https://onehub.epam.com/epm-vts-web/dashboard? Is automated verification (unit and end-to-end tests) expected, or manual visual checks only?
- **OQ-8 "Top right" definition:** Is `+ Add request` required to be at the right end of the same header row as the tabs, and are there viewport or responsive expectations?

## Risks
- **R-1:** Missing reference screenshot makes "styling" and "design standards" criteria unverifiable (OQ-2).
- **R-2:** Ambiguous "etc." could lead to missing pills or an incorrect count set (OQ-1).
- **R-3:** Treating "e.g." values as fixed could cause false failures if data is meant to be dynamic (OQ-4).
- **R-4:** Reference URL is an internal EPAM portal; it may be inaccessible to automated checks (OQ-7).
- **R-5:** The product repo already appears to implement much of this scope; without a clear definition of "done," validation may be inconclusive or generate unnecessary changes.
- **R-6:** Label and casing mismatches (for example, "Regular Vacation" vs "Regular vacation") could break exact-text checks (OQ-6).

## Traceability Map

| Ticket element | Requirement | Acceptance Criteria |
|---|---|---|
| Scope 1: tab names | FR-1, NFR-2, NFR-3 | AC-1 |
| Scope 1: `+ Add request` button | FR-2, NFR-3 | AC-2 |
| Scope 2: Regular vacation card | FR-3, FR-6 | AC-3, AC-5 |
| Scope 2: Overtime vacation card | FR-4, FR-6 | AC-3, AC-5 |
| Scope 2: Sick leave card | FR-5, FR-6 | AC-3, AC-5 |
| Scope 3: "My requests" header | FR-7 | AC-4 |
| Scope 3: category filter bar and badges | FR-8 | AC-4, AC-6 |
| Happy path steps 1 to 4 | NFR-1 | AC-5, AC-6, AC-7 |
| Ticket AC1 to AC4 | FR-1 to FR-8 | AC-1 to AC-4 |
| Ambiguities | n/a | OQ-1 to OQ-8 |
