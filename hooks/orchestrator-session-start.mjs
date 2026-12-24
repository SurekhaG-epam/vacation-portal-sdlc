#!/usr/bin/env node
// SessionStart hook for the Vacation Portal SDLC orchestrator.
// Reads the hook payload on stdin, scans work/<TICKET>/ for stage artifacts,
// and injects a workflow summary as additionalContext.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const workDir = join(root, "work");

const STAGES = [
  { n: 1, name: "Requirements", file: "requirements.md", gate: "Human approval" },
  { n: 2, name: "Architecture", file: "architecture.md", gate: "Architecture review" },
  { n: 3, name: "Architecture review", file: "architecture-review.md", gate: "Unresolved policy decisions = 0" },
  { n: 4, name: "Impl plan + execution", file: "impl-plan.md", gate: "Design review" },
  { n: 5, name: "Code review + PR", file: "pr.md", gate: "Code verification" },
  { n: 6, name: "Comprehensive verification", file: "verification.md", gate: "Final sign-off" },
];

try { readFileSync(0, "utf8"); } catch { /* stdin optional */ }

const tickets = existsSync(workDir)
  ? readdirSync(workDir).filter((d) => !d.startsWith("_") && statSync(join(workDir, d)).isDirectory())
  : [];

const lines = ["# Vacation Portal SDLC — session summary", ""];
if (!tickets.length) {
  lines.push("No tickets in progress. Give the orchestrator a Jira key (e.g. VP-123) to start Stage 1.");
} else {
  for (const t of tickets) {
    const dir = join(workDir, t);
    const done = STAGES.filter((s) => existsSync(join(dir, s.file)));
    const next = STAGES.find((s) => !existsSync(join(dir, s.file)));
    const approvals = existsSync(join(dir, "approvals.json"))
      ? readFileSync(join(dir, "approvals.json"), "utf8").trim()
      : "{}";
    lines.push(`## ${t}`);
    lines.push(`- Artifacts: ${done.map((s) => s.file).join(", ") || "none"}`);
    lines.push(next ? `- Next: Stage ${next.n} (${next.name}); gate after it: ${next.gate}` : "- All stages have artifacts; check final sign-off.");
    lines.push(`- Gate approvals: ${approvals}`);
    lines.push("");
  }
}
lines.push("Rules: run stages in order; never skip a gate; record approvals in work/<TICKET>/approvals.json;");
lines.push("validate each artifact with `node hooks/validate-stage.mjs <TICKET> <stage-number>`.");

process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: lines.join("\n") },
  })
);
