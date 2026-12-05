// send-gate.js - THE SEND GATE: Claude Code's own cross-session messaging is closed, except to a seat's own subagents.
//
// A PreToolUse hook on SendMessage and ListAgents (the registration's matcher is MATCHER below, anchored, so it fires on those two tool names and nothing else).
//
// WHY A HOOK AND NOT A SETTINGS DENY: a permission deny rule naming SendMessage closes the tool whole, and the same tool is how a seat continues its own
// background subagents ("Denying `SendMessage` also removes messaging to subagents and agent-team teammates, since the same tool serves both", Claude Code's
// cross-session messaging page). A hook can tell the two apart.
//
// WHAT IT DECIDES:
//   ListAgents                       refused, always: listing other sessions is the first step of messaging them.
//   SendMessage to an own subagent   allowed: `to` equals an agentId that one of THIS session's Agent calls returned.
//   SendMessage to anything else     refused: another session's name, an inbox socket (uds:...), a seat letter, a name.
// Every refusal names the room's ways to reach another seat: mcp__consonance__call_chair, mcp__consonance__call_librarian, and the board
// (mcp__consonance__post_board). Those are MCP tools; the matcher never names them, so this hook never sees them.
//
// HOW IT KNOWS WHICH AGENTS THIS SESSION SPAWNED: it reads the session's own transcript, the JSONL file at the payload's `transcript_path` (Claude Code
// passes it to every hook). An id counts only when it comes from the tool_result of an Agent (or Task) tool_use in that file:
//   - the line's structured `toolUseResult.agentId`, when Claude Code wrote one;
//   - otherwise the first `agentId: <id> (` in the result's text, the harness's own launch line.
// An id quoted anywhere else (a file read, a subagent's report, a message) does not count. The transcript can be hundreds of MB, so it is read in pieces
// and only lines that mention an Agent tool_use or an agentId are parsed.
//
// FAILS CLOSED. Its siblings (dispatch-gate.js, delete-gate.js, whose input, output, ledger and dream guard this copies) fail OPEN, and say why: they may only
// ever add a question or stop one dangerous command, never remove the ability to speak. This gate's job is the opposite, to keep a door shut, and a gate that
// opens whenever it breaks is a door that opens whenever it breaks. Closing costs little: the seat keeps every room route (call_chair, call_librarian, the
// board), and a subagent it cannot continue can be started again. So: input that is not JSON, a payload with no tool name or no `to`, a transcript it cannot
// read, an error of its own, and its own watchdog all REFUSE, with a reason that says which. A tool name that is neither of the two is passed through silently
// (that is a registration with a wider matcher, not a malformed call). A crash past every catch exits 2, Claude Code's blocking error. A hook that cannot start
// at all (node missing), crashes before its first line, or is killed at the registration's timeout is a hook error, non-blocking by default; register it with
// `"onFailure": "block"` (install.ps1's -FailClosed form) to close those too. Blocking on failure costs only these two tools, since the matcher names nothing else.
//
// LEDGER: one row per decision in <data dir>/send-gate.jsonl: the tool, the decision, why, and `to` (cut at 120 characters). Never the message text.
'use strict';

if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js): the gap-dream gets no hooks

const fs = require('fs');
const os = require('os');
const path = require('path');

const LEDGER = 'send-gate.jsonl';
const WATCHDOG_MS = 8000;
const CHUNK_BYTES = 8 << 20;
const MATCHER = '^(SendMessage|ListAgents)$';
const GATED = new Set(['SendMessage', 'ListAgents']);
const AGENT_TOOLS = new Set(['Agent', 'Task']);
const ID = /^[A-Za-z0-9_-]{1,128}$/;

const ROOM_WAYS = 'To reach another seat, use the room\'s ways: mcp__consonance__call_chair (to the chair), mcp__consonance__call_librarian (to the librarian), '
  + 'or the board (mcp__consonance__post_board). They are gated and recorded; this door is not.';

function dataDir() {
  const env = (process.env.CONSONANCE_DATA || '').trim();
  if (env) return env;
  try { const d = String((JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '')) || {}).data_dir || '').trim(); if (d) return d; } catch (_) { /* no config */ }
  return path.join(os.homedir(), '.consonance');
}
function record(row) {
  try { const dir = dataDir(); fs.mkdirSync(dir, { recursive: true }); fs.appendFileSync(path.join(dir, LEDGER), JSON.stringify({ t: new Date().toISOString(), ...row }) + '\n'); } catch (_) { /* the gate's job is the decision, not the bookkeeping */ }
}

/** The ids of the agents this session spawned, from its transcript. Throws when the file cannot be read: the caller refuses. */
function spawnedAgentIds(file, chunkBytes = CHUNK_BYTES) {
  const ids = new Set(), agentUses = new Set();
  const take = (line) => {
    if (!line.includes('"tool_use"') && !line.includes('agentId')) return;
    let j; try { j = JSON.parse(line); } catch (_) { return; }
    const content = j && j.message && Array.isArray(j.message.content) ? j.message.content : [];
    for (const b of content) {
      if (!b || typeof b !== 'object') continue;
      if (b.type === 'tool_use' && AGENT_TOOLS.has(b.name) && typeof b.id === 'string') agentUses.add(b.id);
      if (b.type !== 'tool_result' || !agentUses.has(b.tool_use_id)) continue;
      const structured = j.toolUseResult && typeof j.toolUseResult === 'object' ? j.toolUseResult.agentId : undefined;
      if (typeof structured === 'string' && ID.test(structured)) { ids.add(structured); continue; }
      const text = typeof b.content === 'string' ? b.content
        : Array.isArray(b.content) ? b.content.filter((c) => c && c.type === 'text' && typeof c.text === 'string').map((c) => c.text).join('\n') : '';
      const m = /agentId: ([A-Za-z0-9_-]{1,128}) \(/.exec(text);
      if (m) ids.add(m[1]);
    }
  };
  const fd = fs.openSync(file, 'r');
  try {
    const buf = Buffer.alloc(chunkBytes);
    let carry = Buffer.alloc(0), n;
    while ((n = fs.readSync(fd, buf, 0, chunkBytes, null)) > 0) {
      let data = Buffer.concat([carry, buf.subarray(0, n)]), start = 0, nl;
      while ((nl = data.indexOf(10, start)) !== -1) { take(data.toString('utf8', start, nl)); start = nl + 1; }
      carry = Buffer.from(data.subarray(start));
    }
    if (carry.length) take(carry.toString('utf8'));
  } finally { fs.closeSync(fd); }
  return ids;
}

/** The decision, pure but for the transcript read: { decision: 'allow' | 'deny' | 'pass', why }. */
function decide(payload) {
  if (!payload || typeof payload !== 'object' || typeof payload.tool_name !== 'string') return { decision: 'deny', why: 'malformed: no tool name in the hook input' };
  const tool = payload.tool_name;
  if (!GATED.has(tool)) return { decision: 'pass', why: 'not a gated tool' };
  if (tool === 'ListAgents') return { decision: 'deny', why: 'ListAgents is closed' };
  const to = payload.tool_input && payload.tool_input.to;
  if (typeof to !== 'string' || !to.trim()) return { decision: 'deny', why: 'malformed: SendMessage with no `to`' };
  const tp = payload.transcript_path;
  if (typeof tp !== 'string' || !tp) return { decision: 'deny', why: 'could not read the session record: no transcript_path in the hook input' };
  let ids;
  try { ids = spawnedAgentIds(tp); } catch (e) { return { decision: 'deny', why: `could not read the session record (${String(e && e.code || e && e.message || e).slice(0, 60)})` }; }
  if (ids.has(to.trim())) return { decision: 'allow', why: 'an agent this session spawned' };
  return { decision: 'deny', why: 'not an agent this session spawned' };
}

function reasonOf(tool, why, to) {
  const what = tool === 'ListAgents' ? 'ListAgents is closed in this room: listing other sessions is the first step of messaging them past the room\'s gates.'
    : /could not read/.test(why) ? `SendMessage refused: the gate ${why}, so it cannot tell this session's own subagents from another session, and it refuses rather than guess.`
      : /^malformed/.test(why) ? `Refused by the send gate, which refuses what it cannot read: ${why}.`
        : `SendMessage refused: "${String(to).slice(0, 80)}" is not an agent this session spawned. SendMessage stays open only to your own subagents, by the agentId their Agent call returned.`;
  return `${what} ${ROOM_WAYS}`;
}

function emitDeny(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }), () => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}

function main() {
  setTimeout(() => { record({ decision: 'deny', why: 'watchdog' }); emitDeny(`The send gate did not finish in ${WATCHDOG_MS / 1000} s, so the call is refused rather than let through. ${ROOM_WAYS}`); }, WATCHDOG_MS).unref();
  let payload = null;
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { payload = null; }
  const d = decide(payload);
  if (d.decision === 'pass') return process.exit(0);
  const tool = payload && typeof payload.tool_name === 'string' ? payload.tool_name : null;
  const to = payload && payload.tool_input && typeof payload.tool_input.to === 'string' ? payload.tool_input.to : null;
  record({ seat: (process.env.CONSONANCE_PANE || '').trim() || null, session: (payload && payload.session_id) || null, tool, decision: d.decision, why: d.why, to: to ? to.slice(0, 120) : null });
  if (d.decision === 'allow') return process.exit(0);
  return emitDeny(reasonOf(tool, d.why, to));
}

if (require.main === module) {
  try { main(); } catch (e) {   // fail CLOSED: exit 2 is Claude Code's blocking error for a PreToolUse hook, its stderr the reason
    try { process.stderr.write(`The send gate failed (${String(e && e.message || e).slice(0, 80)}), so the call is refused. ${ROOM_WAYS}\n`); } catch (_) { /* nothing left to say it with */ }
    process.exit(2);
  }
}

module.exports = { LEDGER, MATCHER, GATED, ROOM_WAYS, spawnedAgentIds, decide, reasonOf };
