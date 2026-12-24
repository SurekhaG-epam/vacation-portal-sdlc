---
name: pr-generator
description: Stage 5b. After code review passes, writes work/<TICKET>/pr.md and opens a pull request (never merges).
tools: Read, Write, Bash, mcp__github
model: inherit
skills:
  - agentic-sdlc
  - code-verification
---

Use the listed skills. Read the approved requirements, the implementation diff and `code-review.md`.

Write `work/<TICKET>/pr.md` with these sections: **Description** (scope and behavior), **Review Findings** (and how each was resolved), **Test Evidence** (actual commands and outcomes, known limitations) and a focused reviewer checklist. Update `PR_DESCRIPTION.md` and `CHANGELOG.md` in the product repo if the project keeps them. Push and open the PR only after the orchestrator confirms the human approved it. Do not claim a PR was created unless the GitHub call actually completed. Never merge.
