// lap-open.test.js - node --test consonance/tools/lap-open.test.js
//
// The packet's five reader rows (exo_memory/loop/packet_room_lap_gate_2026-12-06.md, "C — the reader"), each against a fixture LAP.md in a
// real git repo with a real bare "origin" made in a temp folder, never the room's own LAP.md; plus the line reader the two gates share.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { mkdtemp } = require('./scratch.js');
const { openLap, lapLine } = require('./lap-open.js');
const hc = require('./handoff-check.js');

function sh(cwd, args) {
  const env = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', env, windowsHide: true });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
}
/** A work clone of a bare origin with main pushed; returns { work, onMain, localOnly }. localOnly is on local main and was never pushed,
 *  as a landing is between its commit and its push. */
function room() {
  const dir = mkdtemp('lap-open-');
  sh(dir, ['init', '-q', '--bare', '-b', 'main', 'origin.git']);
  sh(dir, ['clone', '-q', 'origin.git', 'work']);
  const work = path.join(dir, 'work');
  sh(work, ['checkout', '-q', '-b', 'main']);
  fs.writeFileSync(path.join(work, 'README.md'), 'room\n');
  sh(work, ['add', '-A']); sh(work, ['commit', '-q', '-m', 'first']);
  sh(work, ['push', '-q', 'origin', 'main']);
  const onMain = sh(work, ['rev-parse', 'HEAD']);
  fs.writeFileSync(path.join(work, 'landing.txt'), 'landed here, not pushed\n');
  sh(work, ['add', '-A']); sh(work, ['commit', '-q', '-m', 'local only']);
  const localOnly = sh(work, ['rev-parse', 'HEAD']);
  return { work, onMain, localOnly };
}
/** Write a fixture LAP.md in the shape of the room's: a preamble, then `| id | chunk | opened | status | sha |`. */
function ledger(work, rows) {
  const p = path.join(work, 'exo_memory', 'loop', 'LAP.md');
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, ['# LAP — fixture', '', '- status is the first word.', '', '| id | chunk | opened | status | sha |', '|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n') + '\n');
}

test('no LAP.md reads null', () => {
  const { work } = room();
  assert.strictEqual(openLap(work), null);
});

test('one open row is the open lap, with its id, chunk and opened date', () => {
  const { work, onMain } = room();
  ledger(work, [['L305', 'the handoff check', '2026-12-06 02:31 L', 'landed', onMain.slice(0, 9)],
    ['L306', 'the LAP gate (packet loop/packet_room_lap_gate_2026-12-06.md)', '2026-12-06 04:2x L', 'open', '-']]);
  assert.deepStrictEqual(openLap(work), { id: 'L306', chunk: 'the LAP gate (packet loop/packet_room_lap_gate_2026-12-06.md)', opened: '2026-12-06 04:2x L' });
});

test('a landed row whose sha is on origin/main is not open', () => {
  const { work, onMain } = room();
  ledger(work, [['L306', 'the LAP gate', '2026-12-06 04:2x L', `landed ${onMain.slice(0, 9)}`, onMain.slice(0, 9)]]);
  assert.strictEqual(openLap(work), null);
});

test('a landed row whose sha is not on origin/main is still open', () => {
  const { work, localOnly } = room();
  ledger(work, [['L306', 'the LAP gate', '2026-12-06 04:2x L', 'landed', localOnly.slice(0, 9)]]);
  assert.deepStrictEqual(openLap(work), { id: 'L306', chunk: 'the LAP gate', opened: '2026-12-06 04:2x L' });
});

test('two open rows read as the newer one, and handoff-check prints a STALE lap line naming both', () => {
  const { work } = room();
  ledger(work, [['L306', 'the LAP gate', '2026-12-06 04:2x L', 'open', '-'], ['L307', 'the four defects', '2026-12-06 05:10 L', 'open', '-']]);
  assert.strictEqual(openLap(work).id, 'L307');
  const lines = hc.checkLap(work);
  assert.ok(lines.some((l) => l.check === 'lap' && l.state === 'STALE' && l.text.includes('L306') && l.text.includes('L307')), JSON.stringify(lines));
  assert.ok(lines.some((l) => l.check === 'lap' && l.state === 'OWED' && l.text.startsWith('L307 ')), JSON.stringify(lines));
});

test('GUARD: a dropped row is not open, and a status the ledger does not define reads as open', () => {
  const { work } = room();
  ledger(work, [['L306', 'the LAP gate', '2026-12-06 04:2x L', 'dropped', '-']]);
  assert.strictEqual(openLap(work), null);
  ledger(work, [['L306', 'the LAP gate', '2026-12-06 04:2x L', 'opne', '-']]);
  assert.strictEqual(openLap(work).id, 'L306');
});

test('handoff-check reads an open lap as OWED with its id, chunk and date, and no open lap as OK', () => {
  const { work, onMain } = room();
  ledger(work, [['L306', 'the LAP gate', '2026-12-06 04:2x L', 'open', '-']]);
  const open = hc.checkLap(work);
  assert.ok(open.some((l) => l.check === 'lap' && l.state === 'OWED' && /L306 the LAP gate open since 2026-12-06 04:2x L/.test(l.text)), JSON.stringify(open));
  ledger(work, [['L306', 'the LAP gate', '2026-12-06 04:2x L', 'landed', onMain.slice(0, 9)]]);
  const shut = hc.checkLap(work);
  assert.ok(shut.length === 1 && shut[0].state === 'OK' && shut[0].check === 'lap', JSON.stringify(shut));
});

test('lapLine reads "LAP: <id> — <chunk>" in the first 15 lines only, and nothing that merely contains LAP:', () => {
  assert.deepStrictEqual(lapLine('# Packet\n\nTIER: prove it\nLAP: L306 — the LAP gate\n'), { id: 'L306', chunk: 'the LAP gate' });
  assert.deepStrictEqual(lapLine('[chair:MAIN] LAP: L306 — the LAP gate\nL306 (C): the reader'), { id: 'L306', chunk: 'the LAP gate' });
  assert.deepStrictEqual(lapLine('LAP: L307'), { id: 'L307', chunk: '' });
  assert.deepStrictEqual(lapLine(Array(14).fill('x').join('\n') + '\nLAP: L306 — the 15th line'), { id: 'L306', chunk: 'the 15th line' });
  assert.strictEqual(lapLine(Array(15).fill('x').join('\n') + '\nLAP: L306 — the 16th line'), null);
  assert.strictEqual(lapLine('OVERLAP: L306 — no\nthe LAP: L306 — inside a sentence'), null);
  assert.strictEqual(lapLine(''), null);
  assert.strictEqual(lapLine(undefined), null);
});
