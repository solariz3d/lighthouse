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
const { openLap, openSet, lapLine, parseLaps, ledgerFaults, rowWriteFaults } = require('./lap-open.js');
const hc = require('./handoff-check.js');

function sh(cwd, args) {
  const env = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', env, windowsHide: true });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
}
/** A work clone of a bare origin with main pushed; returns { work, onMain, localOnly }. localOnly is on local main and was never pushed,
 *  as a landing is between its commit and its push. `name` is the first commit's text: two rooms made in the same second with the same
 *  name share their first commit's sha. */
function room(name = 'room') {
  const dir = mkdtemp('lap-open-');
  sh(dir, ['init', '-q', '--bare', '-b', 'main', 'origin.git']);
  sh(dir, ['clone', '-q', 'origin.git', 'work']);
  const work = path.join(dir, 'work');
  sh(work, ['checkout', '-q', '-b', 'main']);
  fs.writeFileSync(path.join(work, 'README.md'), `${name}\n`);
  sh(work, ['add', '-A']); sh(work, ['commit', '-q', '-m', 'first']);
  sh(work, ['push', '-q', 'origin', 'main']);
  const onMain = sh(work, ['rev-parse', 'HEAD']);
  fs.writeFileSync(path.join(work, 'landing.txt'), 'landed here, not pushed\n');
  sh(work, ['add', '-A']); sh(work, ['commit', '-q', '-m', 'local only']);
  const localOnly = sh(work, ['rev-parse', 'HEAD']);
  return { work, onMain, localOnly };
}
/** Write a fixture LAP.md in the shape of the room's since bd9a797da: a preamble, then `| id | machine | chunk | opened | status | sha |`.
 *  A row given with five cells (id, chunk, opened, status, sha) is on machine L. */
function ledger(work, rows) {
  const p = path.join(work, 'exo_memory', 'loop', 'LAP.md');
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, ['# LAP — fixture', '', '- status is the first word.', '', '| id | machine | chunk | opened | status | sha |', '|---|---|---|---|---|---|',
    ...rows.map((r) => (r.length === 5 ? [r[0], 'L', ...r.slice(1)] : r)).map((r) => `| ${r.join(' | ')} |`)].join('\n') + '\n');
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

// AMENDED (F10, the librarian's 05:5x ruling on O's read §7.4): this row read "a status the ledger does not define reads as open". That let
// `paralel` open a second lap and shut the real one, so the rule changed: an undefined status opens nothing and is a ledger fault (F10 row below).
test('GUARD: a dropped row is not open, and a status the ledger does not define is not open either', () => {
  const { work } = room();
  ledger(work, [['L306', 'the LAP gate', '2026-12-06 04:2x L', 'dropped', '-']]);
  assert.strictEqual(openLap(work), null);
  ledger(work, [['L306', 'the LAP gate', '2026-12-06 04:2x L', 'opne', '-']]);
  assert.strictEqual(openLap(work), null);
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

// ---- the L306 fix round (the librarian's 05:0x rulings on O's read, exo_memory/librarian/2026-12-06.laptop.md) -------------------

test('F4: lapLine skips a >-quoted LAP line and reads the order\'s own', () => {
  assert.deepStrictEqual(lapLine('> LAP: L305 — the handoff check\nLAP: L306 — the LAP gate'), { id: 'L306', chunk: 'the LAP gate' });
  assert.strictEqual(lapLine('  > LAP: L305 — the handoff check\n>LAP: L305'), null);
});

test('the six columns: id, machine, chunk, opened, status, sha are read from the ledger', () => {
  const { work } = room();
  ledger(work, [['L306', 'L', 'the LAP gate', '2026-12-06 04:2x L', 'open', '-']]);
  assert.deepStrictEqual(openLap(work, 'L'), { id: 'L306', chunk: 'the LAP gate', opened: '2026-12-06 04:2x L' });
  assert.deepStrictEqual(parseLaps(fs.readFileSync(path.join(work, 'exo_memory', 'loop', 'LAP.md'), 'utf8')),
    [{ id: 'L306', machine: 'L', chunk: 'the LAP gate', opened: '2026-12-06 04:2x L', status: 'open', sha: '' }]);
  // the columns are found by the header's names: the ledger's earlier five-column shape still reads, on no machine; no table reads none
  assert.deepStrictEqual(parseLaps('| id | chunk | opened | status | sha |\n|---|---|---|---|---|\n| L305 | the handoff check | 02:31 L | open | - |'),
    [{ id: 'L305', machine: '', chunk: 'the handoff check', opened: '02:31 L', status: 'open', sha: '' }]);
  assert.deepStrictEqual(parseLaps('# LAP\n\nno table yet\n'), []);
});

test('openSet(repoDir, machine) is the newest open row plus every parallel row on that machine; openLap is filtered by machine', () => {
  const { work } = room();
  ledger(work, [['L305', 'L', 'the handoff check', '2026-12-06 02:31 L', 'open', '-'], ['L306', 'L', 'the LAP gate', '2026-12-06 04:2x L', 'open', '-'],
    ['D697', 'D', 'the asset', '2026-12-06 04:40 D', 'open', '-'], ['L307', 'l', 'the four defects', '2026-12-06 05:10 L', 'parallel', '-'],
    ['L308', '-', 'no machine named', '2026-12-06 05:20 L', 'parallel', '-']]);
  assert.deepStrictEqual(openSet(work, 'L').map((l) => l.id), ['L306', 'L307', 'L308']);
  assert.deepStrictEqual(openSet(work, 'D').map((l) => l.id), ['D697', 'L308']);
  assert.strictEqual(openLap(work, 'L').id, 'L306');
  assert.strictEqual(openLap(work, 'D').id, 'D697');
  ledger(work, [['L306', 'L', 'the LAP gate', '2026-12-06 04:2x L', 'open', '-']]);
  assert.deepStrictEqual(openSet(work, 'D'), []);
  assert.strictEqual(openLap(work, 'D'), null);
});

// B's read of A, B3 (exo_memory/handback/p-l306-readA-B_2026-12-06.md §3): a seat with no machine refused L's lap because D's row sat lower
test('openSet with no machine is each machine\'s newest open row plus every parallel row, not the one newest row in the table', () => {
  const { work } = room();
  ledger(work, [['L306', 'L', 'the LAP gate', '2026-12-06 04:2x L', 'open', '-'], ['D697', 'D', 'the asset', '2026-12-06 04:40 D', 'open', '-'],
    ['L307', 'l', 'the four defects', '2026-12-06 05:10 L', 'parallel', '-']]);
  assert.deepStrictEqual(openSet(work).map((l) => l.id), ['L306', 'D697', 'L307']);
  // two open on one machine (letters without case) still read as the newer one
  ledger(work, [['L305', 'L', 'the handoff check', '2026-12-06 02:31 L', 'open', '-'], ['L306', 'l', 'the LAP gate', '2026-12-06 04:2x L', 'open', '-'],
    ['D697', 'D', 'the asset', '2026-12-06 04:40 D', 'open', '-']]);
  assert.deepStrictEqual(openSet(work).map((l) => l.id), ['L306', 'D697']);
  // a row naming no machine binds every machine: the set is the union of what each machine's own openSet reads
  ledger(work, [['L306', 'L', 'the LAP gate', '2026-12-06 04:2x L', 'open', '-'], ['X900', '-', 'on no machine', '2026-12-06 04:30 L', 'open', '-'],
    ['D697', 'D', 'the asset', '2026-12-06 04:40 D', 'open', '-']]);
  assert.deepStrictEqual(openSet(work).map((l) => l.id), ['X900', 'D697']);
  assert.deepStrictEqual([...openSet(work, 'L'), ...openSet(work, 'D')].map((l) => l.id), ['X900', 'D697']);
  // GUARD: rows that name no machine at all read as one machine, the newest open row
  ledger(work, [['L305', '-', 'the handoff check', '2026-12-06 02:31 L', 'open', '-'], ['L306', '', 'the LAP gate', '2026-12-06 04:2x L', 'open', '-']]);
  assert.deepStrictEqual(openSet(work).map((l) => l.id), ['L306']);
});

// O's fix-round read §7.4 (exo_memory/handback/p-l306-read-O_2026-12-06.md), ruled 05:5x: F10 and F11
test('F10: a status the ledger does not define opens nothing, joins no set, and is reported by ledgerFaults with its row and word', () => {
  const { work } = room();
  ledger(work, [['L306', 'L', 'the LAP gate', '2026-12-06 04:2x L', 'open', '-'], ['L307', 'L', 'his second lap', '2026-12-06 05:40 L', 'paralel', '-'],
    ['D697', 'D', 'the asset', '2026-12-06 04:40 D', 'opne', '-']]);
  assert.deepStrictEqual(openSet(work, 'L').map((l) => l.id), ['L306']);
  assert.strictEqual(openLap(work, 'L').id, 'L306');
  assert.deepStrictEqual(ledgerFaults(work, 'L'), [{ id: 'L307', machine: 'L', word: 'paralel',
    row: { id: 'L307', machine: 'L', chunk: 'his second lap', opened: '2026-12-06 05:40 L', status: 'paralel', sha: '' } }]);
  assert.deepStrictEqual(ledgerFaults(work, 'D').map((f) => [f.id, f.word]), [['D697', 'opne']]);
  assert.deepStrictEqual(ledgerFaults(work).map((f) => f.id), ['L307', 'D697']);
  assert.deepStrictEqual(openSet(work, 'D'), []);
  // handoff-check shows the fault beside the open lap, so the typo is seen
  const lines = hc.checkLap(work, 'L');
  assert.ok(lines.some((l) => l.check === 'lap' && l.state === 'STALE' && l.text.includes('L307') && l.text.includes('"paralel"')), JSON.stringify(lines));
  assert.ok(lines.some((l) => l.check === 'lap' && l.state === 'OWED' && l.text.startsWith('L306 ')), JSON.stringify(lines));
  // GUARD: the four words the ledger defines are no fault, in any case; an empty status is one
  ledger(work, [['L305', 'L', 'a', '1', 'Landed', '-'], ['L306', 'L', 'b', '2', 'dropped', '-'], ['L307', 'L', 'c', '3', 'PARALLEL', '-'], ['L308', 'L', 'd', '4', 'open', '-'],
    ['L309', 'L', 'e', '5', '', '-']]);
  assert.deepStrictEqual(ledgerFaults(work, 'L').map((f) => [f.id, f.word]), [['L309', '']]);
  // a ledger whose only row is a fault is not "no lap open": the typo is shown, not read as an empty ledger
  ledger(work, [['L307', 'L', 'his second lap', '2026-12-06 05:40 L', 'paralel', '-']]);
  const alone = hc.checkLap(work, 'L');
  assert.ok(alone.length === 1 && alone[0].state === 'STALE' && alone[0].text.includes('"paralel"'), JSON.stringify(alone));
});

test('F11: lapLine skips a fenced block, as F4 skips a >-quoted line', () => {
  assert.deepStrictEqual(lapLine('# Packet\n```\nLAP: L306 — an example\n```\nLAP: L307 — the real one'), { id: 'L307', chunk: 'the real one' });
  assert.deepStrictEqual(lapLine('~~~text\nLAP: L999\n~~~\nLAP: L306 — the LAP gate'), { id: 'L306', chunk: 'the LAP gate' });
  assert.strictEqual(lapLine('  ```\nLAP: L306 — never closed'), null);
});

test('handoff-check passes the machine it names: a lap open on the other machine is OK here, two open here are STALE', () => {
  const { work } = room();
  ledger(work, [['D697', 'D', 'the asset', '2026-12-06 04:40 D', 'open', '-']]);
  const shut = hc.checkLap(work, 'L');
  assert.ok(shut.length === 1 && shut[0].state === 'OK', JSON.stringify(shut));
  ledger(work, [['L306', 'L', 'the LAP gate', '2026-12-06 04:2x L', 'open', '-'], ['L307', 'L', 'the four defects', '2026-12-06 05:10 L', 'open', '-'],
    ['D697', 'D', 'the asset', '2026-12-06 05:30 D', 'open', '-'], ['L309', 'L', 'his second lap', '2026-12-06 05:40 L', 'parallel', '-']]);
  const lines = hc.checkLap(work, 'L');
  const stale = lines.filter((l) => l.state === 'STALE');
  assert.ok(stale.length === 1 && /L306, L307\)/.test(stale[0].text) && !stale[0].text.includes('D697'), JSON.stringify(lines));
  assert.ok(lines.some((l) => l.state === 'OWED' && l.text.startsWith('L307 ')), JSON.stringify(lines));
  assert.ok(lines.some((l) => l.state === 'OWED' && /^L309 his second lap parallel since 2026-12-06 05:40 L/.test(l.text)), JSON.stringify(lines));
  assert.strictEqual(lines.filter((l) => l.state === 'OWED').length, 2, JSON.stringify(lines));
  const env = { m: process.env.CONSONANCE_MACHINE, d: process.env.CONSONANCE_DATA };
  try {
    process.env.CONSONANCE_DATA = mkdtemp('lap-open-data-');
    process.env.CONSONANCE_MACHINE = 'D';
    const lap = hc.run({ repo: work, fast: true, exe: '' }).lines.filter((l) => l.check === 'lap');
    assert.ok(lap.length === 1 && lap[0].state === 'OWED' && lap[0].text.startsWith('D697 '), JSON.stringify(lap));
  } finally {
    for (const [k, v] of [['CONSONANCE_MACHINE', env.m], ['CONSONANCE_DATA', env.d]]) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  }
});

// ---- what reading the ledger costs (L378) ---------------------------------------------------------------------------------------------------
// One git process per landed row, and the ledger read twice by handoff-check and once by every dispatch: 18 processes and 1.1 s on L at nine
// landed rows. A landed row is added at every lap, so the count of processes must not grow with the rows.
/** How many git processes `f` starts, and what it returned. Each git process writes one "start" event to the trace file the environment
 *  names, so the count is git's own and does not depend on how the tool spawns it. */
function gitStarts(f) {
  const file = path.join(mkdtemp('git-starts-'), 'trace.jsonl');
  const was = process.env.GIT_TRACE2_EVENT;
  process.env.GIT_TRACE2_EVENT = file;
  let out;
  try { out = f(); } finally { if (was === undefined) delete process.env.GIT_TRACE2_EVENT; else process.env.GIT_TRACE2_EVENT = was; }
  const n = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.includes('"event":"start"')).length : 0;
  return { out, n };
}

test('L378: the open set starts as many git processes for eleven landed rows as for two, and reads the same laps open', () => {
  const { work, onMain, localOnly } = room();
  const landed = (id, sha) => [id, 'a lap', '2026-12-06 04:2x L', `landed ${sha}`, sha];
  const read = () => ({ lap: openLap(work, 'L'), set: openSet(work, 'L').map((l) => l.id) });
  ledger(work, [landed('L301', onMain.slice(0, 9)), landed('L302', localOnly.slice(0, 9))]);
  const two = gitStarts(read);
  ledger(work, [...[7, 8, 9, 10, 12, 16, 40].map((n, i) => landed(`L31${i}`, onMain.slice(0, n))), landed('L320', 'deadbeef1'), landed('L321', onMain.slice(0, 9)),
    landed('L322', localOnly.slice(0, 9)), landed('L323', onMain)]);
  const eleven = gitStarts(read);
  assert.ok(two.n > 0, 'the counter read no git process at all, so it proves nothing');
  assert.strictEqual(eleven.n, two.n, `${two.n} git processes for 2 landed rows, ${eleven.n} for 11`);
  assert.deepStrictEqual(two.out, { lap: { id: 'L302', chunk: 'a lap', opened: '2026-12-06 04:2x L' }, set: ['L302'] });
  // L320's sha names no commit here (landed on the other machine, not fetched): still open, as before; the newest open row is L322
  assert.deepStrictEqual(eleven.out, { lap: { id: 'L322', chunk: 'a lap', opened: '2026-12-06 04:2x L' }, set: ['L322'] });
});

test('GUARD L378: a ledger with no landed row asks git nothing', () => {
  const { work } = room();
  ledger(work, [['L306', 'the LAP gate', '2026-12-06 04:2x L', 'open', '-'], ['L305', 'older', '2026-12-06 03:1x L', 'dropped', '-']]);
  const r = gitStarts(() => openLap(work, 'L'));
  assert.deepStrictEqual(r.out, { id: 'L306', chunk: 'the LAP gate', opened: '2026-12-06 04:2x L' });
  assert.strictEqual(r.n, 0);
});

// ---- a lap landed in another repository (D729 item 6) -------------------------------------------------------------------------------------
// A t180 lap lands on t180's main, so its landing sha is never on the room's origin/main and the row read open for ever; the chair wrote a
// room commit in the sha column instead (LAP.md D724, D725). The lap's graph names the repositories it is based in (graph_<id>.json "base"),
// so a landed sha that is not on the room's origin/main is asked of each of those repositories' origin/main.
/** Write the lap's graph into the room, its base naming `repos` (each at a placeholder sha; only the paths are read). */
function graph(work, id, repos, name = `graph_${id}.json`) {
  const p = path.join(work, 'exo_memory', 'loop', name);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify({ lap: id, base: Object.fromEntries(repos.map((r) => [r.replace(/\\/g, '/'), '0'.repeat(40)])), nodes: [] }, null, 1));
}

test('a landed row whose sha is on origin/main of the repository its graph is based in is not open', () => {
  const lh = room(), t180 = room('t180');
  ledger(lh.work, [['D724', 'D', 'the high desert', '2026-12-15 13:4x D', `landed ${t180.onMain.slice(0, 7)} (t180 main)`, t180.onMain.slice(0, 9)]]);
  graph(lh.work, 'D724', [t180.work]);
  assert.strictEqual(openLap(lh.work, 'D'), null);
  assert.deepStrictEqual(openSet(lh.work, 'D'), []);
});

test('the graph file is found whatever the case of its lap id, a base path is read from the room, and a sha after the status word is read', () => {
  const lh = room(), t180 = room('t180');
  ledger(lh.work, [['L382', 'L', 'the first T-180 graph lap', '2026-12-15 05:5x L', `landed ${t180.onMain.slice(0, 9)} (t180 main)`, '-']]);
  graph(lh.work, 'L382', [path.relative(lh.work, t180.work)], 'graph_l382.json');
  const was = process.cwd();
  process.chdir(path.join(lh.work, 'exo_memory', 'loop'));   // a cwd at another depth: the path is the room's, not the cwd's
  try { assert.strictEqual(openLap(lh.work, 'L'), null); } finally { process.chdir(was); }
});

test('GUARD: a landed sha its graph\'s repository has not pushed to its origin/main is still open', () => {
  const lh = room(), t180 = room('t180');
  ledger(lh.work, [['D724', 'D', 'the high desert', '2026-12-15 13:4x D', 'landed', t180.localOnly.slice(0, 9)]]);
  graph(lh.work, 'D724', [lh.work, t180.work]);
  assert.strictEqual(openLap(lh.work, 'D').id, 'D724');
});

test('GUARD: another repository\'s sha with no graph, an unreadable graph or a graph whose base is missing reads open, as before', () => {
  const lh = room(), t180 = room('t180');
  ledger(lh.work, [['D724', 'D', 'the high desert', '2026-12-15 13:4x D', 'landed', t180.onMain.slice(0, 9)]]);
  assert.strictEqual(openLap(lh.work, 'D').id, 'D724', 'no graph');
  const file = path.join(lh.work, 'exo_memory', 'loop', 'graph_D724.json');
  fs.writeFileSync(file, '{"lap": "D724", "base": ');
  assert.strictEqual(openLap(lh.work, 'D').id, 'D724', 'a torn graph');
  fs.writeFileSync(file, JSON.stringify({ lap: 'D724' }));
  assert.strictEqual(openLap(lh.work, 'D').id, 'D724', 'a graph with no base');
  graph(lh.work, 'D724', [path.join(path.dirname(t180.work), 'gone')]);
  assert.strictEqual(openLap(lh.work, 'D').id, 'D724', 'a base repository that is not on this machine');
  fs.rmSync(file);
  graph(lh.work, 'D725', [t180.work]);
  assert.strictEqual(openLap(lh.work, 'D').id, 'D724', 'another lap\'s graph is not this lap\'s');
});

test('GUARD: the room\'s own landed rows still read against the room\'s origin/main beside a row from another repository', () => {
  const lh = room(), t180 = room('t180');
  ledger(lh.work, [['L306', 'L', 'the LAP gate', '2026-12-06 04:2x L', 'landed', lh.onMain.slice(0, 9)],
    ['D724', 'D', 'the high desert', '2026-12-15 13:4x D', 'landed', t180.onMain.slice(0, 9)],
    ['L307', 'L', 'the four defects', '2026-12-06 05:10 L', 'landed', lh.localOnly.slice(0, 9)]]);
  graph(lh.work, 'D724', [t180.work]);
  graph(lh.work, 'L307', [t180.work]);
  assert.deepStrictEqual(openSet(lh.work).map((l) => l.id), ['L307']);
});

// ── a write of the ledger, judged by the text before it and the text after ────────────────────────────────────────────
const HEAD = '# LAP\n\n| id | machine | chunk | opened | status | sha |\n|---|---|---|---|---|---|\n';
const table = (...rows) => HEAD + rows.map((r) => `| ${r.join(' | ')} |\n`).join('');
const lap = (id, machine, status, chunk = 'a chunk') => [id, machine, chunk, '2026-12-22 03:3x', status, '-'];
const WORDS = 'beside it. PARALLEL: "run it beside" (2026-12-22, room/words.md:43), the answer';
const faults = (before, after) => rowWriteFaults(before, after).map((f) => [f.id, f.kind, f.other]);
const L1 = lap('L1', 'L', 'open');

test('a write that adds an open row while another lap is open on its machine is a fault, naming the lap already open; the row is given back', () => {
  const after = table(L1, lap('L2', 'L', 'open'));
  assert.deepStrictEqual(faults(table(L1), after), [['L2', 'second-open', 'L1']]);
  const [f] = rowWriteFaults(table(L1), after);
  assert.strictEqual(f.machine, 'L');
  assert.deepStrictEqual(f.row, parseLaps(after)[1]);
  assert.deepStrictEqual(faults(table(L1), table(lap('L2', 'L', 'open'), L1)), [['L2', 'second-open', 'L1']], 'written above it');
});

test('a row turned to open while another lap is open on its machine is a fault, from any status', () => {
  for (const was of ['landed 1a2b3c4d5', 'dropped (no)', 'parallel', 'opne']) assert.deepStrictEqual(faults(table(L1, lap('L2', 'L', was)), table(L1, lap('L2', 'L', 'open'))), [['L2', 'second-open', 'L1']], was);
});

test('the machine is compared without case, and a row that names no machine is on every machine', () => {
  assert.deepStrictEqual(faults(table(L1), table(L1, lap('L2', 'l', 'open'))), [['L2', 'second-open', 'L1']]);
  for (const none of ['', '-']) {
    assert.deepStrictEqual(faults(table(L1), table(L1, lap('L2', none, 'open'))), [['L2', 'second-open', 'L1']], `the new row names "${none}"`);
    assert.deepStrictEqual(faults(table(lap('L1', none, 'open')), table(lap('L1', none, 'open'), lap('L2', 'L', 'open'))), [['L2', 'second-open', 'L1']], `the open row names "${none}"`);
  }
  assert.deepStrictEqual(faults(table(L1), table(L1, lap('D1', 'D', 'open'))), [], 'one lap open on each machine');
});

test('a first open row, or one opened as the other closes in the same write, is no fault, though the landed sha is not yet on origin', () => {
  assert.deepStrictEqual(faults('', table(L1)), []);
  assert.deepStrictEqual(faults(table(lap('L1', 'L', 'dropped')), table(lap('L1', 'L', 'dropped'), lap('L2', 'L', 'open'))), []);
  assert.deepStrictEqual(faults(table(L1), table(lap('L1', 'L', 'landed 1a2b3c4d5'), lap('L2', 'L', 'open'))), []);
});

test('two rows opened on one machine in one write are each a fault', () => {
  assert.deepStrictEqual(faults('', table(L1, lap('L2', 'L', 'open'))), [['L1', 'second-open', 'L2'], ['L2', 'second-open', 'L1']]);
});

test('a parallel row without the words, the date and the path is a fault; with them it is not, in any quote pair, whatever follows the path', () => {
  const add = (chunk) => faults(table(L1), table(L1, lap('L2', 'L', 'parallel', chunk)));
  for (const bad of ['a chunk', 'PARALLEL: keep both (2026-12-22, a/b.md)', 'PARALLEL: "Yes" 02:24', 'PARALLEL: "Yes" (02:24, a/b.md)', 'PARALLEL: "Yes" (2026-12-22, his words)', 'PARALLEL: "Yes" (2026-12-22)', 'PARALLEL: "..." (2026-12-22, a/b.md)',
    'PARALLEL: "<his words>" (<YYYY-MM-DD>, <the path that records them>)', '"Yes" (2026-12-22, a/b.md)']) {
    assert.deepStrictEqual(add(bad), [['L2', 'parallel-unworded', null]], bad);
  }
  for (const ok of [WORDS, 'PARALLEL: “Yes” (2026-12-22, a/b)', "PARALLEL: 'it doesn't touch it' (2026-12-22, a\\b)", 'PARALLEL: ‘Yes’ (2026-12-22, words.md)', 'PARALLEL: «Yes» (2026-12-22, a/b.md)', '**PARALLEL:** "Yes" (2026-12-22, a/b.md:43, the answer)',
    'PARALLEL: "one (two) three" (2026-12-22, a/b.md)']) {
    assert.deepStrictEqual(add(ok), [], ok);
  }
  assert.deepStrictEqual(faults(table(L1), table(L1, lap('L2', 'L', 'parallel (PARALLEL: "Yes" (2026-12-22, a/b.md))'))), [], 'the words in the status cell');
  assert.deepStrictEqual(faults('', table(lap('L2', 'L', 'parallel'))), [['L2', 'parallel-unworded', null]], 'also when no lap is open beside it');
});

test('a row turned to parallel without the words is a fault, and one that has them is not', () => {
  assert.deepStrictEqual(faults(table(L1, lap('L2', 'L', 'open')), table(L1, lap('L2', 'L', 'parallel'))), [['L2', 'parallel-unworded', null]]);
  assert.deepStrictEqual(faults(table(L1, lap('L2', 'L', 'open')), table(L1, lap('L2', 'L', 'parallel', WORDS))), []);
});

test('an edit is judged only by what it opens: closing, rewording or re-ordering old rows, and adding closed ones, is no fault in a ledger that already had two open and an unworded parallel', () => {
  const old = [L1, lap('L2', 'L', 'open'), lap('L3', 'L', 'parallel'), lap('L4', 'L', 'landed 1a2b3c4d5')], before = table(...old);
  assert.deepStrictEqual(faults(before, before), []);
  assert.deepStrictEqual(faults(before, table(old[0], lap('L2', 'L', 'landed 1a2b3c4d5'), old[2], old[3])), [], 'closing');
  assert.deepStrictEqual(faults(before, table(old[3], old[2], lap('l2', 'L', 'open', 'reworded'), old[0])), [], 'reworded, re-ordered, the id in lower case');
  assert.deepStrictEqual(faults(before, table(...old, lap('L5', 'L', 'landed 1a2b3c4d5'), lap('L6', 'L', 'dropped'))), [], 'closed rows added');
  assert.deepStrictEqual(faults(before, table(old[0])), [], 'rows taken out');
});

test('correcting the id of a row that was already open, or already parallel, is an edit of an old row and no fault', () => {
  const old = [lap('D1', 'D', 'open', 'the first'), lap('D2', 'D', 'open', 'the second'), lap('D3', 'D', 'parallel', 'beside them')], before = table(...old);
  assert.deepStrictEqual(faults(before, table(old[0], lap('D2b', 'D', 'open', 'the second'), old[2])), [], 'an open row beside another');
  assert.deepStrictEqual(faults(before, table(old[0], old[1], lap('D3b', 'D', 'parallel', 'beside them'))), [], 'a parallel row without the words');
});

test('what a write adds is judged whatever id it carries: a second row under an id already open, a copy of an open row under a new id, an open row moved to a machine with a lap open', () => {
  assert.deepStrictEqual(faults(table(L1), table(L1, L1)), [['L1', 'second-open', 'L1']], 'the same id twice');
  assert.deepStrictEqual(faults(table(L1), table(L1, lap('L2', 'L', 'open'))), [['L2', 'second-open', 'L1']], 'the row copied under a new id, the first kept');
  assert.deepStrictEqual(faults(table(L1, lap('D1', 'D', 'open')), table(L1, lap('D1', 'L', 'open'))), [['D1', 'second-open', 'L1']], 'the machine cell changed');
  assert.deepStrictEqual(faults(table(L1, lap('D1', 'D', 'open')), table(lap('L1', 'L', 'landed 1a2b3c4d5'), lap('D1', 'L', 'open'))), [], 'moved to a machine whose lap closes in the same write');
});

test('correcting the machine cell of a row the ledger held opens nothing, unless it puts an open row beside a lap it shared no machine with', () => {
  const X1 = lap('X1', '', 'open', 'bound every machine');
  assert.deepStrictEqual(faults(table(X1, L1), table(lap('X1', 'L', 'open', 'bound every machine'), L1)), [], 'a machine filled in on a row that named none');
  assert.deepStrictEqual(faults(table(L1, lap('L2', 'L', 'parallel')), table(L1, lap('L2', 'D', 'parallel'))), [], 'an old parallel row, its machine corrected');
  assert.deepStrictEqual(faults(table(L1, lap('D1', 'D', 'open')), table(L1, lap('D1', 'L', 'open'))), [['D1', 'second-open', 'L1']], 'moved beside a lap it shared no machine with');
  assert.deepStrictEqual(faults(table(L1, lap('D1', 'D', 'open')), table(L1, lap('D1', '', 'open'))), [['D1', 'second-open', 'L1']], 'its machine blanked, so it now binds every machine');
});

test('a write is read with CRLF line ends, and one that leaves no table is no fault', () => {
  assert.deepStrictEqual(faults(table(L1).replace(/\n/g, '\r\n'), table(L1, lap('L2', 'L', 'open')).replace(/\n/g, '\r\n')), [['L2', 'second-open', 'L1']]);
  for (const text of ['', '# LAP\n', undefined, null]) assert.deepStrictEqual(faults(table(L1), text), []);
  assert.deepStrictEqual(faults('', '> | id | machine | chunk | opened | status | sha |\n> | L1 | L | x | y | open | - |\n'), [], 'a quoted table is not the ledger');
});

test('another repository\'s rows start as many git processes for four rows as for one; a row on the room\'s origin, or a graph based in the room alone, asks nothing more', () => {
  const lh = room(), t180 = room('t180');
  const landed = (id, sha) => [id, 'D', 'a lap', '2026-12-15 13:4x D', 'landed', sha];
  const ids = ['D724', 'D725', 'D726', 'D727'];
  for (const id of [...ids, 'D728']) graph(lh.work, id, [t180.work]);
  ledger(lh.work, [landed('D724', t180.onMain.slice(0, 9))]);
  const one = gitStarts(() => openLap(lh.work, 'D'));
  ledger(lh.work, ids.map((id, i) => landed(id, t180.onMain.slice(0, 7 + i))));
  const four = gitStarts(() => openLap(lh.work, 'D'));
  assert.ok(one.n > 0, 'the counter read no git process at all, so it proves nothing');
  assert.strictEqual(one.out, null);
  assert.strictEqual(four.out, null);
  assert.strictEqual(four.n, one.n, `${one.n} git processes for 1 row landed in t180, ${four.n} for 4`);
  ledger(lh.work, [landed('D728', lh.onMain.slice(0, 9))]);
  const withGraph = gitStarts(() => openLap(lh.work, 'D'));
  fs.rmSync(path.join(lh.work, 'exo_memory', 'loop', 'graph_D728.json'));
  const noGraph = gitStarts(() => openLap(lh.work, 'D'));
  assert.strictEqual(withGraph.out, null);
  assert.strictEqual(withGraph.n, noGraph.n, `a row on the room's origin/main: ${noGraph.n} git processes with no graph, ${withGraph.n} with one`);
  ledger(lh.work, [landed('D724', t180.localOnly.slice(0, 9))]);
  graph(lh.work, 'D724', [lh.work]);
  const self = gitStarts(() => openLap(lh.work, 'D'));
  fs.rmSync(path.join(lh.work, 'exo_memory', 'loop', 'graph_D724.json'));
  const none = gitStarts(() => openLap(lh.work, 'D'));
  assert.strictEqual(self.out.id, 'D724');
  assert.strictEqual(self.n, none.n, `a graph based in the room alone: ${none.n} git processes with no graph, ${self.n} with it`);
});
