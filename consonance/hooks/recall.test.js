// recall.test.js — the recall hook (recall.js), run as a real process against a fixture room in a stranger's home.
// Each test writes its own home: ~/.consonance.json naming a data_dir (where the ledger goes) and a room_path (the room's
// exo_memory/BOOT.md, whose folder is the corpus). Nothing here reads the real room or the real ledger.
// None of these messages is one the hook will be examined on; they are made up for these fixtures.
// Run: node --test consonance/hooks/recall.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { mkdtemp } = require('../tools/scratch.js');

const HOOK = path.join(__dirname, 'recall.js');
const { CAP_BYTES } = require('./recall.js');

const FILLER = (n) => Array.from({ length: n }, (_, i) => `- note ${i}: the build ran, the tests were read, the seat handed back.`).join('\n');

/** A stranger's home with a fixture room. files: { 'journal/x.md': text } under exo_memory. room:false leaves no room at all. */
function home(files, { room = true } = {}) {
  const h = mkdtemp('recall-home-');
  const data = path.join(h, 'data');
  const ex = path.join(h, 'lighthouse', 'exo_memory');
  fs.mkdirSync(data, { recursive: true });
  if (room) {
    fs.mkdirSync(ex, { recursive: true });
    fs.writeFileSync(path.join(ex, 'BOOT.md'), '# BOOT\n\nThe room.\n');
    for (const [rel, body] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(ex, rel)), { recursive: true });
      fs.writeFileSync(path.join(ex, rel), body);
    }
  }
  fs.writeFileSync(path.join(h, '.consonance.json'), JSON.stringify({ data_dir: data, room_path: path.join(ex, 'BOOT.md') }));
  return { h, data, ledger: path.join(data, 'recall_ledger.jsonl') };
}

const env = (h) => { const e = { ...process.env, USERPROFILE: h, HOME: h }; delete e.CONSONANCE_DREAM; delete e.NODE_TEST_CONTEXT; return e; };

/** The hook as Claude Code runs it: the payload on stdin. Returns { status, out, ctx } where ctx is the injected text or ''. */
function fire(h, prompt) {
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify({ prompt, cwd: h, session_id: 'test-session', hook_event_name: 'UserPromptSubmit' }), env: env(h), encoding: 'utf8' });
  let ctx = '';
  if (r.stdout.trim()) ctx = JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
  return { status: r.status, out: r.stdout, err: r.stderr, ctx };
}
const replay = (h, msg) => spawnSync(process.execPath, [HOOK, '--replay', msg], { env: env(h), encoding: 'utf8' });
const rows = (ledger) => fs.existsSync(ledger) ? fs.readFileSync(ledger, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];

const LANTERN = {
  'journal/2026-01-01.md': `# 2026-01-01\n\n${FILLER(6)}\nThe lantern keeper counted seventeen gulls on the breakwater at dusk.\n${FILLER(6)}\n`,
  'loop/plan_a.md': `# A plan\n\n${FILLER(20)}\n`,
  'third_place/2026-01-02.md': `# 2026-01-02\n\nWe talked about the tide tables and the ferry.\n${FILLER(4)}\n`,
};

test('a message that names a known line surfaces that line, with its path:line, in the injected context', () => {
  const { h } = home(LANTERN);
  const r = fire(h, 'how many gulls did the lantern keeper count on the breakwater?');
  assert.strictEqual(r.status, 0);
  assert.match(r.ctx, /exo_memory\/journal\/2026-01-01\.md:\d+/);
  assert.match(r.ctx, /seventeen gulls on the breakwater/);
  const line = Number(r.ctx.match(/2026-01-01\.md:(\d+)/)[1]);
  const at = fs.readFileSync(path.join(h, 'lighthouse', 'exo_memory', 'journal', '2026-01-01.md'), 'utf8').split('\n');
  assert.match(at[line - 1], /seventeen gulls/, `line ${line} is the gulls line`);
});

test('one shared word is not a cue: a message meeting the room in a single word injects nothing', () => {
  const { h } = home(LANTERN);
  const r = fire(h, 'gulls');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
});

test('a quiet message, with nothing in it the room holds, injects nothing', () => {
  const { h } = home(LANTERN);
  const r = fire(h, 'ok sounds good, go ahead');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
});

test('words that meet in more places than the hook may show inject nothing: it cannot say which one he means', () => {
  const files = {};
  for (let i = 0; i < 8; i++) files[`loop/p${i}.md`] = `# p${i}\n\nThe harbour pilot logged the harbour beacon again.\n`;
  const { h } = home(files);
  const r = fire(h, 'what did the harbour pilot log about the beacon?');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
});

test('a passage that only quotes the message back is not surfaced as a memory', () => {
  const msg = 'remember when the orchard ladder slipped and the pears went everywhere';
  const { h } = home({ 'librarian/2026-01-05.md': `# notes\n\nHis words: "${msg}"\n` });
  const r = fire(h, msg);
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
});

test('the injected context never exceeds the cap, on a corpus whose matches would', () => {
  const long = (k) => `The copper weathervane on the granary turned north ${k}. ` + 'x'.repeat(4000);
  const { h } = home({ 'journal/a.md': long(1) + '\n', 'third_place/b.md': long(2) + '\n', 'research/c.md': long(3) + '\n' });
  const r = fire(h, 'which way did the copper weathervane on the granary turn?');
  assert.strictEqual(r.status, 0);
  assert.ok(r.ctx.length > 0, 'something was injected, so the cap is what limited it');
  assert.ok(Buffer.byteLength(r.ctx, 'utf8') <= CAP_BYTES, `${Buffer.byteLength(r.ctx, 'utf8')} bytes against a cap of ${CAP_BYTES}`);
  assert.strictEqual((r.ctx.match(/exo_memory\/[^\s:]+\.md:\d+/g) || []).length, 3, 'all three sources still named');
});

test('no room on disk is silence and exit 0, with a ledger row saying so', () => {
  const { h, ledger } = home({}, { room: false });
  const r = fire(h, 'how many gulls did the lantern keeper count on the breakwater?');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
  const rs = rows(ledger);
  assert.strictEqual(rs.length, 1);
  assert.strictEqual(rs[0].action, 'silent');
  assert.match(rs[0].reason, /no corpus/);
});

test('every firing writes one ledger row, injected or silent, carrying its margin', () => {
  const { h, ledger } = home(LANTERN);
  fire(h, 'how many gulls did the lantern keeper count on the breakwater?');
  fire(h, 'ok sounds good, go ahead');
  const rs = rows(ledger);
  assert.strictEqual(rs.length, 2);
  assert.deepStrictEqual(rs.map((r) => r.action), ['inject', 'silent']);
  for (const r of rs) {
    assert.strictEqual(typeof r.ts, 'string');
    assert.strictEqual(typeof r.n_files, 'number');
    assert.ok(Array.isArray(r.top3));
    assert.strictEqual(r.mode, 'hook');
    assert.ok(!JSON.stringify(r).includes('lantern'), 'the row carries a digest of his message, never its words');
  }
  assert.match(rs[0].top3[0].path, /journal\/2026-01-01\.md$/);
});

test('--replay prints exactly the text the hook injects for the same message', () => {
  const { h } = home(LANTERN);
  const msg = 'how many gulls did the lantern keeper count on the breakwater?';
  const hook = fire(h, msg).ctx;
  const r = replay(h, msg);
  assert.strictEqual(r.status, 0);
  assert.ok(hook.length > 0);
  assert.strictEqual(r.stdout, hook + '\n');
});

test('in a dream the hook says nothing and writes nothing', () => {
  const { h, ledger } = home(LANTERN);
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify({ prompt: 'how many gulls did the lantern keeper count on the breakwater?' }), env: { ...env(h), CONSONANCE_DREAM: '1' }, encoding: 'utf8' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
  assert.strictEqual(rows(ledger).length, 0);
});
