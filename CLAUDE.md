# Vacation Portal — SDLC Orchestration Workspace

This workspace drives Jira tickets for the Vacation Portal through a gated, multi-agent SDLC.
The product repository lives elsewhere (`../Vacation Portal/`) and must NOT be modified from
Stages 1–3. Code changes (Stage 4+) happen only on a feature branch in that repo, with the
user's explicit go-ahead.

## Layout
- `.claude/agents/*.md` — the orchestrator + 8 specialist subagents
- `skills/<name>/SKILL.md` — reusable skills the agents load
- `hooks/` — session-start injection and artifact validation
- `.mcp.json` — Jira (Atlassian), GitHub, Playwright MCP servers
- `work/<TICKET>/` — per-ticket artifacts and `approvals.json`
- `.claude/rules/` — topic- and path-scoped rules: `react-typescript` (tech stack), `testing` (test standards)

## How to run a ticket
Read `.claude/agents/agentic-sdlc-orchestrator.md` and follow it for the Jira key the user gives.
Claude Code loads the subagents in `.claude/agents/` natively.

## Commands
Workspace (run here):
- Validate an artifact: `node hooks/validate-stage.mjs <TICKET> <stage 1-6>` (stage 4 also checks every `AC-n` is mapped to a task and a test)
- Check a gate before starting an agent: `node hooks/check-gate.mjs <TICKET> <agent>`
- Record a human approval: `node hooks/approve.mjs <TICKET> <1|2|4|6> "<name>"` (never edit `approvals.json` by hand)

Product repo (`../Vacation Portal/`, Stage 4b+ only, on a feature branch):
- `npm run typecheck` — `tsc --noEmit` (this is the lint gate; no ESLint/Prettier is configured)
- `npm run test` — Vitest (jsdom + Testing Library)
- `npm run build` — Vite build
- `npm run test:e2e` — Playwright
- `npm run check` — typecheck + test + build
- Commit hook: `git config core.hooksPath .githooks` (pre-commit runs artifact checks, typecheck, unit tests, build, Playwright)
- Run typecheck, test, build and test:e2e for any code change; report the exact commands and outcomes.

## Tech stack and standards
- React 19 + TypeScript + Vite; tests with Vitest, Testing Library and Playwright.
- ES modules (`"type": "module"`); follow the formatting already present in the file you edit
  (2-space indent, double quotes, semicolons). Do not add formatters or reformat unrelated code.
- Inspect existing code and config before adding structure; reuse existing components and fixtures.
- Preserve exact user-facing labels and values.

## Rules
- Stages are sequential; every gate needs explicit human approval recorded in `approvals.json`. Never infer approval.
- Delegation to an SDLC specialist is blocked by a PreToolUse hook (`.claude/settings.json`) unless its approvals and artifacts are valid; briefs must contain `Ticket key: <KEY>`.
- Do not claim Jira/Confluence/GitHub was read or changed unless the authenticated MCP call actually completed.
- Treat `.mcp.json` as the only source of MCP capabilities; availability depends on server startup and auth.
- Preserve exact UI labels: tabs `Dashboard`, `Requests`, `Balances`, `Notifications`; cards `Regular vacation`, `Overtime vacation`, `Sick leave`; action `+ Add request`; heading `My requests`; badges `All requests` 10, `Regular vacation` 1, `Sick leave` 3.
