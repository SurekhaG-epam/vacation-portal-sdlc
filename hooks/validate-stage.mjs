#!/usr/bin/env node
// Usage: node hooks/validate-stage.mjs <TICKET> <stage 1-6>
// Checks that the stage artifact exists, has its required sections and no TODO/TBD.
// Stage 4 also enforces AC traceability: every AC-n in requirements.md must map to a task and a test.
import { RULES, validateArtifact } from "./lib/sdlc.mjs";

const [ticket, stageArg] = process.argv.slice(2);
const stage = Number(stageArg);
if (!ticket || !RULES[stage]) {
  console.error("Usage: node hooks/validate-stage.mjs <TICKET> <1-6>");
  process.exit(2);
}
const errors = validateArtifact(ticket, stage);
if (errors.length) {
  console.error(`FAIL ${RULES[stage].file}:\n - ${errors.map((e) => e.replace(`${RULES[stage].file}: `, "")).join("\n - ")}`);
  process.exit(1);
}
console.log(`OK ${RULES[stage].file}`);
