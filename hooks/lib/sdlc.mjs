// Shared SDLC rules: artifact validation, AC traceability, approvals and stage gates.
import { readFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const ticketDir = (t) => join(root, "work", t);

export const RULES = {
  1: { file: "requirements.md", sections: ["Summary", "Acceptance Criteria", "Out of Scope", "Open Questions"] },
  2: { file: "architecture.md", sections: ["Context", "Components", "Data Model", "Policy Decisions", "Risks"] },
  3: { file: "architecture-review.md", sections: ["Findings", "Unresolved Policy Decisions", "Verdict"] },
  4: { file: "impl-plan.md", sections: ["Tasks", "Test Plan", "Rollback"] },
  5: { file: "pr.md", sections: ["Description", "Review Findings", "Test Evidence"] },
  6: { file: "verification.md", sections: ["Checks Run", "Traceability", "Sign-off"] },
};

// Stages that need a recorded human approval, and the artifact that approval covers.
export const APPROVAL_ARTIFACT = { stage1: "requirements.md", stage2: "architecture.md", stage4: "impl-plan.md", stage6: "verification.md" };

const read = (p) => readFileSync(p, "utf8");
const hasHeading = (text, re) => new RegExp(`^#{1,4}\\s+${re}`, "mi").test(text);

// Text of the section whose heading matches `re`, up to the next heading of the same or higher level.
export function section(text, re) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => new RegExp(`^#{1,4}\\s+${re}`, "i").test(l));
  if (start < 0) return null;
  const level = lines[start].match(/^#+/)[0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#{1,4})\s/);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start + 1, end).join("\n");
}

const cells = (row) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

// Every AC-n defined in requirements.md must be mapped, in the plan's traceability table,
// to at least one defined task (T-n) and at least one test.
export function checkTraceability(requirementsText, planText) {
  const errors = [];
  const acSection = section(requirementsText, "Acceptance Criteria");
  const acs = [...new Set((acSection ?? "").match(/\bAC-\d+\b/g) ?? [])];
  if (!acs.length) return ["requirements.md defines no AC-n IDs under Acceptance Criteria"];

  const trace = section(planText, ".*\\btraceability\\b");
  if (trace === null) return ["impl-plan.md has no traceability section (heading containing 'traceability')"];
  const tasksSection = section(planText, "Tasks\\b") ?? "";
  const definedTasks = new Set(tasksSection.match(/\bT-\d+\b/g) ?? []);

  const rows = trace.split(/\r?\n/).filter((l) => l.trim().startsWith("|"));
  const table = rows.map(cells).filter((c) => !c.every((x) => /^:?-{2,}:?$/.test(x)));
  if (table.length < 2) return ["traceability section has no table rows"];
  const header = table[0].map((h) => h.toLowerCase());
  const taskCols = header.flatMap((h, i) => (/task/.test(h) ? [i] : []));
  const testCols = header.flatMap((h, i) => (/test/.test(h) ? [i] : []));
  if (!taskCols.length || !testCols.length) return ["traceability table needs a 'Task' column and at least one 'Test' column"];
  const body = table.slice(1);

  for (const ac of acs) {
    const matches = body.filter((r) => new RegExp(`\\b${ac}(?!\\d)`).test(r[0] ?? ""));
    if (!matches.length) { errors.push(`${ac} is not mapped in the traceability table`); continue; }
    const taskIds = matches.flatMap((r) => taskCols.flatMap((i) => (r[i] ?? "").match(/\bT-\d+\b/g) ?? []));
    if (!taskIds.length) errors.push(`${ac} maps to no task (T-n)`);
    for (const t of new Set(taskIds)) if (!definedTasks.has(t)) errors.push(`${ac} references ${t}, which is not defined in Tasks`);
    const hasTest = matches.some((r) => testCols.some((i) => !/^(|-|n\/a|none|tbd)$/i.test(r[i] ?? "")));
    if (!hasTest) errors.push(`${ac} maps to no test`);
  }
  for (const r of body) {
    for (const id of r[0]?.match(/\bAC-\d+\b/g) ?? []) if (!acs.includes(id)) errors.push(`traceability row cites ${id}, which requirements.md does not define`);
  }
  return errors;
}

// Returns an array of error strings (empty = valid) for the artifact of `stage`.
export function validateArtifact(ticket, stage) {
  const rule = RULES[stage];
  const path = join(ticketDir(ticket), rule.file);
  if (!existsSync(path)) return [`${rule.file} not found at ${path}`];
  const text = read(path);
  const errors = rule.sections
    .filter((s) => !hasHeading(text, `${s}\\b`))
    .map((s) => `missing section "${s}"`);
  if (stage === 3) {
    const m = text.match(/Unresolved Policy Decisions[\s\S]*?(?=^#{1,4}\s|$(?![\s\S]))/im);
    if (m && /^\s*[-*]\s+(?!none\b)/im.test(m[0].split("\n").slice(1).join("\n")))
      errors.push("unresolved policy decisions remain (list must be empty or 'none')");
  }
  if (stage === 4) {
    const reqPath = join(ticketDir(ticket), RULES[1].file);
    if (!existsSync(reqPath)) errors.push("cannot check traceability: requirements.md not found");
    else errors.push(...checkTraceability(read(reqPath), text));
  }
  if (/\bTODO\b|\bTBD\b/.test(text)) errors.push("contains TODO/TBD placeholders");
  return errors.map((e) => `${rule.file}: ${e}`);
}

export const sha256 = (ticket, file) => createHash("sha256").update(read(join(ticketDir(ticket), file)).replace(/\r\n/g, "\n")).digest("hex");

export function readApprovals(ticket) {
  const p = join(ticketDir(ticket), "approvals.json");
  if (!existsSync(p)) return {};
  try { return JSON.parse(read(p)); } catch { return null; }
}

// Checks one recorded approval: well-formed, and (when it carries a hash) not stale.
export function checkApproval(ticket, key, approvals) {
  const a = approvals?.[key];
  if (!a) return { error: `${key} approval is not recorded in approvals.json` };
  if (typeof a.approvedBy !== "string" || !a.approvedBy.trim()) return { error: `${key} approval has no approvedBy` };
  if (!a.at || Number.isNaN(Date.parse(a.at))) return { error: `${key} approval has no valid ISO date in "at"` };
  const file = APPROVAL_ARTIFACT[key];
  if (a.sha256) {
    if (!existsSync(join(ticketDir(ticket), file))) return { error: `${key} approval refers to ${file}, which is missing` };
    if (a.sha256 !== sha256(ticket, file)) return { error: `${key} approval is stale: ${file} changed after it was approved; revise, re-validate and re-approve` };
    return {};
  }
  return { warning: `${key} approval has no sha256 (legacy entry), so changes to ${file} after approval cannot be detected` };
}

// Which approvals and validated artifacts must exist before each agent may start.
export const GATES = {
  "requirements-documenter": { approvals: [], stages: [] },
  "system-architecture-designer": { approvals: ["stage1"], stages: [1] },
  "architecture-design-reviewer": { approvals: ["stage1", "stage2"], stages: [1, 2] },
  "impl-plan-generator": { approvals: ["stage1", "stage2"], stages: [1, 2, 3] },
  "impl-plan-executor": { approvals: ["stage1", "stage2", "stage4"], stages: [1, 2, 3, 4] },
  "peer-code-reviewer": { approvals: ["stage1", "stage2", "stage4"], stages: [1, 2, 3, 4] },
  "pr-generator": { approvals: ["stage1", "stage2", "stage4"], stages: [1, 2, 3, 4], files: ["code-review.md"] },
  "comprehensive-verifier": { approvals: ["stage1", "stage2", "stage4"], stages: [1, 2, 3, 4, 5], files: ["code-review.md"] },
};

// Returns { errors, warnings } for starting `agent` on `ticket`.
export function checkGate(ticket, agent) {
  const gate = GATES[agent];
  if (!gate) return { errors: [`unknown agent "${agent}"`], warnings: [] };
  const errors = [];
  const warnings = [];
  const approvals = readApprovals(ticket);
  if (approvals === null) errors.push("approvals.json is not valid JSON");
  else {
    for (const key of gate.approvals) {
      const r = checkApproval(ticket, key, approvals);
      if (r.error) errors.push(r.error);
      if (r.warning) warnings.push(r.warning);
    }
  }
  for (const s of gate.stages) errors.push(...validateArtifact(ticket, s));
  for (const f of gate.files ?? []) if (!existsSync(join(ticketDir(ticket), f))) errors.push(`${f} not found`);
  return { errors, warnings };
}
