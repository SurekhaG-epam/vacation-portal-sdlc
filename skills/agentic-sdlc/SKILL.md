---
name: agentic-sdlc
description: Apply the conventions of the gated six-stage Vacation Portal SDLC workflow, covering artifact paths, gate and approval format, traceability IDs and handoff rules. Use when running a Jira ticket through the SDLC stages, writing or reviewing a stage artifact, recording an approval, or checking what a stage must produce before the next one starts.
---

# Agentic SDLC

**Owner agent:** `agentic-sdlc-orchestrator` (coordinates all six stages).
Downstream: [react-code-development](../react-code-development/SKILL.md), [react-vite-dev](../react-vite-dev/SKILL.md), [code-verification](../code-verification/SKILL.md).
Also loaded by `requirements-documenter`, `system-architecture-designer`, `architecture-design-reviewer`, `impl-plan-generator`, `impl-plan-executor` and `pr-generator`, so artifacts, gates and approvals follow one convention. `peer-code-reviewer` and `comprehensive-verifier` get these rules from the orchestrator's gate protocol.

## When to use
A Jira ticket for the Vacation Portal is moving through the gated stages, and an agent needs to know where its artifact goes, which gate follows it, and how approval is recorded. Also use it to audit a ticket folder before a gate, since missing artifacts, missing IDs and leftover TODOs are the usual reasons a stage is sent back.

## Inputs
- The Jira ticket key, used as `<TICKET>`.
- `work/<TICKET>/` — the per-ticket folder with the prior stages' artifacts and `approvals.json`.
- `../Vacation Portal/` — the product repo, read-only until Stage 4 is approved.

## Procedure
1. **Keep artifacts in `work/<TICKET>/`:** `requirements.md`, `architecture.md`, `architecture-review.md`, `impl-plan.md`, `code-review.md`, `pr.md`, `verification.md`, `approvals.json`.
2. **Follow the stage order and gates:**
   1. Requirements → human approval.
   2. Architecture → architecture review gate.
   3. Reviewer → zero unresolved policy decisions.
   4. Plan and execution → design review gate.
   5. Code review and PR → code verification gate.
   6. Verification → final sign-off.
3. **Record approvals** only with `node hooks/approve.mjs <TICKET> <1|2|4|6> "<name>"`, after an explicit human message. Keys are `stage1`, `stage2`, `stage4`, `stage6`, each with `approvedBy`, `at` and the artifact's `sha256`; an artifact edited after approval makes the approval stale.
4. **Keep traceability.** Every AC maps to a requirement, a design element, a task, and a test. Use the IDs `FR-n`, `NFR-n`, `AC-n`, and `T-n`. `impl-plan.md` needs a traceability table (heading containing "traceability") whose first column starts with each `AC-n` and which has a `Task` column (defined `T-n`) and at least one non-empty `Test` column; `validate-stage.mjs <TICKET> 4` enforces it.
5. **Leave no TODO/TBD** in artifacts. Unknowns go under "Open Questions" or "Unresolved Policy Decisions".
6. **Validate** each artifact with `node hooks/validate-stage.mjs <TICKET> <stage>`, and check `node hooks/check-gate.mjs <TICKET> <agent>` before starting an agent. The brief must contain `Ticket key: <KEY>`.
7. **Respect the repo boundary.** The product repo `../Vacation Portal/` is read-only until Stage 4 is approved.

## Output
`approvals.json` entries use this shape:

```json
{
  "stage1": { "approvedBy": "<name>", "at": "<ISO date>" }
}
```

## Quality gates
- Every stage artifact exists in `work/<TICKET>/` and passes `validate-stage.mjs` before its gate is presented.
- Every approval in `approvals.json` has `approvedBy`, `at` and a matching `sha256`, and came from a human message.
- Every AC traces to a requirement, a design element, a task and a test (checked for the plan by the validator).
- No artifact contains TODO or TBD.

## Project rules
- **Stages are sequential.** Never start a stage before the previous gate is recorded.
- **No product-repo edits before Stage 4 approval.**
- **Approval is never inferred.** If a human has not said yes, the gate stays open.
