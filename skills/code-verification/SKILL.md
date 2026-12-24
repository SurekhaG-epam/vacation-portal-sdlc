---
name: code-verification
description: Verify code changes in the Vacation Portal by running lint, type-check, tests, build and e2e checks, comparing coverage to acceptance criteria, and reporting evidence. Use when asked to verify a change or branch, run the project checks, confirm acceptance criteria are covered by tests, or produce check evidence for a code review, PR or final sign-off.
---

# Code Verification

**Owner agent:** `comprehensive-verifier` (Stage 6); also used by `impl-plan-executor`, `peer-code-reviewer` and `pr-generator`.
Upstream: [agentic-sdlc](../agentic-sdlc/SKILL.md). Related: [react-code-development](../react-code-development/SKILL.md), [react-vite-dev](../react-vite-dev/SKILL.md).
Reports evidence only. A check counts as passed only if it was actually run.

## When to use
A change in the Vacation Portal needs objective evidence that it works before it moves to the next gate. Use it after implementation, before a PR is opened, and again at final verification. Claims of "tests pass" taken from earlier reports are not evidence.

## Inputs
- `../Vacation Portal/` — the product repo, with its lockfile and `package.json` scripts.
- The acceptance criteria in `work/<TICKET>/requirements.md`.
- The branch or diff under verification.

## Procedure
1. **Detect the package manager** from the lockfile in `../Vacation Portal/` (pnpm, yarn or npm) and read the `package.json` scripts. Do not invent scripts.
2. **Run the checks in order**, capturing exit codes and failing output:
   1. lint
   2. type-check (`tsc --noEmit` if TypeScript)
   3. unit and component tests
   4. build
   5. e2e (Playwright, if configured)
3. **Compare coverage to acceptance criteria.** Each AC needs at least one test or manual evidence.
4. **Work through the review checklist:**
   - authz on approve and reject actions
   - date, timezone and overlap handling
   - input validation
   - error and empty states
   - accessibility (labels, keyboard, contrast)
   - no stray `console.log`
   - no secrets
5. **Report the results** as a table. Say "not run" and why for any check you did not run.

## Output

```markdown
| Check | Command | Result | Notes |
|---|---|---|---|
| Type-check | `npm run typecheck` | pass | no errors |
| Unit tests | `npm test` | pass | 3 of 3 |
| Lint | not run | n/a | no lint script configured |
```

## Quality gates
- Every command in the table was run in this verification, or is marked "not run" with a reason.
- Every script used exists in `package.json`.
- Every AC maps to at least one test or recorded manual evidence.
- Failing output is quoted, not summarised away.

## Project rules
- **Never claim a check passed without having run it.**
- Do not invent scripts; use only what `package.json` defines.
- Report what is unverified as unverified rather than implicitly passing it.
