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
//   THE ONE EXCEPTION (D695)         allowed: the LIBRARIAN's letter pointer to the THIRD PLACE, when all three hold (`thirdPlaceLetter`):
//     - the sender is the librarian seat: the hook input's session_id AND the seat env CONSONANCE_PANE are both LIBRARIAN_SID. The app passes both at
//       spawn (main.rs spawn_claude_pane: `--session-id`/`--resume <pane id>` and `CONSONANCE_PANE=<pane id>`); the model can change neither. Either alone
//       is refused: a process the librarian starts from its shell inherits the env but has its own session id.
//     - `to` is the Third Place's session: read from Claude Code's own session registry (<config dir>/sessions/<pid>.json, the file ListAgents lists
//       from), the entry whose sessionId is THIRD_PLACE_SID, the app's fixed id for it. `to` must be that entry's `name` (refused when any other entry
//       holds the same name) or `uds:` + its local-pipe `messagingSocketPath`. Only `<digits>.json` files are read, never the `.key` files beside them.
//     - the text is a pointer and only that (`isThirdPlacePointer`): one line, 1..280 characters, at least one path under exo_memory/third_place/, no
//       other exo_memory path, no `..`, and "private" nowhere in the message or the summary; no input field but to, message and summary.
//     Why: his 12:51 "but shouldnt you be able to?" and the librarian's 12:52 ruling (librarian/2026-12-05.md:26). L299 cut the librarian's only line to
//     the Third Place, and the board never reaches it. THIRD_PLACE.md (11-07): the seats come back as company; nobody comes in to steer, assign work or
//     report what was taken up. The gate can check a pointer's shape; whether what it points to steers is the librarian's to keep.
//     The librarian learns the `to` without ListAgents from this file: `node send-gate.js --third-place` prints the Third Place's name and uds address
//     from the same registry (the name and the pipe path only; neither is a credential).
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
// D695: the app's fixed session ids (main.rs LIBRARIAN_SID, THIRD_PLACE_SID; a test row pins them to the source).
const LIBRARIAN_SID = '0c0c0c0b-0000-4000-8000-00000000115b';
const THIRD_PLACE_SID = '3d000000-0000-4000-8000-000000003d00';
const POINTER_MAX = 280;
const LETTER_KEYS = new Set(['to', 'message', 'summary']);
const LOCAL_PIPE = /^\\\\\.\\pipe\\[^\\/]+(\\[^\\/]+)*$/;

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

/** Claude Code's session registry folder: CLAUDE_CONFIG_DIR's, else ~/.claude's, `sessions`. */
function sessionsDir(env = process.env) {
  const c = String(env.CLAUDE_CONFIG_DIR || '').trim();
  return path.join(c || path.join(os.homedir(), '.claude'), 'sessions');
}

/** The registry's entries, from `<digits>.json` files only (never the `.key` files). Throws when the folder cannot be read; an unparsable file is skipped,
 *  which can only take an address away, never add one. */
function registryEntries(dir) {
  const out = [];
  for (const f of fs.readdirSync(dir)) {
    if (!/^\d+\.json$/.test(f)) continue;
    try { const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); if (j && typeof j === 'object') out.push(j); } catch (_) { /* skipped: see above */ }
  }
  return out;
}

/** The Third Place's addresses now: { name, uds } of each registry entry with its session id, newest first; a name another entry also holds is null. */
function thirdPlaceAddresses(entries) {
  const tp = entries.filter((e) => e.sessionId === THIRD_PLACE_SID).sort((a, b) => (Number(b.updatedAt || b.startedAt) || 0) - (Number(a.updatedAt || a.startedAt) || 0));
  return tp.map((e) => {
    const name = typeof e.name === 'string' && e.name.trim() && !entries.some((o) => o.sessionId !== THIRD_PLACE_SID && o.name === e.name) ? e.name : null;
    const uds = typeof e.messagingSocketPath === 'string' && LOCAL_PIPE.test(e.messagingSocketPath) ? 'uds:' + e.messagingSocketPath : null;
    return { name, uds };
  });
}

/** Is this text a pointer to a file under exo_memory/third_place/ and nothing else? { ok, why }. PURE. */
function isThirdPlacePointer(message, summary) {
  if (typeof message !== 'string') return { ok: false, why: 'the message is not text' };
  const m = message.trim();
  if (/private/i.test(m) || (typeof summary === 'string' && /private/i.test(summary))) return { ok: false, why: 'it names private' };
  if (!m || m.length > POINTER_MAX) return { ok: false, why: `not a pointer: ${m ? 'over ' + POINTER_MAX + ' characters' : 'empty'}` };
  if (/[\r\n]/.test(m)) return { ok: false, why: 'not a pointer: more than one line' };
  const roots = m.match(/exo_memory[\\/][^\s'"`<>()]*/gi) || [];
  if (!roots.length) return { ok: false, why: 'not a pointer: no path under exo_memory/third_place/' };
  if (roots.some((p) => !/^exo_memory[\\/]third_place[\\/][^\\/]/i.test(p))) return { ok: false, why: 'not a pointer: it names a path outside exo_memory/third_place/' };
  if (/(^|[\\/])\.\.([\\/]|$)/.test(m)) return { ok: false, why: 'not a pointer: a path climbs out with ..' };
  return { ok: true, why: 'a pointer under exo_memory/third_place/' };
}

/** D695, the one exception. null when it does not apply (not the librarian, or `to` is not the Third Place): the old rule decides. Otherwise the decision. */
function thirdPlaceLetter(payload, env = process.env) {
  if (payload.session_id !== LIBRARIAN_SID || String(env.CONSONANCE_PANE || '').trim() !== LIBRARIAN_SID) return null;
  const input = payload.tool_input || {};
  let addrs;
  try { addrs = thirdPlaceAddresses(registryEntries(sessionsDir(env))); } catch (_) { return null; }
  const to = String(input.to).trim();
  if (!addrs.some((a) => to === a.name || to === a.uds)) return null;
  const extra = Object.keys(input).filter((k) => !LETTER_KEYS.has(k));
  if (extra.length) return { decision: 'deny', why: `the librarian's letter to the Third Place carries more than a pointer (${extra.join(', ').slice(0, 60)})` };
  const p = isThirdPlacePointer(input.message, input.summary);
  if (!p.ok) return { decision: 'deny', why: `the librarian's letter to the Third Place refused: ${p.why}` };
  return { decision: 'allow', why: 'the librarian\'s letter pointer to the Third Place (D695)' };
}

/** The decision, pure but for the transcript read: { decision: 'allow' | 'deny' | 'pass', why }. */
function decide(payload, env = process.env) {
  if (!payload || typeof payload !== 'object' || typeof payload.tool_name !== 'string') return { decision: 'deny', why: 'malformed: no tool name in the hook input' };
  const tool = payload.tool_name;
  if (!GATED.has(tool)) return { decision: 'pass', why: 'not a gated tool' };
  if (tool === 'ListAgents') return { decision: 'deny', why: 'ListAgents is closed' };
  const to = payload.tool_input && payload.tool_input.to;
  if (typeof to !== 'string' || !to.trim()) return { decision: 'deny', why: 'malformed: SendMessage with no `to`' };
  const letter = thirdPlaceLetter(payload, env);
  if (letter) return letter;
  const tp = payload.transcript_path;
  if (typeof tp !== 'string' || !tp) return { decision: 'deny', why: 'could not read the session record: no transcript_path in the hook input' };
  let ids;
  try { ids = spawnedAgentIds(tp); } catch (e) { return { decision: 'deny', why: `could not read the session record (${String(e && e.code || e && e.message || e).slice(0, 60)})` }; }
  if (ids.has(to.trim())) return { decision: 'allow', why: 'an agent this session spawned' };
  return { decision: 'deny', why: 'not an agent this session spawned' };
}

function reasonOf(tool, why, to) {
  const what = /^the librarian's letter/.test(why) ? `SendMessage refused: ${why}. The one letter allowed into the Third Place is a pointer: one line, a path under exo_memory/third_place/, nothing private, nothing that steers, assigns work or reports what was taken up.`
    : tool === 'ListAgents' ? 'ListAgents is closed in this room: listing other sessions is the first step of messaging them past the room\'s gates.'
    : /could not read/.test(why) ? `SendMessage refused: the gate ${why}, so it cannot tell this session's own subagents from another session, and it refuses rather than guess.`
      : /^malformed/.test(why) ? `Refused by the send gate, which refuses what it cannot read: ${why}.`
        : `SendMessage refused: "${String(to).slice(0, 80)}" is not an agent this session spawned. SendMessage stays open only to your own subagents, by the agentId their Agent call returned.`;
  return `${what} ${ROOM_WAYS}`;
}

function emitDeny(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }), () => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}

/** The librarian's way to learn the `to` without ListAgents: `node send-gate.js --third-place`. Prints the Third Place's name and uds address only. */
function printThirdPlace() {
  let addrs;
  try { addrs = thirdPlaceAddresses(registryEntries(sessionsDir())); } catch (e) { process.stderr.write(`could not read the session registry (${String(e && e.code || e && e.message || e).slice(0, 60)})\n`); return 1; }
  if (!addrs.length) { process.stderr.write('no Third Place session in the registry (is it open?)\n'); return 1; }
  const a = addrs[0];
  process.stdout.write(`the Third Place now (Claude Code's session registry, session ${THIRD_PLACE_SID}):\n  name  ${a.name || '(held by another session too: use the uds address)'}\n  uds   ${a.uds || '(none)'}\n`);
  return 0;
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

if (require.main === module && process.argv.includes('--third-place')) {
  process.exitCode = printThirdPlace();
} else if (require.main === module) {
  try { main(); } catch (e) {   // fail CLOSED: exit 2 is Claude Code's blocking error for a PreToolUse hook, its stderr the reason
    try { process.stderr.write(`The send gate failed (${String(e && e.message || e).slice(0, 80)}), so the call is refused. ${ROOM_WAYS}\n`); } catch (_) { /* nothing left to say it with */ }
    process.exit(2);
  }
}

module.exports = { LEDGER, MATCHER, GATED, ROOM_WAYS, LIBRARIAN_SID, THIRD_PLACE_SID, spawnedAgentIds, decide, reasonOf, sessionsDir, registryEntries, thirdPlaceAddresses, isThirdPlacePointer, thirdPlaceLetter };
