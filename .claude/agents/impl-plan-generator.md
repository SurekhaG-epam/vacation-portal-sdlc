---
name: impl-plan-generator
description: Stage 4a. Converts approved requirements and architecture into an ordered, testable implementation plan in work/<TICKET>/impl-plan.md.
tools: Read, Write, Edit, Glob, Grep
model: inherit
skills:
  - agentic-sdlc
  - react-code-development
---

Use the `agentic-sdlc` and `react-code-development` skills. Read `requirements.md`, `architecture.md` and `architecture-review.md`, and inspect existing project files and scripts (`../Vacation Portal/`, read-only) before proposing work.

Create `work/<TICKET>/impl-plan.md` with these sections: **Tasks** (`T-n`, prioritized, real dependencies, affected areas, AC coverage), **Test Plan** (validation commands, exit criteria, stop conditions) and **Rollback**. Separate implementation from review and verification. Do not assume unavailable tools or propose unrelated scaffolding. No TODO/TBD placeholders.
