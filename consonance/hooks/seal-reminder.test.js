'use strict';
// seal-reminder.js (L363, plan_sealed_scratch_2026-12-13.md §8: "sealing is a reminder at hand-back first, and a gate only after a week runs
// clean"). Each row runs the hook as Claude Code does: a child process, the PostToolUse payload on stdin, the seat in CONSONANCE_PANE.
const { test } = require('node:test');
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'seal-reminder.js');
const scratch = require('../tools/scratch.js');
const PANE_ID = '11111111-2222-3333-4444-555555555555';

function world() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'seal-reminder-'));
  const root = path.join(base, 'scratch'), data = path.join(base, 'data');
  fs.mkdirSync(root); fs.mkdirSync(data);
  fs.writeFileSync(path.join(data, 'letters.json'), JSON.stringify({ [PANE_ID]: 'O', 'other-pane': 'E' }));
  return { base, root, data };
}
// An MCP tool's reply reaches a PostToolUse hook as a bare array of content blocks (measured on Claude Code 2.1.355 with a throwaway server).
const reply = (text) => [{ type: 'text', text }];
const DELIVERED = 'delivered to the librarian and submitted (rendered in its pane — not proof it was read)';   // main.rs ring_reply
const ACCEPTED = 'accepted: lap L1 A→B. Every out-edge\'s gates run now';   // graph.rs hand_on_exec
function run(w, { tool = 'mcp__consonance__call_librarian', resp = reply(DELIVERED), pane = PANE_ID, stdin, env = {} } = {}) {
  const input = stdin !== undefined ? stdin : JSON.stringify({ tool_name: tool, tool_use_id: 'toolu_1', tool_input: { text: 'exo_memory/handback/x.md' }, tool_response: resp });
  const e = { ...process.env, CONSONANCE_SCRATCH: w.root, CONSONANCE_DATA: w.data, CONSONANCE_PANE: pane, ...env };
  if (pane === null) delete e.CONSONANCE_PANE;
  delete e.CONSONANCE_DREAM;
  if (env.CONSONANCE_DREAM) e.CONSONANCE_DREAM = env.CONSONANCE_DREAM;
  const r = spawnSync(process.execPath, [HOOK], { input, env: e, encoding: 'utf8', timeout: 20000 });
  return { status: r.status, out: r.stdout, err: r.stderr, note: r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null };
}
const ledger = (w) => { try { return fs.readFileSync(path.join(w.data, 'seal-reminder.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse); } catch (_) { return []; } };
/** Set p and everything under it to `hours` old (children first, so a folder's own mtime is not refreshed after). */
const mk = (w, name) => { const p = path.join(w.root, name); fs.mkdirSync(p, { recursive: true }); return p; };
function old(p, hours = 72) {
  const at = new Date(Date.now() - hours * 3600e3);
  if (fs.lstatSync(p).isDirectory()) for (const n of fs.readdirSync(p)) old(path.join(p, n), hours);
  fs.utimesSync(p, at, at);
  return p;
}
const withWorld = (fn) => { const w = world(); try { return fn(w); } finally { fs.rmSync(w.base, { recursive: true, force: true }); } };

test('a ring from a lettered seat with open laps of its own gets a PostToolUse note naming each one and the dry seal command, and one ledger row', () => withWorld((w) => {
  scratch.lap('O', 'l1', { root: w.root }); scratch.lap('O', 'l2', { root: w.root });
  const r = run(w);
  assert.strictEqual(r.status, 0, r.err);
  assert.strictEqual(r.note.hookEventName, 'PostToolUse');
  const t = r.note.additionalContext;
  assert.match(t, /reminder, not a gate/);
  assert.match(t, /2 lap folder\(s\) of yours are open and unsealed/);
  assert.ok(t.includes('o-l1') && t.includes('o-l2'), t);
  assert.ok(t.includes('scratch.js') && / seal o-l1 --handback /.test(t) && /--apply/.test(t), 'the command, dry by default, with --apply named');
  const L = ledger(w);
  assert.strictEqual(L.length, 1);
  assert.deepStrictEqual([L[0].seat, L[0].letter, L[0].open, L[0].tool], [PANE_ID, 'O', ['o-l1', 'o-l2'], 'mcp__consonance__call_librarian']);
}));

test('call_chair rings get the same note: both hand-back channels remind', () => withWorld((w) => {
  scratch.lap('O', 'l1', { root: w.root });
  assert.match(run(w, { tool: 'mcp__consonance__call_chair' }).note.additionalContext, /o-l1/);
}));

test('only the ringing seat\'s own open laps are named: another seat\'s lap, a held lap and a folder without LAP.json are not', () => withWorld((w) => {
  scratch.lap('E', 'theirs', { root: w.root });
  const { dir } = scratch.lap('O', 'kept', { root: w.root }); scratch.hold(dir, 'evidence');
  fs.mkdirSync(path.join(w.root, 'o-bare'));
  scratch.lap('O', 'mine', { root: w.root });
  const t = run(w).note.additionalContext;
  assert.match(t, /1 lap folder\(s\) of yours/);
  assert.ok(t.includes('o-mine') && !t.includes('e-theirs') && !t.includes('o-kept'), t);
}));

test('a folder of the seat\'s letter with no LAP.json is named, with the adopt command, ONLY when its top or one level down was written in the last 24 h', () => withWorld((w) => {
  fs.mkdirSync(path.join(w.root, 'o-a')); fs.mkdirSync(path.join(w.root, 'o-b'));
  old(mk(w, 'o-c'));
  const d = path.join(w.root, 'o-d'); fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'f.txt'), 'x'); old(d); fs.writeFileSync(path.join(d, 'new.txt'), 'today');
  const e = path.join(w.root, 'o-e', 'sub'); fs.mkdirSync(e, { recursive: true }); old(path.join(w.root, 'o-e'));
  fs.writeFileSync(path.join(e, 'deep.txt'), 'today'); old(e); fs.utimesSync(path.join(e, 'deep.txt'), new Date(), new Date());   // two levels down: not looked at
  fs.mkdirSync(path.join(w.root, 'other-x'));
  const t = run(w).note.additionalContext;
  assert.match(t, /3 folder\(s\) named o-\* were written in the last 24 h and have no LAP\.json \(seal takes only a lap\): o-a, o-b, o-d\./);
  assert.ok(/ lap O a\b/.test(t), 'the adopt command for the first, with the lap id the folder name carries');
  assert.ok(!t.includes('o-c') && !t.includes('o-e') && !t.includes('other-x'), t);
  assert.strictEqual(ledger(w)[0].unlapped, 3);
}));

test('a quiet seat prints nothing: no open lap, and only unlapped or broken folders older than 24 h, is silence with no ledger row', () => withWorld((w) => {
  old(mk(w, 'o-x'));
  const b = path.join(w.root, 'o-broken-old'); fs.mkdirSync(b); fs.writeFileSync(path.join(b, 'LAP.json'), '{ broken'); old(b);
  fs.mkdirSync(path.join(w.root, 'e-recent'));   // another seat's recent folder is not this seat's
  const r = run(w);
  assert.strictEqual(r.status, 0, r.err);
  assert.strictEqual(r.out, '');
  assert.deepStrictEqual(ledger(w), []);
}));

test('an open lap is named however old: the narrowing is for folders without a LAP.json only', () => withWorld((w) => {
  old(scratch.lap('O', 'ancient', { root: w.root }).dir, 24 * 40);
  old(mk(w, 'o-x'));
  const t = run(w).note.additionalContext;
  assert.match(t, /1 lap folder\(s\) of yours are open and unsealed: o-ancient\./);
  assert.doesNotMatch(t, /no LAP\.json/, 'the old unlapped folder is janitor (g)\'s list, not the ring\'s');
  assert.deepStrictEqual([ledger(w)[0].open, ledger(w)[0].unlapped], [['o-ancient'], 0]);
}));

test('silent, exit 0, no ledger row: a tool that is not a ring, a seat with no letter, no CONSONANCE_PANE, nothing open, and the dream gate', () => withWorld((w) => {
  fs.mkdirSync(path.join(w.root, 'unrelated'));
  for (const opts of [{ tool: 'Bash' }, { pane: 'no-letter-pane' }, { pane: null }, {}]) {
    const r = run(w, opts); assert.strictEqual(r.status, 0); assert.strictEqual(r.out, '', JSON.stringify(opts));
  }
  scratch.lap('O', 'mine', { root: w.root });
  const d = run(w, { env: { CONSONANCE_DREAM: '1' } }); assert.strictEqual(d.status, 0); assert.strictEqual(d.out, '');
  assert.deepStrictEqual(ledger(w), []);
}));

test('fails open: a malformed payload, a broken LAP.json, a missing scratch root and a missing letters.json each exit 0 and never throw a note out', () => withWorld((w) => {
  assert.deepStrictEqual([run(w, { stdin: '{ not json' }).status, run(w, { stdin: '{ not json' }).out], [0, '']);
  fs.mkdirSync(path.join(w.root, 'o-broken')); fs.writeFileSync(path.join(w.root, 'o-broken', 'LAP.json'), '{ broken');
  scratch.lap('O', 'fine', { root: w.root });
  const r = run(w); assert.strictEqual(r.status, 0); assert.ok(r.note.additionalContext.includes('o-fine') && !r.note.additionalContext.includes('o-broken'), 'a lap whose LAP.json cannot be read is never named (lap() refuses it)');
  // amended 12-14 (the 24 h narrowing): a broken LAP.json is counted only when its folder was written in the last 24 h, and the line says so
  assert.match(r.note.additionalContext, /1 folder\(s\) of yours written in the last 24 h hold a LAP\.json that does not read/);
  assert.deepStrictEqual([run(w, { env: { CONSONANCE_SCRATCH: path.join(w.base, 'gone') } }).out], ['']);
  fs.unlinkSync(path.join(w.data, 'letters.json'));
  assert.deepStrictEqual([run(w).status, run(w).out], [0, '']);
}));

test('more than eight open laps: eight are named and the rest counted, so the note stays short', () => withWorld((w) => {
  for (let i = 1; i <= 11; i++) scratch.lap('O', 'n' + String(i).padStart(2, '0'), { root: w.root });
  const t = run(w).note.additionalContext;
  assert.match(t, /11 lap folder\(s\) of yours/);
  assert.ok(t.includes('o-n08') && !t.includes('o-n09'), t);
  assert.match(t, /and 3 more/);
}));

test('a ring that was refused or not delivered gets no note and no ledger row, whatever words the app refused it in', () => withWorld((w) => {
  scratch.lap('O', 'l1', { root: w.root });
  const LIB = 'mcp__consonance__call_librarian', CHAIR = 'mcp__consonance__call_chair', HAND = 'mcp__consonance__hand_on';
  for (const [tool, text] of [
    [LIB, 'refused: use hand_on: your lap\'s graph carries your hand-back (the attempt was posted to the board)'],
    [CHAIR, 'refused: use hand_on: your lap\'s graph carries your hand-back (the attempt was posted to the board)'],
    [CHAIR, 'the Main orchestrator is not awake — nothing was delivered'],
    [LIB, 'delivery failed: the pipe is closed'],
    [LIB, 'chair actuator did not reply within 15s'],
    [LIB, 'queued for 1111 — waiting on an open dialog'],
    [LIB, 'written to the librarian — UNCONFIRMED (no render yet, or its input box could not be read; verify before treating as delivered)'],
    [HAND, 'refused: x.md is not a file — write your hand-back first, then hand it on'],
    [HAND, 'no graph is registered for this lap: the chair registers one (graph-registry.jsonl is empty or missing)'],
    [HAND, 'returned to you (form only, 1 of 2): lap L1 A\'s hand-back is red only on its form, so nothing was recorded'],
  ]) {
    const r = run(w, { tool, resp: reply(text) });
    assert.deepStrictEqual([r.status, r.out], [0, ''], text);
  }
  for (const resp of [null, [], {}, 7, [null]]) assert.strictEqual(run(w, { resp }).out, '', 'a reply that says nothing');
  assert.deepStrictEqual(ledger(w), []);
}));

test('an accepted hand_on is a ring: the note names the open lap, and says accepted, not delivered', () => withWorld((w) => {
  scratch.lap('O', 'l1', { root: w.root });
  const t = run(w, { tool: 'mcp__consonance__hand_on', resp: reply(ACCEPTED) }).note.additionalContext;
  assert.match(t, /o-l1/);
  assert.match(t, /Your hand_on was accepted/);
  assert.doesNotMatch(t, /delivered/);
  assert.strictEqual(ledger(w)[0].tool, 'mcp__consonance__hand_on');
}));

test('the reply is read as a string or as { content: [...] } too', () => withWorld((w) => {
  scratch.lap('O', 'l1', { root: w.root });
  for (const resp of [DELIVERED, { content: reply(DELIVERED) }]) assert.match(run(w, { resp }).note.additionalContext, /Your ring was delivered/);
}));
