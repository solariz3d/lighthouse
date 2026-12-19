// recall.test.js — the recall hook (recall.js), run as a real process against a fixture room in a stranger's home.
// Each test writes its own home: ~/.consonance.json naming a data_dir (where the ledger goes) and a room_path (the room's
// exo_memory/BOOT.md, whose folder is the corpus). Nothing here reads the real room or the real ledger.
// None of these messages is one the hook will be examined on; they are made up for these fixtures.
// The reader is mocked at its one boundary, the `claude -p` process: RECALL_CLAUDE names a stand-in (READER below) that reads
// the same stdin, takes the same arguments and answers in the same JSON shape. Nothing else in the hook is mocked.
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

// The stand-in for `claude -p --output-format json`. Two kinds of call reach it, told apart by their stdin: the SCOUT (his message
// alone) and the READER (his message and the CANDIDATES). MOCK_SCOUT is the scout's answer: a line of words (the default is a word
// no fixture holds), NONE, fail (exit 1) or sleep. MOCK_MODE is the reader's: pick (labels whose excerpt matches MOCK_PICK), all,
// none, empty, fail (exit 1, though its JSON names the picks), error (exit 0, is_error true, naming the picks: the real CLI's
// not-logged-in shape is exit 1 with is_error true), garbage, sleep, bogus (a path the room never held, plus the picks), wrapped
// (each pick as a model may write it: a list mark and a backtick, a quote, a number and a bracket, a bullet with no space), prose (a
// sentence, no label), mixed (each pick followed by words of its own).
// It logs the call's kind, arguments, stdin, guard and home to MOCK_LOG.
const READER = `'use strict';
const fs = require('fs');
const input = fs.readFileSync(0, 'utf8');
const scout = !input.includes('CANDIDATES:');
if (process.env.MOCK_LOG) fs.appendFileSync(process.env.MOCK_LOG, JSON.stringify({ kind: scout ? 'scout' : 'reader', args: process.argv.slice(2), input, guard: process.env.RECALL_READER || null, home: process.env.USERPROFILE || null }) + '\\n');
const out = (result, is_error = false) => process.stdout.write(JSON.stringify({ type: 'result', subtype: 'success', is_error, result,
  usage: { input_tokens: 11, output_tokens: 7, cache_read_input_tokens: 0, cache_creation_input_tokens: 700 }, total_cost_usd: 0.0001 }));
if (scout) {
  const s = process.env.MOCK_SCOUT || 'zzqxv';
  if (s === 'fail') { out('harbour'); process.exit(1); }
  if (s === 'sleep') { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15000); out('NONE'); process.exit(0); }
  out(s); process.exit(0);
}
const mode = process.env.MOCK_MODE || 'pick';
const labels = []; const picks = []; let cur = null;
for (const l of input.split('\\n')) {
  const m = l.match(/^\\[(\\S+\\.md:\\d+)\\]/);
  if (m) { cur = m[1]; labels.push(cur); continue; }
  if (cur && process.env.MOCK_PICK && new RegExp(process.env.MOCK_PICK, 'i').test(l) && !picks.includes(cur)) picks.push(cur);
}
if (mode === 'fail') { out(picks.join('\\n')); process.exit(1); }
if (mode === 'error') { out(picks.join('\\n'), true); process.exit(0); }
if (mode === 'garbage') { process.stdout.write('this is not json'); process.exit(0); }
if (mode === 'sleep') { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15000); out('NONE'); process.exit(0); }
if (mode === 'none') out('NONE');
else if (mode === 'empty') out('');
else if (mode === 'all') out(labels.join('\\n'));
else if (mode === 'bogus') out(['exo_memory/journal/never-written.md:3', ...picks].join('\\n'));
else if (mode === 'wrapped') out(picks.map((p, i) => ['- \\x60' + p + '\\x60', '"' + p + '"', (i + 1) + '. [' + p + ']', '\u2022' + p][i % 4]).join('\\n'));
else if (mode === 'mixed') out(picks.map((p) => p + ' because it speaks of the harbour').join('\\n'));
else if (mode === 'prose') out('I think the message is about the harbour, and the nearest note is the one about the gulls.');
else out(picks.length ? picks.join('\\n') : 'NONE');
`;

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
  fs.writeFileSync(path.join(h, 'reader.js'), READER);
  return { h, data, ledger: path.join(data, 'recall_ledger.jsonl'), log: path.join(h, 'reader.log') };
}

/** The env the hook runs in: the stranger's home, the stand-in reader, and the stand-in's mode. */
const env = (h, mock = {}) => {
  const e = { ...process.env, USERPROFILE: h, HOME: h, RECALL_CLAUDE: path.join(h, 'reader.js'), MOCK_LOG: path.join(h, 'reader.log'), MOCK_MODE: 'pick', MOCK_PICK: '', ...mock };
  delete e.CONSONANCE_DREAM; delete e.NODE_TEST_CONTEXT; delete e.RECALL_READER;
  return e;
};

/** The hook as Claude Code runs it: the payload on stdin. Returns { status, out, ctx } where ctx is the injected text or ''. */
function fire(h, prompt, mock) {
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify({ prompt, cwd: h, session_id: 'test-session', hook_event_name: 'UserPromptSubmit' }), env: env(h, mock), encoding: 'utf8' });
  let ctx = '';
  if (r.stdout.trim()) ctx = JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
  return { status: r.status, out: r.stdout, err: r.stderr, ctx };
}
const replay = (h, msg, mock) => spawnSync(process.execPath, [HOOK, '--replay', msg], { env: env(h, mock), encoding: 'utf8' });
const rows = (ledger) => fs.existsSync(ledger) ? fs.readFileSync(ledger, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
// The reader's calls and the scout's, apart: D743 put a scout call before the reader, so "the reader was asked once" counts readers.
const calls = (log) => rows(log).filter((c) => c.kind === 'reader');
const scouts = (log) => rows(log).filter((c) => c.kind === 'scout');

const LANTERN = {
  'journal/2026-01-01.md': `# 2026-01-01\n\n${FILLER(6)}\nThe lantern keeper counted seventeen gulls on the breakwater at dusk.\n${FILLER(6)}\n`,
  'loop/plan_a.md': `# A plan\n\n${FILLER(20)}\n`,
  'third_place/2026-01-02.md': `# 2026-01-02\n\nWe talked about the tide tables and the ferry.\n${FILLER(4)}\n`,
};
const GULLS = 'how many gulls did the lantern keeper count on the breakwater?';

test('a passage the reader picks surfaces with its path:line, and the lines are the room\'s own text from disk', () => {
  const { h } = home(LANTERN);
  const r = fire(h, GULLS, { MOCK_PICK: 'seventeen gulls' });
  assert.strictEqual(r.status, 0);
  assert.match(r.ctx, /exo_memory\/journal\/2026-01-01\.md:\d+/);
  assert.match(r.ctx, /seventeen gulls on the breakwater/);
  const line = Number(r.ctx.match(/2026-01-01\.md:(\d+)/)[1]);
  const at = fs.readFileSync(path.join(h, 'lighthouse', 'exo_memory', 'journal', '2026-01-01.md'), 'utf8').split('\n');
  const span = at.slice(line - 1, line + 3).join('\n');
  assert.match(span, /seventeen gulls/, `the passage from line ${line} holds the gulls line`);
});

test('a candidate that shares no word with the message still reaches the reader when it shares a stem (remembered / remembering)', () => {
  const { h, log } = home({ 'journal/a.md': '# a\n\nWe kept remembering the orchard ladder.\n', 'journal/b.md': '# b\n\nNothing here.\n' });
  fire(h, 'what was remembered back then?', { MOCK_MODE: 'none' });
  const c = calls(log);
  assert.strictEqual(c.length, 1, 'the reader was asked once');
  assert.match(c[0].input, /\[exo_memory\/journal\/a\.md:\d+\]/);
});

test('the reader is the claude-haiku-5-5 model, is handed his message, and runs with the recursion guard set', () => {
  const { h, log } = home(LANTERN);
  fire(h, GULLS, { MOCK_MODE: 'none' });
  const c = calls(log);
  assert.strictEqual(c.length, 1);
  const i = c[0].args.indexOf('--model');
  assert.ok(i >= 0 && c[0].args[i + 1] === 'claude-haiku-5-5', `args: ${c[0].args.join(' ')}`);
  assert.ok(c[0].args.includes('-p'), 'print mode');
  assert.ok(c[0].input.includes(GULLS), 'his message reached the reader');
  assert.strictEqual(c[0].guard, '1');
});

test('one shared word is not a cue: a one-word message injects nothing and asks no reader', () => {
  const { h, log } = home(LANTERN);
  const r = fire(h, 'gulls', { MOCK_MODE: 'all' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
  assert.strictEqual(calls(log).length, 0);
});

test('a quiet message, with nothing in it the room holds, injects nothing and asks no reader', () => {
  const { h, log, ledger } = home(LANTERN);
  const r = fire(h, 'ok sounds good, go ahead', { MOCK_MODE: 'all' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
  assert.strictEqual(calls(log).length, 0);
  assert.strictEqual(rows(ledger)[0].action, 'silent');
});

test('when the reader answers NONE the hook is silent, with a row saying the reader chose nothing', () => {
  const { h, ledger } = home(LANTERN);
  const r = fire(h, GULLS, { MOCK_MODE: 'none' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
  const rs = rows(ledger);
  assert.strictEqual(rs.length, 1);
  assert.strictEqual(rs[0].action, 'silent');
  assert.match(rs[0].reason, /reader chose none/);
});

test('a passage that only quotes the message back is never offered to the reader', () => {
  const msg = 'remember when the orchard ladder slipped and the pears went everywhere';
  const { h, log } = home({ 'librarian/2026-01-05.md': `# notes\n\nHis words: "${msg}"\n` });
  const r = fire(h, msg, { MOCK_MODE: 'all' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
  for (const c of calls(log)) assert.ok(!c.input.includes('2026-01-05.md'), 'the quote was a candidate');
});

test('the injected context never exceeds the cap, on a corpus whose picks would', () => {
  const long = (k) => `The copper weathervane on the granary turned north ${k}. ` + 'x'.repeat(4000);
  const { h } = home({ 'journal/a.md': long(1) + '\n', 'third_place/b.md': long(2) + '\n', 'research/c.md': long(3) + '\n' });
  const r = fire(h, 'which way did the copper weathervane on the granary turn?', { MOCK_MODE: 'all' });
  assert.strictEqual(r.status, 0);
  assert.ok(r.ctx.length > 0, 'something was injected, so the cap is what limited it');
  assert.ok(Buffer.byteLength(r.ctx, 'utf8') <= CAP_BYTES, `${Buffer.byteLength(r.ctx, 'utf8')} bytes against a cap of ${CAP_BYTES}`);
  assert.strictEqual((r.ctx.match(/exo_memory\/[^\s:]+\.md:\d+/g) || []).length, 3, 'all three sources still named');
});

test('a reader that picks more than three passages is held to three', () => {
  const files = {};
  for (let i = 0; i < 6; i++) files[`journal/w${i}.md`] = `# w${i}\n\nThe copper weathervane on the granary turned ${i}.\n`;
  const { h } = home(files);
  const r = fire(h, 'which way did the copper weathervane on the granary turn?', { MOCK_MODE: 'all' });
  assert.strictEqual((r.ctx.match(/exo_memory\/[^\s:]+\.md:\d+/g) || []).length, 3);
});

test('no room on disk is silence and exit 0, with a ledger row saying so', () => {
  const { h, ledger } = home({}, { room: false });
  const r = fire(h, GULLS);
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
  const rs = rows(ledger);
  assert.strictEqual(rs.length, 1);
  assert.strictEqual(rs[0].action, 'silent');
  assert.match(rs[0].reason, /no corpus/);
});

test('a reader that fails (non-zero exit) is silence and exit 0, whatever its output names, with a row saying so', () => {
  const { h, ledger } = home(LANTERN);
  const r = fire(h, GULLS, { MOCK_MODE: 'fail', MOCK_PICK: 'gulls' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
  const rs = rows(ledger);
  assert.strictEqual(rs.length, 1);
  assert.strictEqual(rs[0].action, 'silent');
  assert.match(rs[0].reason, /reader failed/);
});

test('a reader that says it erred (is_error) is silence, whatever labels its text names', () => {
  const { h, ledger } = home(LANTERN);
  const r = fire(h, GULLS, { MOCK_MODE: 'error', MOCK_PICK: 'seventeen gulls' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
  assert.match(rows(ledger)[0].reason, /reader failed/);
});

test('the reader runs as the account\'s own home (its login), not the stranger home the hook was pointed at', () => {
  const { h, log } = home(LANTERN);
  fire(h, GULLS, { MOCK_MODE: 'none' });
  const c = calls(log);
  assert.strictEqual(c.length, 1);
  assert.strictEqual(c[0].home, require('os').userInfo().homedir);
  assert.notStrictEqual(c[0].home, h);
});

test('a reader whose output is not its JSON is silence and exit 0, with a row saying so', () => {
  const { h, ledger } = home(LANTERN);
  const r = fire(h, GULLS, { MOCK_MODE: 'garbage' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
  assert.match(rows(ledger)[0].reason, /reader failed/);
});

test('a reader that runs past the budget is silence and exit 0, with a timeout row', () => {
  const { h, ledger } = home(LANTERN);
  const t0 = Date.now();
  const r = fire(h, GULLS, { MOCK_MODE: 'sleep', RECALL_BUDGET_MS: '2500' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
  assert.ok(Date.now() - t0 < 12000, 'the hook did not wait out the reader');
  const rs = rows(ledger);
  assert.strictEqual(rs.length, 1);
  assert.match(rs[0].reason, /timeout/);
});

test('a reader that returns nothing is silence and exit 0, with a row saying so', () => {
  const { h, ledger } = home(LANTERN);
  const r = fire(h, GULLS, { MOCK_MODE: 'empty' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.out, '');
  assert.match(rows(ledger)[0].reason, /reader returned nothing/);
});

test('a path the reader names that is not in the corpus is dropped and counted; its real picks still surface', () => {
  const { h, ledger } = home(LANTERN);
  const r = fire(h, GULLS, { MOCK_MODE: 'bogus', MOCK_PICK: 'seventeen gulls' });
  assert.strictEqual(r.status, 0);
  assert.ok(!r.ctx.includes('never-written'), 'the invented path was injected');
  assert.match(r.ctx, /2026-01-01\.md:\d+/);
  assert.strictEqual(rows(ledger)[0].reader.dropped, 1);
});

test('a reader that names only paths outside the corpus is silence', () => {
  const { h, ledger } = home(LANTERN);
  const r = fire(h, GULLS, { MOCK_MODE: 'bogus', MOCK_PICK: 'no line holds this' });
  assert.strictEqual(r.out, '');
  assert.strictEqual(rows(ledger)[0].action, 'silent');
  assert.strictEqual(rows(ledger)[0].reader.dropped, 1);
});

test('every firing writes one ledger row, injected or silent, carrying its margin and never his words', () => {
  const { h, ledger } = home(LANTERN);
  fire(h, GULLS, { MOCK_PICK: 'seventeen gulls' });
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
  assert.strictEqual(rs[0].reader.tokens.out, 7, 'the reader\'s token count is on the row');
});

test('--replay prints exactly the text the hook injects for the same message', () => {
  const { h } = home(LANTERN);
  const hook = fire(h, GULLS, { MOCK_PICK: 'seventeen gulls' }).ctx;
  const r = replay(h, GULLS, { MOCK_PICK: 'seventeen gulls' });
  assert.strictEqual(r.status, 0);
  assert.ok(hook.length > 0);
  assert.strictEqual(r.stdout, hook + '\n');
});

test('in a dream the hook says nothing, writes nothing and asks no reader', () => {
  const { h, ledger, log } = home(LANTERN);
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify({ prompt: GULLS }), env: { ...env(h), CONSONANCE_DREAM: '1' }, encoding: 'utf8' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
  assert.strictEqual(rows(ledger).length, 0);
  assert.strictEqual(calls(log).length, 0);
});

test('inside the reader\'s own session the hook says nothing, writes nothing and asks no reader (no recursion)', () => {
  const { h, ledger, log } = home(LANTERN);
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify({ prompt: GULLS }), env: { ...env(h, { MOCK_MODE: 'all' }), RECALL_READER: '1' }, encoding: 'utf8' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
  assert.strictEqual(rows(ledger).length, 0);
  assert.strictEqual(calls(log).length, 0);
});

// D743: the scout (a first call that sees his message alone), the second lane of the pool its words fill, and the reader's raw answer.
const VANES = () => { const f = {}; for (let i = 0; i < 6; i++) f[`journal/w${i}.md`] = `# w${i}\n\nThe copper weathervane on the granary turned ${i}.\n`; return f; };
const VANE = 'which way did the copper weathervane on the granary turn?';
const named = (ctx) => (ctx.match(/exo_memory\/[^\s:]+\.md:\d+/g) || []).length;

test('a label the reader wraps in a list mark and a backtick, a quote, a number and a bracket, or a bullet is kept, not dropped', () => {
  const { h, ledger } = home(VANES());
  const r = fire(h, VANE, { MOCK_MODE: 'wrapped', MOCK_PICK: 'weathervane' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(named(r.ctx), 3, `injected: ${r.ctx}`);
  assert.strictEqual(rows(ledger)[0].reader.dropped, 0);
});

test('the row keeps the reader\'s raw answer, line for line, when it is labels', () => {
  const { h, ledger } = home(VANES());
  fire(h, VANE, { MOCK_MODE: 'wrapped', MOCK_PICK: 'weathervane' });
  const a = rows(ledger)[0].reader.answer;
  assert.ok(Array.isArray(a) && a.length === 6, `answer: ${JSON.stringify(a)}`);
  assert.ok(a.some((l) => /^- `exo_memory\/journal\/w\d\.md:\d+`$/.test(l)), 'the backtick line is kept as written');
});

test('a reader answer that is not labels is kept on the row as a digest only, never its text', () => {
  const { h, ledger } = home(LANTERN);
  const r = fire(h, GULLS, { MOCK_MODE: 'prose' });
  assert.strictEqual(r.out, '');
  const rd = rows(ledger)[0].reader;
  assert.strictEqual(rd.answer, undefined);
  assert.match(rd.answer_sha256, /^[0-9a-f]{16}$/);
  assert.ok(rd.answer_bytes > 0);
  assert.ok(!JSON.stringify(rows(ledger)[0]).includes('harbour'), 'the answer\'s text reached the row');
});

test('a source that shares no stem with his message reaches the reader through the scout\'s words', () => {
  const files = { ...LANTERN, 'research/r.md': '# r\n\nThe copper weathervane on the granary turned north.\n' };
  const a = home(files);
  fire(a.h, GULLS, { MOCK_MODE: 'none' });
  assert.ok(!calls(a.log)[0].input.includes('research/r.md'), 'without the scout\'s words the source is not in the pool (the control)');
  const b = home(files);
  fire(b.h, GULLS, { MOCK_MODE: 'none', MOCK_SCOUT: 'weathervane granary' });
  assert.match(calls(b.log)[0].input, /\[exo_memory\/research\/r\.md:\d+\]/);
});

test('a file gives a second passage, found by the scout\'s words, when it lies apart from the first', () => {
  const body = `# k\n\nThe lantern keeper counted gulls on the breakwater.\n${FILLER(20)}\nThe copper weathervane on the granary turned north.\n`;
  const { h, log } = home({ 'journal/k.md': body });
  fire(h, GULLS, { MOCK_MODE: 'none', MOCK_SCOUT: 'weathervane' });
  const got = (calls(log)[0].input.match(/\[exo_memory\/journal\/k\.md:\d+\]/g) || []);
  assert.strictEqual(got.length, 2, `labels: ${got.join(' ')}`);
});

test('when the scout says the message reaches for nothing, at most one passage is shown', () => {
  const { h, ledger } = home(VANES());
  const r = fire(h, VANE, { MOCK_MODE: 'all', MOCK_SCOUT: 'NONE' });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(named(r.ctx), 1, `injected: ${r.ctx}`);
  assert.strictEqual(rows(ledger)[0].scout.verdict, 'none');
});

test('the scout is the claude-haiku-5-5 model, sees his message and no candidates, and runs with the recursion guard set', () => {
  const { h, log } = home(LANTERN);
  fire(h, GULLS, { MOCK_MODE: 'none' });
  const s = scouts(log);
  assert.strictEqual(s.length, 1);
  const i = s[0].args.indexOf('--model');
  assert.ok(i >= 0 && s[0].args[i + 1] === 'claude-haiku-5-5', `args: ${s[0].args.join(' ')}`);
  assert.ok(s[0].input.includes(GULLS));
  assert.ok(!s[0].input.includes('exo_memory/'), 'the scout saw the room');
  assert.strictEqual(s[0].guard, '1');
});

test('the scout\'s words never reach the row, only their digest and count', () => {
  const { h, ledger } = home(LANTERN);
  fire(h, GULLS, { MOCK_MODE: 'none', MOCK_SCOUT: 'zzqxv orchard' });
  const row = rows(ledger)[0];
  assert.strictEqual(row.scout.n_words, 2);
  assert.match(row.scout.words_sha256, /^[0-9a-f]{16}$/);
  assert.ok(!JSON.stringify(row).includes('orchard'));
});

test('a scout that fails leaves the pool to his own words, the reader still runs, and the row says so', () => {
  const { h, ledger } = home(LANTERN);
  const r = fire(h, GULLS, { MOCK_SCOUT: 'fail', MOCK_PICK: 'seventeen gulls' });
  assert.match(r.ctx, /seventeen gulls/);
  assert.match(rows(ledger)[0].scout.status, /^failed/);
});

test('a scout that hangs is cut at its share of the budget, and the reader still runs', () => {
  const { h, ledger } = home(LANTERN);
  const r = fire(h, GULLS, { MOCK_SCOUT: 'sleep', MOCK_PICK: 'seventeen gulls', RECALL_BUDGET_MS: '6000' });
  assert.match(r.ctx, /seventeen gulls/);
  assert.strictEqual(rows(ledger)[0].scout.status, 'timeout');
});

test('a one-word message asks no scout either', () => {
  const { h, log } = home(LANTERN);
  fire(h, 'gulls', { MOCK_MODE: 'all' });
  assert.strictEqual(scouts(log).length, 0);
});

test('a label line with words of the reader\'s own around it is kept on the row as a digest, though the label is still read', () => {
  const { h, ledger } = home(LANTERN);
  const r = fire(h, GULLS, { MOCK_MODE: 'mixed', MOCK_PICK: 'seventeen gulls' });
  assert.match(r.ctx, /seventeen gulls/);
  const rd = rows(ledger)[0].reader;
  assert.strictEqual(rd.answer, undefined);
  assert.match(rd.answer_sha256, /^[0-9a-f]{16}$/);
  assert.ok(!JSON.stringify(rows(ledger)[0]).includes('harbour'));
});

test('a passage the scout\'s words found sits near the front of the pool, not after every passage of his words', () => {
  const files = { 'research/r.md': '# r\n\nThe copper weathervane on the granary turned north.\n' };
  for (let i = 0; i < 60; i++) files[`loop/g${i}.md`] = `# g${i}\n\nThe lantern keeper counted gulls on the breakwater, ${i}.\n`;
  const { h, log } = home(files);
  fire(h, GULLS, { MOCK_MODE: 'none', MOCK_SCOUT: 'weathervane' });
  const order = (calls(log)[0].input.match(/^\[[^\]]+\]/gm) || []);
  assert.ok(order.length > 48, `pool of ${order.length}`);
  const at = order.findIndex((l) => l.includes('research/r.md'));
  assert.ok(at >= 0 && at < 4, `the scout's passage is candidate ${at + 1} of ${order.length}`);
});

test('a file gives no second passage that overlaps its first, though the scout\'s words sit beside his', () => {
  const body = `# k\n\nThe lantern keeper counted gulls on the breakwater.\nThe copper weathervane on the granary turned north.\n${FILLER(20)}\n`;
  const { h, log } = home({ 'journal/k.md': body });
  fire(h, GULLS, { MOCK_MODE: 'none', MOCK_SCOUT: 'weathervane' });
  const got = (calls(log)[0].input.match(/\[exo_memory\/journal\/k\.md:\d+\]/g) || []);
  assert.strictEqual(got.length, 1, `labels: ${got.join(' ')}`);
});

test('the scout\'s words fill the pool even when its verdict is NONE, and the reader is then held to one passage', () => {
  const files = { ...VANES(), 'research/r.md': '# r\n\nThe lantern keeper counted gulls on the breakwater.\n' };
  const { h, log, ledger } = home(files);
  const r = fire(h, VANE, { MOCK_MODE: 'all', MOCK_SCOUT: 'NONE\nlantern keeper' });
  assert.match(calls(log)[0].input, /\[exo_memory\/research\/r\.md:\d+\]/);
  assert.strictEqual(named(r.ctx), 1);
  assert.strictEqual(rows(ledger)[0].scout.verdict, 'none');
});

test('a scout that answers REACH and its words fills the pool with the words, not the verdict', () => {
  const { h, log, ledger } = home({ ...LANTERN, 'research/r.md': '# r\n\nThe copper weathervane on the granary turned north.\n' });
  fire(h, GULLS, { MOCK_MODE: 'none', MOCK_SCOUT: 'REACH\nweathervane' });
  assert.match(calls(log)[0].input, /\[exo_memory\/research\/r\.md:\d+\]/);
  assert.strictEqual(rows(ledger)[0].scout.verdict, 'words');
  assert.strictEqual(rows(ledger)[0].scout.n_words, 1);
});
