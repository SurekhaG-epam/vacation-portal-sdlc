#!/usr/bin/env node
// PreToolUse hook (matcher: Agent). Blocks delegation to an SDLC specialist until its gate is satisfied.
// The delegation brief must contain a line "Ticket key: <KEY>".
import { readFileSync } from "node:fs";
import { GATES, checkGate } from "./lib/sdlc.mjs";

let input = {};
try { input = JSON.parse(readFileSync(0, "utf8")); } catch { process.exit(0); }
const agent = input.tool_input?.subagent_type;
if (!GATES[agent]) process.exit(0); // not an SDLC specialist: not our business

const deny = (reason) => {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } }));
  process.exit(0);
};
const ticket = String(input.tool_input?.prompt ?? "").match(/Ticket key:\s*([A-Z][A-Z0-9]*-\d+)/)?.[1];
if (!ticket) deny(`Gate check: the brief for ${agent} must contain a line "Ticket key: <KEY>" so its approvals can be verified.`);
const { errors } = checkGate(ticket, agent);
if (errors.length) deny(`Gate check BLOCKED ${agent} for ${ticket}:\n- ${errors.join("\n- ")}`);
process.exit(0);
