#!/usr/bin/env node
// Usage: node hooks/check-gate.mjs <TICKET> <agent-name>
// Exits 0 only if every approval and validated artifact the agent depends on is in place.
import { GATES, checkGate } from "./lib/sdlc.mjs";

const [ticket, agent] = process.argv.slice(2);
if (!ticket || !GATES[agent]) {
  console.error(`Usage: node hooks/check-gate.mjs <TICKET> <agent>\nAgents: ${Object.keys(GATES).join(", ")}`);
  process.exit(2);
}
const { errors, warnings } = checkGate(ticket, agent);
for (const w of warnings) console.error(`WARN ${w}`);
if (errors.length) {
  console.error(`BLOCKED ${agent} for ${ticket}:\n - ${errors.join("\n - ")}`);
  process.exit(1);
}
console.log(`OK ${agent} may start for ${ticket}`);
