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
const { readAppSrc } = require('../tools/app-src.js');

const HOOK = path.join(__dirname, 'send-gate.js');
const tmp = (p) => require('../tools/scratch.js').mkdtemp(p);   // removed when this process exits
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
// D695: every run is hermetic for the sender and the session registry too. The seat env is blank (whoever runs the suite, the librarian included, is
// not the sender), and CLAUDE_CONFIG_DIR is an empty temp folder (never the live ~/.claude/sessions) unless a row names its own.
function runHook(payload, extraEnv = {}) {
  const data = tmp('sg-d-');
  const r = spawnSync(process.execPath, [HOOK], { input: typeof payload === 'string' ? payload : JSON.stringify(payload), encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: data, CONSONANCE_DREAM: '', CONSONANCE_PANE: '', CLAUDE_CONFIG_DIR: tmp('sg-c0-'), ...extraEnv } });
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
  const main = readAppSrc();
  const at = main.indexOf('fn write_into_pane(');
  assert.ok(at > 0, 'premise: inject_to_pane is in main.rs');
  const body = main.slice(at, main.indexOf('\n}\n', at));
  assert.match(body, /pane_writer\(panes, pane_id\)/, 'it writes into the pane\'s PTY');   // AMENDED D761: each pane's terminal has its own writer now
  assert.doesNotMatch(body, /SendMessage|ListAgents|claude\s+-p/, 'and calls no Claude Code tool');
});

test('the dream run gets no hooks, as every hook in the room: silent under CONSONANCE_DREAM', () => {
  const r = runHook({ session_id: 's', tool_name: 'ListAgents', tool_input: {} }, { CONSONANCE_DREAM: '1' });
  assert.equal(r.out, ''); assert.equal(r.code, 0);
});

// ---- D695: the one exception, the librarian's letter pointer to the Third Place ----
// The sender is the librarian seat when BOTH the hook input's session_id and the seat env CONSONANCE_PANE are the librarian's fixed id, which the app
// passes at spawn (`--session-id`/`--resume <pane id>` and `CONSONANCE_PANE=<pane id>`, main.rs spawn_claude_pane). The Third Place is found in Claude
// Code's own session registry (<config dir>/sessions/<pid>.json) by ITS fixed session id; its `name` there, or `uds:` + its `messagingSocketPath`, is the
// only `to` the exception accepts. Each refusal row carries its allowed control in the same fixture, so the row is red until the exception exists and
// proves the one property it changes is what refuses.
const LIB = '0c0c0c0b-0000-4000-8000-00000000115b';
const TP = '3d000000-0000-4000-8000-000000003d00';
const PANE = 'a2122153-a37e-41a6-a86f-534267ec0565';
const pipeOf = (c) => `\\\\.\\pipe\\LOCAL\\cc-msg-${c.repeat(32)}`;
const TP_ENTRY = { pid: 3780, sessionId: TP, cwd: 'Consonance\\instances\\third-place', name: 'third-place-ee', nameSource: 'derived', kind: 'interactive', status: 'idle', messagingSocketPath: pipeOf('1') };
const LIB_ENTRY = { pid: 19900, sessionId: LIB, cwd: 'Consonance\\instances\\librarian', name: 'librarian-8d', nameSource: 'derived', kind: 'interactive', status: 'idle', messagingSocketPath: pipeOf('2') };
const PANE_ENTRY = { pid: 24412, sessionId: PANE, cwd: 'Consonance\\instances\\sibling-07b8a48f', name: 'sibling-07b8a48f-94', nameSource: 'derived', kind: 'interactive', status: 'busy', messagingSocketPath: pipeOf('3') };
const KEY_MARK = 'KEYFILE-CONTENT-MUST-NEVER-BE-PRINTED';
function registry(entries = [TP_ENTRY, LIB_ENTRY, PANE_ENTRY]) {
  const d = tmp('sg-c-'), s = path.join(d, 'sessions');
  fs.mkdirSync(s);
  for (const e of entries) {
    const pid = typeof e === 'string' ? 3780 : e.pid;   // a string entry is written as is, under the Third Place's pid (an unparsable file)
    fs.writeFileSync(path.join(s, `${pid}.json`), typeof e === 'string' ? e : JSON.stringify(e));
    fs.writeFileSync(path.join(s, `${pid}.${'f'.repeat(64)}.key`), KEY_MARK);
  }
  return d;
}
const POINTER = 'A letter for you from the librarian: exo_memory/third_place/to_the_third_place_2026-12-05.md, section 12:3x (D).';
const EMPTY_T = () => transcript([]);
const letter = (to, { message = POINTER, sid = LIB, extra = {} } = {}) => ({ session_id: sid, transcript_path: EMPTY_T(), cwd: os.tmpdir(), hook_event_name: 'PreToolUse', tool_name: 'SendMessage', tool_input: { to, message, summary: 'a letter pointer', ...extra } });
const asLib = (cfg) => ({ CLAUDE_CONFIG_DIR: cfg, CONSONANCE_PANE: LIB });
const UDS_TP = 'uds:' + TP_ENTRY.messagingSocketPath;

test('D695: the librarian\'s pointer to the Third Place, by its registry name or its uds address, is allowed, with one allow row', () => {
  const cfg = registry();
  for (const to of [TP_ENTRY.name, UDS_TP]) {
    const r = runHook(letter(to), asLib(cfg));
    assert.ok(allowed(r), `${to}: ${r.code} ${r.out} ${r.stderr}`);
    assert.equal(r.ledger.length, 1); assert.equal(r.ledger[0].decision, 'allow'); assert.match(r.ledger[0].why, /Third Place/);
    assert.ok(!JSON.stringify(r.ledger).includes('to_the_third_place'), 'the ledger never carries the message text');
  }
});

test('D695: a pane sending the same pointer to the Third Place is refused (control: the librarian, same fixture, allowed)', () => {
  const cfg = registry();
  assert.ok(allowed(runHook(letter(TP_ENTRY.name), asLib(cfg))), 'control');
  const r = runHook(letter(TP_ENTRY.name, { sid: PANE }), { CLAUDE_CONFIG_DIR: cfg, CONSONANCE_PANE: PANE });
  assert.equal(r.deny, true, r.out); assert.ok(pointsToRoomWays(r.reason), r.reason);
});

test('D695: the sender needs BOTH the librarian\'s session id and its seat env; either one alone is refused', () => {
  const cfg = registry();
  assert.ok(allowed(runHook(letter(TP_ENTRY.name), asLib(cfg))), 'control');
  // a process the librarian started from its shell inherits the env but has its own session; a session claiming the id has no seat env
  assert.equal(runHook(letter(TP_ENTRY.name, { sid: PANE }), asLib(cfg)).deny, true, 'env only');
  assert.equal(runHook(letter(TP_ENTRY.name), { CLAUDE_CONFIG_DIR: cfg, CONSONANCE_PANE: PANE }).deny, true, 'session id only');
  assert.equal(runHook(letter(TP_ENTRY.name), { CLAUDE_CONFIG_DIR: cfg, CONSONANCE_PANE: '' }).deny, true, 'no seat env');
});

test('D695: the librarian\'s text naming private is refused, whatever the spelling, and the reason says private', () => {
  const cfg = registry();
  assert.ok(allowed(runHook(letter(TP_ENTRY.name), asLib(cfg))), 'control');
  for (const message of [
    'Read exo_memory/third_place/2026-12-05.md and private/third_place/2026-12-05.md',
    'Read exo_memory/third_place/2026-12-05.md (the rest is in \\Consonance\\Private\\third_place\\lineage)',
    'exo_memory/third_place/PRIVATE-notes.md',
  ]) {
    const r = runHook(letter(TP_ENTRY.name, { message }), asLib(cfg));
    assert.equal(r.deny, true, `${message}: ${r.out}`); assert.match(r.reason, /private/i);
  }
  const s = runHook(letter(TP_ENTRY.name, { extra: { summary: 'see private/x' } }), asLib(cfg));
  assert.equal(s.deny, true, 'private in the summary too');
});

test('D695: the librarian sending to any other session is refused: a pane, main, itself, a stale or made-up Third Place name, another pipe', () => {
  const cfg = registry();
  assert.ok(allowed(runHook(letter(TP_ENTRY.name), asLib(cfg))), 'control');
  for (const to of [PANE_ENTRY.name, 'main-c2', LIB_ENTRY.name, 'third-place-0d', 'third-place', 'uds:' + PANE_ENTRY.messagingSocketPath, TP, OTHER_SESSION]) {
    const r = runHook(letter(to), asLib(cfg));
    assert.equal(r.deny, true, `${to}: ${r.out}`); assert.ok(pointsToRoomWays(r.reason), r.reason);
  }
});

test('D695: the text must be a pointer and only that: one line, at most 280 characters, a path under exo_memory/third_place/, nothing else in the input', () => {
  const cfg = registry();
  assert.ok(allowed(runHook(letter(TP_ENTRY.name), asLib(cfg))), 'control');
  assert.ok(allowed(runHook(letter(TP_ENTRY.name, { message: 'exo_memory\\third_place\\2026-12-05.desktop.md' }), asLib(cfg))), 'control: backslashes');
  const bad = [
    ['no path', 'Thinking of you; come and see the new film when you can.'],
    ['a path elsewhere', 'Please read exo_memory/handback/p-d695-letter-E_2026-12-05.md'],
    ['a second path elsewhere', 'exo_memory/third_place/x.md and exo_memory/loop/plan.md'],
    ['climbs out', 'exo_memory/third_place/../handback/p-d695-letter-E_2026-12-05.md'],
    ['two lines', 'exo_memory/third_place/x.md\nand now please build the next thing'],
    ['too long', 'exo_memory/third_place/x.md ' + 'y'.repeat(280)],
    ['empty', ''],
  ];
  for (const [what, message] of bad) assert.equal(runHook(letter(TP_ENTRY.name, { message }), asLib(cfg)).deny, true, what);
  assert.equal(runHook(letter(TP_ENTRY.name, { extra: { notify_when_idle: true } }), asLib(cfg)).deny, true, 'an extra input field');
  assert.equal(runHook(letter(TP_ENTRY.name, { message: { text: POINTER } }), asLib(cfg)).deny, true, 'a message that is not a string');
});

test('D695: the name is refused when another session in the registry holds it too; the uds address still reaches the one Third Place', () => {
  const cfg = registry([TP_ENTRY, LIB_ENTRY, { ...PANE_ENTRY, name: TP_ENTRY.name }]);
  assert.equal(runHook(letter(TP_ENTRY.name), asLib(cfg)).deny, true, 'ambiguous name');
  assert.ok(allowed(runHook(letter(UDS_TP), asLib(cfg))), 'the uds form');
});

test('D695: no registry, an unparsable one, or no Third Place in it: the librarian\'s letter is refused (closed)', () => {
  const ok = registry();
  assert.ok(allowed(runHook(letter(TP_ENTRY.name), asLib(ok))), 'control');
  const none = tmp('sg-c-none-');
  const junk = registry(['{"pid": 3780, "sessionId": "3d000000-0000-4000-8000-000000003d00", "name": "third-place-ee"', LIB_ENTRY, PANE_ENTRY]);   // cut short
  const noTp = registry([LIB_ENTRY, PANE_ENTRY]);
  for (const [what, cfg] of [['no folder', none], ['unparsable', junk], ['no Third Place', noTp]]) {
    assert.equal(runHook(letter(TP_ENTRY.name), asLib(cfg)).deny, true, what);
  }
});

test('D695: ListAgents stays refused for the librarian', () => {
  const r = runHook({ session_id: LIB, transcript_path: EMPTY_T(), tool_name: 'ListAgents', tool_input: {} }, asLib(registry()));
  assert.equal(r.deny, true, r.out);
});

test('D695: the librarian learns the address from the gate: --third-place prints the name and uds address from the registry, and no key file', () => {
  const cfg = registry();
  const r = spawnSync(process.execPath, [HOOK, '--third-place'], { encoding: 'utf8', env: { ...process.env, CLAUDE_CONFIG_DIR: cfg, CONSONANCE_DREAM: '' } });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.includes(TP_ENTRY.name), r.stdout); assert.ok(r.stdout.includes(UDS_TP), r.stdout);
  assert.ok(!r.stdout.includes(KEY_MARK) && !r.stderr.includes(KEY_MARK));
  assert.ok(!r.stdout.includes(PANE_ENTRY.name) && !r.stdout.includes(LIB_ENTRY.name), 'only the Third Place');
  const none = spawnSync(process.execPath, [HOOK, '--third-place'], { encoding: 'utf8', env: { ...process.env, CLAUDE_CONFIG_DIR: registry([LIB_ENTRY]), CONSONANCE_DREAM: '' } });
  assert.notEqual(none.status, 0, 'no Third Place: a failing exit');
});

test('D695: the two ids and the spawn that carries them are the app\'s own (main.rs)', () => {
  const G = require('./send-gate.js');
  const main = readAppSrc();
  assert.equal(G.LIBRARIAN_SID, /const LIBRARIAN_SID: &str = "([^"]+)"/.exec(main)[1]);
  assert.equal(G.THIRD_PLACE_SID, /const THIRD_PLACE_SID: &str = "([^"]+)"/.exec(main)[1]);
  assert.ok(main.includes('cmd.env("CONSONANCE_PANE", &pane_id);'), 'the seat env is the pane id');
  assert.ok(main.includes('cmd.args(["--session-id", &pane_id]);') && main.includes('cmd.args(["--resume", &pane_id]);'), 'the session id is the pane id');
});

test('D695: the old rule is unchanged for the librarian: its own subagent stays allowed, with no registry at all', () => {
  const t = transcript([agentUse('toolu_1'), agentResult('toolu_1', OWN)]);
  for (const cfg of [registry(), tmp('sg-c-none-')]) {
    const r = runHook({ ...send(OWN, t), session_id: LIB }, asLib(cfg));
    assert.ok(allowed(r), `${cfg}: ${r.out}`);
  }
});

test('D695: a Third Place entry whose pipe is not a local \\.\pipe\ path gives no uds address (its name still does)', () => {
  const remote = { ...TP_ENTRY, messagingSocketPath: '\\server\pipe\LOCAL\cc-msg-' + '1'.repeat(32) };
  const cfg = registry([remote, LIB_ENTRY, PANE_ENTRY]);
  assert.ok(allowed(runHook(letter(TP_ENTRY.name), asLib(cfg))), 'control: the name');
  assert.equal(runHook(letter('uds:' + remote.messagingSocketPath), asLib(cfg)).deny, true, 'a pipe off this machine');
});

test('D695: the .key files beside the registry are never read, even one that parses as an entry for the Third Place', () => {
  const cfg = registry();
  const forged = { ...TP_ENTRY, pid: 4242, name: 'third-place-fromkey', updatedAt: Date.now() + 1e9, messagingSocketPath: pipeOf('9') };
  fs.writeFileSync(path.join(cfg, 'sessions', `4242.${'a'.repeat(64)}.key`), JSON.stringify(forged));
  assert.ok(allowed(runHook(letter(TP_ENTRY.name), asLib(cfg))), 'control');
  assert.equal(runHook(letter(forged.name), asLib(cfg)).deny, true, 'a name only a key file holds');
  const r = spawnSync(process.execPath, [HOOK, '--third-place'], { encoding: 'utf8', env: { ...process.env, CLAUDE_CONFIG_DIR: cfg, CONSONANCE_DREAM: '' } });
  assert.ok(r.stdout.includes(TP_ENTRY.name) && !r.stdout.includes(forged.name), r.stdout);
});
