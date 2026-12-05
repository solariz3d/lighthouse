// send-gate.test.js - node --test consonance/hooks/send-gate.test.js
//
// The hook is run as it is installed: spawned with a PreToolUse payload on stdin, its stdout read as Claude Code reads it. Each transcript is a fixture in a
// temp folder, written in the shape Claude Code writes: an assistant line with the Agent tool_use, then a user line with its tool_result (and, on newer
// builds, a structured toolUseResult beside it). The ledger goes to a temp data folder, never the live one.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'send-gate.js');
const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), p));
const OWN = 'a0123456789abcdef';
const OTHER_SESSION = 'sibling-0000aaaa-a2';
const PIPE = 'uds:\\\\.\\pipe\\LOCAL\\cc-msg-00000000000000000000000000000000';

const agentUse = (id) => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', id, name: 'Agent', input: { description: 'd', prompt: 'p' } }] } });
const launchedText = (agentId) => `Async agent launched successfully.\nagentId: ${agentId} (internal ID - do not mention to user. Use SendMessage with to: '${agentId}', summary: '<recap>' to continue this agent.)\nThe agent is working in the background.`;
const agentResult = (useId, agentId, { structured = true } = {}) => ({
  type: 'user',
  message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: useId, content: [{ type: 'text', text: launchedText(agentId) }] }] },
  ...(structured ? { toolUseResult: { agentId, status: 'async_launched', isAsync: true } } : {}),
});
const otherUse = (id, name) => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', id, name, input: { file_path: 'x' } }] } });
const otherResult = (useId, text) => ({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: useId, content: text }] } });

function transcript(lines) {
  const d = tmp('sg-t-'), f = path.join(d, 'session.jsonl');
  fs.writeFileSync(f, lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
  return f;
}
function runHook(payload, extraEnv = {}) {
  const data = tmp('sg-d-');
  const r = spawnSync(process.execPath, [HOOK], { input: typeof payload === 'string' ? payload : JSON.stringify(payload), encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: data, CONSONANCE_DREAM: '', ...extraEnv } });
  const out = (r.stdout || '').trim(); let j = null; try { j = out ? JSON.parse(out) : null; } catch (_) { /* not JSON */ }
  const hso = j && j.hookSpecificOutput;
  let ledger = []; try { ledger = fs.readFileSync(path.join(data, 'send-gate.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map((s) => JSON.parse(s)); } catch (_) { /* none */ }
  return { code: r.status, out, stderr: r.stderr, deny: !!(hso && hso.permissionDecision === 'deny'), reason: hso && hso.permissionDecisionReason, ledger };
}
const send = (to, transcriptPath) => ({ session_id: 's', transcript_path: transcriptPath, cwd: os.tmpdir(), hook_event_name: 'PreToolUse', tool_name: 'SendMessage', tool_input: { to, message: 'hello', summary: 'hi' } });
const allowed = (r) => r.code === 0 && !r.deny && r.out === '';
const pointsToRoomWays = (reason) => /call_chair/.test(reason) && /call_librarian/.test(reason) && /board/.test(reason);

test('SendMessage to an agent this session spawned (the id its Agent call returned) is allowed', () => {
  const t = transcript([agentUse('toolu_1'), agentResult('toolu_1', OWN)]);
  const r = runHook(send(OWN, t));
  assert.ok(allowed(r), `allowed: ${r.code} ${r.out} ${r.stderr}`);
  assert.equal(r.ledger.length, 1); assert.equal(r.ledger[0].decision, 'allow');
});

test('the id is also read from the result text alone, where a result line carries no structured toolUseResult', () => {
  const t = transcript([agentUse('toolu_1'), agentResult('toolu_1', OWN, { structured: false })]);
  assert.ok(allowed(runHook(send(OWN, t))));
});

test('SendMessage to a session name is refused, and the reason points to call_chair, call_librarian and the board', () => {
  const t = transcript([agentUse('toolu_1'), agentResult('toolu_1', OWN)]);
  for (const to of [OTHER_SESSION, PIPE, 'MAIN', 'librarian']) {
    const r = runHook(send(to, t));
    assert.equal(r.deny, true, `${to}: ${r.out}`);
    assert.ok(pointsToRoomWays(r.reason), r.reason);
  }
});

test('an id that appears only in some other tool\'s output (a file read that quotes one) does not count as spawned', () => {
  const t = transcript([otherUse('toolu_9', 'Read'), otherResult('toolu_9', launchedText(OTHER_SESSION))]);
  assert.equal(runHook(send(OTHER_SESSION, t)).deny, true);
});

test('ListAgents is refused, whatever its input, and the reason points to the room\'s ways', () => {
  const t = transcript([agentUse('toolu_1'), agentResult('toolu_1', OWN)]);
  for (const input of [{}, { cursor: 'x' }]) {
    const r = runHook({ session_id: 's', transcript_path: t, tool_name: 'ListAgents', tool_input: input });
    assert.equal(r.deny, true, r.out); assert.ok(pointsToRoomWays(r.reason), r.reason);
  }
});

test('malformed input is refused (closed): not JSON, no tool_name, no `to`', () => {
  const t = transcript([agentUse('toolu_1'), agentResult('toolu_1', OWN)]);
  for (const p of ['not json', '', JSON.stringify({ tool_input: { to: OWN } }), JSON.stringify({ tool_name: 'SendMessage', transcript_path: t, tool_input: {} })]) {
    const r = runHook(p);
    assert.equal(r.deny, true, `${JSON.stringify(p)}: ${r.code} ${r.out}`);
  }
});

test('an unreadable session record is refused (closed), and the reason says the record could not be read', () => {
  for (const tp of [undefined, path.join(tmp('sg-x-'), 'missing.jsonl')]) {
    const r = runHook(send(OWN, tp));
    assert.equal(r.deny, true, r.out); assert.match(r.reason, /could not read/i); assert.ok(pointsToRoomWays(r.reason));
  }
});

test('a long record is read in pieces: an id whose line straddles a piece boundary, last in the file, is still found', () => {
  const filler = Array.from({ length: 400 }, (_, i) => otherResult('toolu_f' + i, 'x'.repeat(97)));
  const t = transcript([...filler, agentUse('toolu_1'), agentResult('toolu_1', OWN)]);
  const G = require('./send-gate.js');
  for (const chunk of [7, 64, 1000, 1 << 20]) assert.ok(G.spawnedAgentIds(t, chunk).has(OWN), `chunk ${chunk}`);
  assert.ok(allowed(runHook(send(OWN, t))));
});

test('app delivery is untouched: the hook passes every other tool through silently, the room\'s MCP verbs included', () => {
  for (const name of ['mcp__consonance__chair_inject', 'mcp__consonance__call_librarian', 'mcp__consonance__call_chair', 'mcp__consonance__post_board', 'Agent', 'Bash']) {
    const r = runHook({ session_id: 's', tool_name: name, tool_input: { text: 'x' } });
    assert.ok(allowed(r), `${name}: ${r.code} ${r.out}`);
    assert.equal(r.ledger.length, 0, `${name} leaves no row`);
  }
});

test('app delivery is untouched: the registration\'s matcher names only the two tools, and the app\'s pane write is a PTY write, not a tool call', () => {
  const G = require('./send-gate.js');
  const re = new RegExp(G.MATCHER);
  for (const n of ['SendMessage', 'ListAgents']) assert.ok(re.test(n), n);
  for (const n of ['mcp__consonance__chair_inject', 'mcp__consonance__call_librarian', 'mcp__x__SendMessage', 'SendMessageX', 'Agent']) assert.ok(!re.test(n), n);
  const main = fs.readFileSync(path.join(__dirname, '..', 'src-tauri', 'src', 'main.rs'), 'utf8');
  const at = main.indexOf('fn inject_to_pane(');
  assert.ok(at > 0, 'premise: inject_to_pane is in main.rs');
  const body = main.slice(at, main.indexOf('\n}\n', at));
  assert.match(body, /sess\.writer/, 'it writes into the pane\'s PTY');
  assert.doesNotMatch(body, /SendMessage|ListAgents|claude\s+-p/, 'and calls no Claude Code tool');
});

test('the dream run gets no hooks, as every hook in the room: silent under CONSONANCE_DREAM', () => {
  const r = runHook({ session_id: 's', tool_name: 'ListAgents', tool_input: {} }, { CONSONANCE_DREAM: '1' });
  assert.equal(r.out, ''); assert.equal(r.code, 0);
});
