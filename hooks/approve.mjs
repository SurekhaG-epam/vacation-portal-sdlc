#!/usr/bin/env node
// Usage: node hooks/approve.mjs <TICKET> <1|2|4|6> "<approver name>"
// Run ONLY after the human has explicitly approved. Refuses if the artifact fails validation,
// and stores the artifact's sha256 so later edits invalidate the approval.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { APPROVAL_ARTIFACT, RULES, validateArtifact, readApprovals, sha256, ticketDir } from "./lib/sdlc.mjs";

const [ticket, stageArg, name] = process.argv.slice(2);
const key = `stage${stageArg}`;
if (!ticket || !APPROVAL_ARTIFACT[key] || !name?.trim()) {
  console.error(`Usage: node hooks/approve.mjs <TICKET> <${Object.keys(APPROVAL_ARTIFACT).map((k) => k.slice(5)).join("|")}> "<approver name>"`);
  process.exit(2);
}
const stage = Number(stageArg);
const errors = validateArtifact(ticket, stage);
if (errors.length) {
  console.error(`REFUSED: ${RULES[stage].file} fails validation:\n - ${errors.join("\n - ")}`);
  process.exit(1);
}
const approvals = readApprovals(ticket);
if (approvals === null) { console.error("REFUSED: approvals.json is not valid JSON"); process.exit(1); }
approvals[key] = { approvedBy: name.trim(), at: new Date().toISOString().slice(0, 10), sha256: sha256(ticket, APPROVAL_ARTIFACT[key]) };
mkdirSync(ticketDir(ticket), { recursive: true });
writeFileSync(join(ticketDir(ticket), "approvals.json"), JSON.stringify(approvals, null, 2) + "\n");
console.log(`Recorded ${key} for ${ticket} (${APPROVAL_ARTIFACT[key]} sha256 ${approvals[key].sha256.slice(0, 12)}…)`);
