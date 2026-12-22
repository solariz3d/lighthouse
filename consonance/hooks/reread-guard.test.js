'use strict';
// reread-guard.js: a PreToolUse hook on Read that refuses a lettered pane's second whole read of a file it already holds in context.
// Each row runs the hook as Claude Code does: a child process, the PreToolUse payload on stdin, the seat in CONSONANCE_PANE. The transcript
// is built from TRANSCRIPT and COMPACTED below, whose lines carry the shapes Claude Code writes (a whole read, a ranged read, a read that
// failed as too large with is_error and a string toolUseResult, and an auto compaction's boundary and summary), copied from real
// transcripts with their text shortened.
const { test } = require('node:test');
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'reread-guard.js');
const TRANSCRIPT = String.raw`
{"parentUuid":null,"isSidechain":false,"type":"user","message":{"role":"user","content":"Your packet: read the file and build the piece."},"uuid":"u-0001","timestamp":"{{T0}}","sessionId":"{{SID}}"}
{"parentUuid":"u-0001","isSidechain":false,"type":"assistant","message":{"role":"assistant","content":[{"type":"tool_use","id":"toolu_whole_1","name":"Read","input":{"file_path":"{{FILE}}"},"caller":{"type":"direct"}}]},"uuid":"a-0002","timestamp":"{{T1}}","sessionId":"{{SID}}"}
{"parentUuid":"a-0002","isSidechain":false,"type":"user","message":{"role":"user","content":[{"tool_use_id":"toolu_whole_1","type":"tool_result","content":"1\tline one\n2\tline two\n3\tline three"}]},"uuid":"u-0003","timestamp":"{{T1}}","toolUseResult":{"type":"text","file":{"filePath":"{{FILE}}","content":"line one\nline two\nline three","numLines":3,"startLine":1,"totalLines":3}},"sessionId":"{{SID}}"}
{"parentUuid":"u-0003","isSidechain":false,"type":"assistant","message":{"role":"assistant","content":[{"type":"tool_use","id":"toolu_ranged_2","name":"Read","input":{"file_path":"{{RANGED}}","offset":2,"limit":1},"caller":{"type":"direct"}}]},"uuid":"a-0004","timestamp":"{{T1}}","sessionId":"{{SID}}"}
{"parentUuid":"a-0004","isSidechain":false,"type":"user","message":{"role":"user","content":[{"tool_use_id":"toolu_ranged_2","type":"tool_result","content":"2\tline two"}]},"uuid":"u-0005","timestamp":"{{T1}}","toolUseResult":{"type":"text","file":{"filePath":"{{RANGED}}","content":"line two","numLines":1,"startLine":2,"totalLines":3}},"sessionId":"{{SID}}"}
{"parentUuid":"u-0005","isSidechain":false,"type":"assistant","message":{"role":"assistant","content":[{"type":"tool_use","id":"toolu_failed_3","name":"Read","input":{"file_path":"{{FAILED}}"},"caller":{"type":"direct"}}]},"uuid":"a-0006","timestamp":"{{T1}}","sessionId":"{{SID}}"}
{"parentUuid":"a-0006","isSidechain":false,"type":"user","message":{"role":"user","content":[{"tool_use_id":"toolu_failed_3","type":"tool_result","content":"File content (31877 tokens) exceeds maximum allowed tokens (25000). Use offset and limit parameters to read specific portions of the file.","is_error":true}]},"uuid":"u-0007","timestamp":"{{T1}}","toolUseResult":"Error: File content (31877 tokens) exceeds maximum allowed tokens (25000).","sessionId":"{{SID}}"}
`.trimStart();
const COMPACTED = String.raw`
{"parentUuid":null,"logicalParentUuid":"u-0007","isSidechain":false,"type":"system","subtype":"compact_boundary","content":"Conversation compacted","level":"info","compactMetadata":{"trigger":"auto","preTokens":226765,"postTokens":23800},"uuid":"s-0008","timestamp":"{{T2}}","sessionId":"{{SID}}"}
{"parentUuid":"s-0008","isSidechain":false,"type":"user","message":{"role":"user","content":"This session is being continued from a previous conversation that ran out of context. The summary below covers the earlier portion of the conversation."},"isCompactSummary":true,"uuid":"u-0009","timestamp":"{{T2}}","sessionId":"{{SID}}"}
`.trimStart();
const PANE_ID = '11111111-2222-3333-4444-555555555555';
const MAIN_SID = '0c0c0c0a-0000-4000-8000-000000000a01';
const LIBRARIAN_SID = '0c0c0c0b-0000-4000-8000-00000000115b';
const THIRD_PLACE_SID = '3d000000-0000-4000-8000-000000003d00';
const HARMONIA_SID = '4a000000-0000-4000-8000-0000004a4a01';

function world() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'reread-guard-'));
  const data = path.join(base, 'data'), files = path.join(base, 'files');
  fs.mkdirSync(data); fs.mkdirSync(files);
  fs.writeFileSync(path.join(data, 'letters.json'), JSON.stringify({
    [PANE_ID]: 'A', [MAIN_SID]: 'D', [LIBRARIAN_SID]: 'M', [THIRD_PLACE_SID]: 'N', [HARMONIA_SID]: 'R',
  }));
  const file = path.join(files, 'packet.md'), ranged = path.join(files, 'ranged.md'), failed = path.join(files, 'big.md');
  for (const f of [file, ranged, failed]) fs.writeFileSync(f, 'line one\nline two\nline three');
  return { base, data, file, ranged, failed, transcript: path.join(base, 'session.jsonl') };
}
const withWorld = (fn) => { const w = world(); try { return fn(w); } finally { fs.rmSync(w.base, { recursive: true, force: true }); } };

/** Write the session transcript from TRANSCRIPT (and COMPACTED), its reads stamped `at` (after the hook's first pass, as in a real session). */
function writeTranscript(w, { at = new Date(Date.now() + 1000), compacted = false } = {}) {
  const fill = (text) => text.split('{{SID}}').join(PANE_ID)
    .split('{{FILE}}').join(JSON.stringify(w.file).slice(1, -1))
    .split('{{RANGED}}').join(JSON.stringify(w.ranged).slice(1, -1))
    .split('{{FAILED}}').join(JSON.stringify(w.failed).slice(1, -1))
    .split('{{T0}}').join(new Date(at.getTime() - 1000).toISOString())
    .split('{{T1}}').join(at.toISOString())
    .split('{{T2}}').join(new Date(at.getTime() + 1000).toISOString());
  let text = fill(TRANSCRIPT);
  if (compacted) text += fill(COMPACTED);
  fs.writeFileSync(w.transcript, text);
}

function payload(w, { file = w.file, input = {}, extra = {}, tool = 'Read', event = 'PreToolUse' } = {}) {
  return JSON.stringify({
    session_id: PANE_ID, transcript_path: w.transcript, cwd: w.base, permission_mode: 'bypassPermissions',
    hook_event_name: event, tool_name: tool, tool_input: { file_path: file, ...input }, tool_use_id: 'toolu_now', ...extra,
  });
}
function run(w, stdin, { pane = PANE_ID, env = {} } = {}) {
  const e = { ...process.env, CONSONANCE_DATA: w.data, CONSONANCE_PANE: pane, ...env };
  delete e.CONSONANCE_DREAM;
  if (pane === null) delete e.CONSONANCE_PANE;
  Object.assign(e, env);
  const r = spawnSync(process.execPath, [HOOK], { input: stdin, env: e, encoding: 'utf8', timeout: 20000 });
  const hso = r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null;
  return { status: r.status, out: r.stdout, err: r.stderr, hso, denied: !!(hso && hso.permissionDecision === 'deny') };
}

/** The usual session: the hook passes the first whole read, then the transcript shows that read done. */
function firstReadDone(w, opts = {}) {
  const first = run(w, payload(w));
  assert.strictEqual(first.out, '', 'the first whole read passes');
  writeTranscript(w, opts);
}

test('a second whole read of an unchanged file is refused', () => withWorld((w) => {
  firstReadDone(w);
  const r = run(w, payload(w));
  assert.strictEqual(r.status, 0);
  assert.ok(r.denied, `refused: ${r.out}`);
}));

test('the refusal names when the file was read and tells the seat to read a line range', () => withWorld((w) => {
  const at = new Date(Date.now() + 1000);
  firstReadDone(w, { at });
  const reason = run(w, payload(w)).hso.permissionDecisionReason;
  assert.ok(reason.includes(at.toISOString().slice(11, 19)), `names the time of the read: ${reason}`);
  assert.ok(/line range/.test(reason) && /offset/.test(reason) && /limit/.test(reason), `asks for a range: ${reason}`);
}));

test('a ranged read of the same file passes', () => withWorld((w) => {
  firstReadDone(w);
  for (const input of [{ offset: 2, limit: 1 }, { offset: 2 }, { limit: 2 }]) {
    assert.strictEqual(run(w, payload(w, { input })).out, '', `passes: ${JSON.stringify(input)}`);
  }
}));

test('a file changed since its read passes, by size and by mtime alone', () => withWorld((w) => {
  firstReadDone(w);
  fs.appendFileSync(w.file, '\nline four');
  assert.strictEqual(run(w, payload(w)).out, '', 'a longer file passes');
  writeTranscript(w, { at: new Date(Date.now() + 2000) });
  assert.ok(run(w, payload(w)).denied, 'and once re-read, the guard holds again (the rows below are not vacuous)');
  const st = fs.statSync(w.file);
  fs.utimesSync(w.file, st.atime, new Date(st.mtimeMs + 5000));
  assert.strictEqual(run(w, payload(w)).out, '', 'the same size with a new mtime passes');
}));

test('a whole read after a compaction passes', () => withWorld((w) => {
  firstReadDone(w, { compacted: true });
  assert.strictEqual(run(w, payload(w)).out, '');
}));

test('the first whole read of a file passes, and a file the transcript shows only ranged or failed passes', () => withWorld((w) => {
  writeTranscript(w);
  assert.strictEqual(run(w, payload(w)).out, '', 'no earlier pass recorded: the first read');
  for (const file of [w.ranged, w.failed]) {
    run(w, payload(w, { file }));
    writeTranscript(w, { at: new Date(Date.now() + 1000) });
    assert.strictEqual(run(w, payload(w, { file })).out, '', `passes: ${path.basename(file)}`);
  }
}));

test('a whole read the hook passed before the transcript\'s read is the one that counts: a pass recorded after it lets the read through', () => withWorld((w) => {
  // The transcript's read predates the hook's record (the hook was installed mid-session): nothing says the size and mtime are that read's.
  writeTranscript(w, { at: new Date(Date.now() - 60000) });
  assert.strictEqual(run(w, payload(w)).out, '', 'passes and records');
  assert.strictEqual(run(w, payload(w)).out, '', 'still passes: the record is newer than the read');
}));

test('a seat that is not a lettered pane is never refused (MAIN, the librarian, the Third Place, Harmonia, no pane, an unknown pane)', () => withWorld((w) => {
  for (const pane of [MAIN_SID, LIBRARIAN_SID, THIRD_PLACE_SID, HARMONIA_SID, null, '99999999-0000-0000-0000-000000000000']) {
    run(w, payload(w), { pane });
    writeTranscript(w);
    assert.strictEqual(run(w, payload(w), { pane }).out, '', `passes for ${pane}`);
  }
}));

test('a read inside a subagent passes: its context is its own', () => withWorld((w) => {
  firstReadDone(w);
  assert.strictEqual(run(w, payload(w, { extra: { agent_id: 'a1b2c3', agent_type: 'room-reader' } })).out, '');
}));

test('a transcript it cannot read fails open: the read passes and a row says why', () => withWorld((w) => {
  firstReadDone(w);
  fs.rmSync(w.transcript);
  const r = run(w, payload(w));
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '', 'passes');
  const rows = fs.readFileSync(path.join(w.data, 'reread-guard.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.ok(rows.some((x) => x.decision === 'open' && /transcript/.test(x.why)), JSON.stringify(rows));
}));

test('each refusal is recorded for the measure', () => withWorld((w) => {
  firstReadDone(w);
  run(w, payload(w));
  const rows = fs.readFileSync(path.join(w.data, 'reread-guard.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.ok(rows.some((x) => x.decision === 'refuse' && x.letter === 'A' && typeof x.bytes === 'number'), JSON.stringify(rows));
}));

test('another tool, another event, bad JSON and the dream all pass with no output, exit 0', () => withWorld((w) => {
  firstReadDone(w);
  for (const [label, stdin, env] of [
    ['Write', payload(w, { tool: 'Write' })], ['PostToolUse', payload(w, { event: 'PostToolUse' })],
    ['bad JSON', '{not json'], ['dream', payload(w), { CONSONANCE_DREAM: '1' }],
  ]) {
    const r = run(w, stdin, { env });
    assert.strictEqual(r.status, 0, label);
    assert.strictEqual(r.out, '', label);
  }
}));

/** One read of w.file as the transcript records it: the call, then its result with `file` as toolUseResult.file (none when it says nothing). */
function readLines(w, id, input, file, at = new Date(Date.now() + 1000)) {
  const base = { isSidechain: false, timestamp: at.toISOString(), sessionId: PANE_ID };
  return [
    { ...base, type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', id, name: 'Read', input: { file_path: w.file, ...input } }] } },
    { ...base, type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: 'text' }] }, ...(file ? { toolUseResult: { type: 'text', file: { filePath: w.file, content: 'text', ...file } } } : {}) },
  ].map((e) => JSON.stringify(e) + '\n').join('');
}
const PAGE = { numLines: 330, startLine: 1, totalLines: 1469 }, ALL = { numLines: 1469, startLine: 1, totalLines: 1469 };

test('a read that returned only the first page is not a whole read: the next read passes, with allow_large or without', () => withWorld((w) => {
  for (const input of [{}, { allow_large: true }]) {
    run(w, payload(w));
    fs.writeFileSync(w.transcript, readLines(w, 'toolu_page', {}, PAGE));
    assert.strictEqual(run(w, payload(w, { input })).out, '', `passes: ${JSON.stringify(input)}`);
  }
}));

test('a read whose record does not say how much came back is not taken as whole', () => withWorld((w) => {
  for (const file of [null, {}, { numLines: 3 }, { totalLines: 3 }]) {
    run(w, payload(w));
    fs.writeFileSync(w.transcript, readLines(w, 'toolu_unsaid', {}, file));
    assert.strictEqual(run(w, payload(w)).out, '', `passes: ${JSON.stringify(file)}`);
  }
}));

test('a read that reached the end is whole, asked with allow_large or not, and a later first page does not undo it', () => withWorld((w) => {
  run(w, payload(w));
  for (const input of [{}, { allow_large: true }]) {
    fs.writeFileSync(w.transcript, readLines(w, 'toolu_all', input, ALL) + readLines(w, 'toolu_page', {}, PAGE));
    for (const again of [{}, { allow_large: true }]) assert.ok(run(w, payload(w, { input: again })).denied, `refused: ${JSON.stringify([input, again])}`);
  }
}));

const pad = (bytes) => JSON.stringify({ type: 'user', message: { role: 'user', content: 'x'.repeat(bytes) } }) + '\n';
test('only the end of a long transcript is read: a whole read further back than the bound passes, one inside it is refused', () => withWorld((w) => {
  const far = pad(9 * 1024 * 1024);
  run(w, payload(w));
  fs.writeFileSync(w.transcript, far + readLines(w, 'toolu_all', {}, ALL));
  assert.ok(run(w, payload(w)).denied, 'a read inside the bound is seen in a long transcript');
  fs.writeFileSync(w.transcript, readLines(w, 'toolu_all', {}, ALL) + far);
  assert.strictEqual(run(w, payload(w)).out, '', 'a read before the bound cannot be seen, so the next one passes');
}));

test('the bound cuts at any byte: a read counts only when its call and its result are both inside, and a compaction after it still undoes it', () => withWorld((w) => {
  const { lastWholeRead, keyOf } = require('./reread-guard.js');
  const read = readLines(w, 'toolu_all', {}, ALL), tail = pad(10), key = keyOf(w.file);
  const seen = (text, bound) => { fs.writeFileSync(w.transcript, text); return !!lastWholeRead(w.transcript, key, bound); };
  const inside = Buffer.byteLength(read + tail);
  assert.strictEqual(seen(pad(500) + read + tail, inside + 1), true, 'both lines inside');
  for (const cut of [1, 40, read.indexOf('\n') + 10, inside - 5]) assert.strictEqual(seen(pad(500) + read + tail, inside - cut), false, `cut ${cut} bytes into the read`);
  assert.strictEqual(seen(pad(500) + read + JSON.stringify({ type: 'system', subtype: 'compact_boundary' }) + '\n', 1e6), false, 'a compaction after it');
}));
