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
function run(w, { tool = 'mcp__consonance__call_librarian', pane = PANE_ID, stdin, env = {} } = {}) {
  const input = stdin !== undefined ? stdin : JSON.stringify({ tool_name: tool, tool_use_id: 'toolu_1', tool_input: { text: 'exo_memory/handback/x.md' } });
  const e = { ...process.env, CONSONANCE_SCRATCH: w.root, CONSONANCE_DATA: w.data, CONSONANCE_PANE: pane, ...env };
  if (pane === null) delete e.CONSONANCE_PANE;
  delete e.CONSONANCE_DREAM;
  if (env.CONSONANCE_DREAM) e.CONSONANCE_DREAM = env.CONSONANCE_DREAM;
  const r = spawnSync(process.execPath, [HOOK], { input, env: e, encoding: 'utf8', timeout: 20000 });
  return { status: r.status, out: r.stdout, err: r.stderr, note: r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null };
}
const ledger = (w) => { try { return fs.readFileSync(path.join(w.data, 'seal-reminder.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse); } catch (_) { return []; } };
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

test('folders named with the seat\'s letter but holding no LAP.json are named with the command that adopts one (scratch.js lap), since seal takes only a lap', () => withWorld((w) => {
  scratch.lap('O', 'mine', { root: w.root });
  for (const n of ['o-a', 'o-b', 'o-c']) fs.mkdirSync(path.join(w.root, n));
  fs.mkdirSync(path.join(w.root, 'other-x'));
  const t = run(w).note.additionalContext;
  assert.match(t, /3 folder\(s\) named o-\* have no LAP\.json \(seal takes only a lap\): o-a, o-b, o-c/);
  assert.ok(/ lap O a\b/.test(t), 'the adopt command for the first, with the lap id the folder name carries');
  assert.ok(!t.includes('other-x'), t);
  assert.strictEqual(ledger(w)[0].unlapped, 3);
}));

test('a seat with NO open lap but folders of its letter without LAP.json still gets the note: on 12-14 every seat on D was in this case', () => withWorld((w) => {
  fs.mkdirSync(path.join(w.root, 'o-handmade'));
  const r = run(w);
  assert.strictEqual(r.status, 0);
  assert.match(r.note.additionalContext, /1 folder\(s\) named o-\* have no LAP\.json/);
  assert.doesNotMatch(r.note.additionalContext, /open and unsealed/, 'no open-lap line when there is none');
  assert.deepStrictEqual([ledger(w)[0].open, ledger(w)[0].unlapped], [[], 1]);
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
  assert.match(r.note.additionalContext, /1 folder\(s\) of yours hold a LAP\.json that does not read/);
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
