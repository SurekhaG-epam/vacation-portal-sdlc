---
paths: ["**/*.test.ts", "**/*.test.tsx", "**/e2e/**", "**/playwright.config.js"]
---
# Testing

- Query by accessible role and name (`getByRole`, `getByLabelText`); avoid brittle CSS selectors and arbitrary waits/timeouts.
- Unit tests: Vitest + Testing Library, reusing `src/test/setup.js`.
- E2E: Playwright; assert exact user-facing labels.
- Report exact commands run and their outcomes; never claim green without running them.
