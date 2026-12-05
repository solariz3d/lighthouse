// fetch-foreground.js - A BACKGROUND FETCH MUST NOT TAKE WEB-FETCH.
//
// A PreToolUse hook on Agent. It DENIES an Agent call whose subagent_type is "web-fetch" and whose run_in_background is true (the
// boolean, or the string "true"). Every other Agent call, and every other tool, passes with no output.
//
// WHY: on this build of Claude Code the built-in web-fetch agent runs in the foreground whatever the call asks. Asked for the
// background, it still holds the calling turn until the fetch is done, and a turn held inside a tool call cannot take a ring, a
// stop or anything else until it returns. Measured across the panes' own subagent records, every web-fetch run was foreground
// and every other type asked for the background ran there. The deny's reason says what to do instead, so the model re-issues the
// call either in the foreground (it waits, on purpose) or as a general-purpose agent in the background.
//
// When a later build honours the flag for web-fetch, this gate is wrong and should be removed: it refuses nothing else.
//
// Fails OPEN, as delete-gate.js and dispatch-gate.js do: unreadable or malformed input, an unexpected shape, an error of its own or
// a hang past the watchdog all exit 0 with no output, so the call goes ahead. Pattern copied from delete-gate.js (the dream gate,
// the watchdog, stdin as JSON, the deny written as hookSpecificOutput and exit 0).
'use strict';

if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js): the gap-dream gets no hooks

const fs = require('fs');

const WATCHDOG_MS = 4000;
const REASON = "web-fetch runs in the foreground on this build. For a fetch you don't wait on, use a general-purpose agent with run_in_background.";

/** The decision for one PreToolUse payload: 'deny' or 'pass'. */
function decide(payload) {
  if (!payload || typeof payload !== 'object' || payload.tool_name !== 'Agent') return 'pass';
  const input = payload.tool_input;
  if (!input || typeof input !== 'object') return 'pass';
  const background = input.run_in_background === true || input.run_in_background === 'true';
  return input.subagent_type === 'web-fetch' && background ? 'deny' : 'pass';
}

function emitDeny(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }), () => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}
function main() {
  setTimeout(() => process.exit(0), WATCHDOG_MS).unref();   // fail OPEN on a hang
  let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return process.exit(0); }
  if (decide(payload) !== 'deny') return process.exit(0);
  return emitDeny(REASON);
}

if (require.main === module) { try { main(); } catch (_) { process.exit(0); } }   // fail OPEN, without exception

module.exports = { REASON, decide };
