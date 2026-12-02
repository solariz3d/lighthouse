// journal-gap.test.js - the journal-gap instrument (L277).
// Run: node --test consonance/tools/journal-gap.test.js
//
// Each row builds a fixture room (exo_memory/briefs/*.md and exo_memory/journal/) in a temp dir, runs the tool as a reader
// would (the CLI, with --root), and reads what it printed. Nothing touches the real briefs or journal.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const TOOL = path.join(__dirname, 'journal-gap.js');

/** A fixture room: { briefs: { name: text }, journal: [dates] }. Returns its root. */
function room({ briefs = {}, journal = [] }) {
  const root = require('./scratch.js').mkdtemp('jgap-');
  const b = path.join(root, 'exo_memory', 'briefs'), j = path.join(root, 'exo_memory', 'journal');
  fs.mkdirSync(b, { recursive: true }); fs.mkdirSync(j, { recursive: true });
  for (const [name, text] of Object.entries(briefs)) fs.writeFileSync(path.join(b, name), text);
  for (const d of journal) fs.writeFileSync(path.join(j, `${d}.md`), `# ${d}\n`);
  return root;
}
function run(root, ...args) {
  const r = spawnSync(process.execPath, [TOOL, ...args, '--root', root], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
}
const BRIEF = [
  '# Brief: a thing',
  '',
  '## His words',
  '- 2026-11-20 01:02 (L): "first"',
  '- 01:10 (L): "second, dated by the line above"',
  '- 01:15 (D): "third, on the other machine"',
  '- **State, 2026-11-20 (D)**: not his line',
  '',
  '## 2026-11-21 23:40 (L), a heading carries the date',
  '- 23:41 (L): "fourth, dated by the heading"',
  '',
].join('\n');

test('a day with lines and a journal: the count, the machines, the briefs, and "journal yes"', () => {
  const r = run(room({ briefs: { 'a.md': BRIEF }, journal: ['2026-11-20'] }), '2026-11-20');
  assert.strictEqual(r.code, 0, r.err);
  assert.strictEqual(r.out.trim(), '2026-11-20  his lines 3 (L 2, D 1) in 1 brief  journal yes  malformed 0');
});

test('a day with lines and no journal: "journal NO"', () => {
  const r = run(room({ briefs: { 'a.md': BRIEF }, journal: ['2026-11-20'] }), '2026-11-21');
  assert.strictEqual(r.out.trim(), '2026-11-21  his lines 1 (L 1, D 0) in 1 brief  journal NO  malformed 0');
});

test('a day with neither lines nor a journal still prints its one line', () => {
  const r = run(room({ briefs: { 'a.md': BRIEF } }), '2026-11-25');
  assert.strictEqual(r.code, 0, r.err);
  assert.strictEqual(r.out.trim(), '2026-11-25  his lines 0 (L 0, D 0) in 0 briefs  journal no  malformed 0');
});

test('a malformed line is counted apart, never as his line, and --lines names it with its reason', () => {
  const text = [
    '- 05:00 (L): "a time before any date in the file"',
    '- 2026-11-22 02:48 (L): "fine"',
    '- 02:51: "no machine tag"',
    '- 2026-11-22 25:70 (L): "an impossible time"',
    '- 2026-13-40 01:00 (L): "an impossible date"',
    '- 2026-11-22 03:58, the other seat answered (no tag either)',
    '',
  ].join('\n');
  const root = room({ briefs: { 'm.md': text } });
  const r = run(root, '2026-11-22');
  assert.strictEqual(r.out.trim(), '2026-11-22  his lines 1 (L 1, D 0) in 1 brief  journal NO  malformed 3');
  const l = run(root, '2026-11-22', '--lines').out;
  assert.match(l, /m\.md:3 +malformed: no \(L\) or \(D\) tag/);
  assert.match(l, /m\.md:4 +malformed: bad time/);
  assert.match(l, /m\.md:6 +malformed: no \(L\) or \(D\) tag/);
  assert.match(l, /m\.md:2 +his line \(L\)/);
  const u = run(root, '--undated').out;
  assert.match(u, /m\.md:1 +malformed: a time with no date above it/);
  assert.match(u, /m\.md:5 +malformed: bad date/);
});

test('lines across several briefs are summed, and the brief count is of briefs with a line that day', () => {
  const r = run(room({ briefs: { 'a.md': BRIEF, 'b.md': '- 2026-11-20 04:00 (L): "x"\n', 'c.md': '- 2026-11-24 04:00 (L): "y"\n' } }), '2026-11-20');
  assert.strictEqual(r.out.trim(), '2026-11-20  his lines 4 (L 3, D 1) in 2 briefs  journal NO  malformed 0');
});

test('stamp shapes the briefs use: a Z suffix, a "~", an "x" for an unknown minute, and a tag with a note all count', () => {
  const t = '- 2026-11-23 08:3xZ (L): "a"\n- 2026-11-23 ~06:5xZ (L): "b"\n- 06:4x (L): "c"\n- 2026-11-23 01:02Z (D): "d"\n- 2026-11-23 10:16Z (L, the other seat), sharing: "e"\n';
  const r = run(room({ briefs: { 's.md': t } }), '2026-11-23');
  assert.strictEqual(r.out.trim(), '2026-11-23  his lines 5 (L 4, D 1) in 1 brief  journal NO  malformed 0');
});

test('a range prints a line per day that has lines, a journal or a malformed line, and counts the falsifier\'s days', () => {
  const r = run(room({ briefs: { 'a.md': BRIEF }, journal: ['2026-11-20', '2026-11-26'] }), '2026-11-19', '--to', '2026-11-30');
  const lines = r.out.trim().split('\n');
  assert.deepStrictEqual(lines.slice(0, 3), [
    '2026-11-20  his lines 3 (L 2, D 1) in 1 brief  journal yes  malformed 0',
    '2026-11-21  his lines 1 (L 1, D 0) in 1 brief  journal NO  malformed 0',
    '2026-11-26  his lines 0 (L 0, D 0) in 0 briefs  journal yes  malformed 0',
  ]);
  assert.strictEqual(lines[3], '2026-11-19..2026-11-30: 2 days with his lines; 1 with no journal: 2026-11-21');
});

test('a bad argument is refused by name, exit 2', () => {
  const r = run(room({}), '2026-1-5');
  assert.strictEqual(r.code, 2);
  assert.match(r.err, /journal-gap: a date is YYYY-MM-DD/);
});

test('a room with no briefs folder is refused by name, not read as a quiet day', () => {
  const root = require('./scratch.js').mkdtemp('jgap-');
  const r = run(root, '2026-11-20');
  assert.strictEqual(r.code, 2);
  assert.match(r.err, /journal-gap: no briefs folder/);
});
