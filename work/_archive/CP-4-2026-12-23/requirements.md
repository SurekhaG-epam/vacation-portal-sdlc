# CP-4 Requirements: [UI Validation] Vacation Portal Dashboard Overview & Navigation Tab Names Verification

Source: ticket text pasted by the user (Jira not reachable). Reference portal: https://onehub.epam.com/epm-vts-web/dashboard. The reference screenshot was not accessible.

## Summary
A system user needs the Vacation Portal dashboard to show accurate leave summary cards and correct top navigation labels. They can then review leave balances at a glance and confirm the interface matches the enterprise portal design standards. This ticket covers a static render validation of the dashboard: navigation tabs, the "+ Add request" button, three overview cards with circular progress graphics, and the "My requests" section with its category filter bar and count badges.

Existing behaviour (read-only skim of the Vacation Portal app): `src/App.tsx` already renders the four tabs, the "+ Add request" button, three leave cards from `src/data/dashboardFixture.ts`, a "My requests" heading and filter buttons with badges. The fixture holds only three filter categories (All requests 10, Regular vacation 1, Sick leave 3). There are unit tests (`src/App.test.tsx`) and an e2e spec (`e2e/dashboard.spec.js`). This is context only; whether the existing app already satisfies each requirement is for later stages to verify.

## Actors & Scenarios
- System user (employee): opens the dashboard and reviews navigation, balances and request counts.
- Validator / QA: compares the rendered dashboard with the reference portal and the ticket's expected labels and values.

Scenarios (happy path, static render):
1. The user opens the Vacation Portal dashboard page.
2. The top header shows the tabs Dashboard, Requests, Balances, Notifications.
3. Three cards show "Regular vacation" (32.1d), "Overtime vacation" (0h) and "Sick leave" (3d of 6d), each with a circular progress graphic.
4. The "+ Add request" button is visible at top right, and the "My requests" header with its category filter bar and badge counts is visible.

## Functional Requirements
- FR-1: The top navigation shall render exactly four tabs, with the labels spelled exactly "Dashboard", "Requests", "Balances", "Notifications", in that order.
- FR-2: The navigation tabs shall be styled consistently with the reference portal design (styling details per the reference screenshot).
- FR-3: A button labelled "+ Add request" shall be present in the top-right area of the header.
- FR-4: The dashboard shall render a Regular vacation card with the label "Regular vacation", a numeric balance (example 32.1d) and a circular progress indicator.
- FR-5: The dashboard shall render an Overtime vacation card with the label "Overtime vacation", a numeric hours value (example 0h) and a circular progress ring.
- FR-6: The dashboard shall render a Sick leave card with the label "Sick leave", a used-versus-total quota (example "3d of 6d") and a circular progress indicator.
- FR-7: All three cards shall be rendered on initial page load, without user interaction.
- FR-8: The dashboard shall display a "My requests" section header.
- FR-9: The dashboard shall display a category filter bar under "My requests", with one pill per category and a count badge on each pill (examples: All requests 10, Regular vacation 1, Sick leave 3).

## Non-Functional Requirements
- NFR-1: Visual consistency: labels, ordering and styling shall match the enterprise reference portal design standards.
- NFR-2: The validation covers a static render only; the displayed values must be available on first render without waiting for user action.
- NFR-3: Text labels shall match the specified spelling and capitalisation exactly, so they can be verified by automated text assertions.
- NFR-4: Progress graphics and badges shall be perceivable and verifiable (for example exposed with accessible labels) so automated and manual checks can confirm their presence.

## Acceptance Criteria
- AC-1 (proves FR-1, FR-2): Given the dashboard is loaded, when the user views the top navigation bar, then it shows exactly Dashboard, Requests, Balances, Notifications in that order, in the correct styling.
- AC-2 (proves FR-3): Given the dashboard is loaded, when the user views the header, then a "+ Add request" button is present in the top-right area.
- AC-3 (proves FR-4, FR-5, FR-6, FR-7): Given the dashboard has just loaded, when the user views the overview, then the cards "Regular vacation" (32.1d), "Overtime vacation" (0h) and "Sick leave" (3d of 6d) are each shown with their title, value and a circular progress graphic.
- AC-4 (proves FR-8, FR-9): Given the dashboard is loaded, when the user views the requests area, then the "My requests" header and all category filter pills with their count badges (for example All requests 10, Regular vacation 1, Sick leave 3) are visible.
- AC-5 (proves FR-1, FR-3, FR-4, FR-5, FR-6, FR-8, FR-9, NFR-3): Given the user opens the dashboard page, when they follow the four happy-path steps (open, check tab names, check three cards, check button and filter bar), then every check passes with exact label text.

## Out of Scope
- Navigation behaviour (clicking tabs, routing to Requests, Balances or Notifications pages).
- The "+ Add request" action and any request creation form.
- Filtering behaviour when pills are clicked, and the listing of individual requests.
- Dynamic or live data, backend or API integration, and authentication.
- Calculation of balances, quotas or progress percentages.
- Responsive or mobile layouts, unless stated by the reference.

## Open Questions
1. The reference screenshot was not accessible. What exact styling (colours, active-tab treatment, fonts, spacing, progress ring look) defines "correct styling" for FR-2 and NFR-1?
2. The ticket says "etc." after the filter counts (All requests 10, Regular vacation 1, Sick leave 3). Are there further categories (for example Overtime vacation) and what are their labels and counts? The existing fixture has only three.
3. Are the listed values (32.1d, 0h, 3d of 6d, counts) fixed expected values, or only examples ("e.g.") of data that may vary?
4. What does the progress indicator show for each card (percentage of balance remaining, used or total), and what fill level is expected, for example for 0h overtime?
5. Should the "Dashboard" tab appear as the active/selected tab on this page?
6. Is the "+ Add request" label rendered with a literal plus sign and a space exactly as written, or does the reference use an icon?
7. Which environment or URL is the Vacation Portal dashboard validated against (local app versus the reference portal URL), and is the comparison with the reference portal visual only?
8. The ticket mentions a "My requests overview section" but the scope uses the heading name "My requests"; confirm the header text is exactly "My requests".
