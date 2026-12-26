#!/usr/bin/env node
'use strict';
// heavy-run-log.test.js: the log of runs and the finder of a seat's piece (D927), each against a data folder and a room of its own, with real runs.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path'), { spawnSync, spawn } = require('node:child_process');
process.env.CONSONANCE_CONFIG = path.join(require('node:os').tmpdir(), 'no-such-consonance-config.json');
const HELPER = path.join(__dirname, 'heavy-run.js'), L = require('./heavy-run-log.js'), P = require('../hooks/piece.js');
const top = require('./scratch.js').mkdtemp('heavy-log-'); let n = 0;
process.on('exit', () => { try { fs.rmSync(top, { recursive: true, force: true }); } catch (_) {} });

const SEAT = { A: 'aaaaaaaa-0000-4000-8000-000000000001', R: 'bbbbbbbb-0000-4000-8000-000000000002' };
const put = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
/** A machine: home with its settings, data folder, and a room where lap D1's node `one` is out to A. */
function world({ tier = 'check it', pane = 'A', delivered = true } = {}) {
  const d = path.join(top, `w${++n}`), data = path.join(d, 'data'), room = path.join(d, 'room'), w = { d, data, room };
  put(path.join(room, 'exo_memory/BOOT.md'), ''); put(path.join(data, 'letters.json'), JSON.stringify({ [SEAT.A]: 'A', [SEAT.R]: 'R' }));
  put(path.join(d, 'home/.consonance.json'), JSON.stringify({ room_path: path.join(room, 'exo_memory/BOOT.md'), data_dir: data }));
  put(path.join(room, 'graph.json'), JSON.stringify({ lap: 'D1', nodes: [{ id: 'one', pane, packet: 'packet.md' }] }));
  put(path.join(room, 'packet.md'), `# Packet\nLAP: D1\n${tier ? `TIER: ${tier} — seen at once: yes; cheap to undo: yes\n` : ''}`);
  put(path.join(data, 'graph-registry.jsonl'), JSON.stringify({ at: 1000, lap: 'D1', path: 'graph.json' }) + '\n');
  put(path.join(data, 'lap.jsonl'), '');
  w.edge = (from, to) => fs.appendFileSync(path.join(data, 'lap.jsonl'), JSON.stringify({ chain: 'graph-edge', lap: 'D1', from, to, ok: true }) + '\n');
  if (delivered) w.edge('harmonia', 'one');
  w.env = (letter) => { const e = { ...process.env, USERPROFILE: path.join(d, 'home'), HOME: path.join(d, 'home'), CONSONANCE_DATA: data }; for (const k of ['CONSONANCE_HEAVY_RUN_TOKEN', 'CONSONANCE_PANE', 'NODE_TEST_CONTEXT', 'CONSONANCE_RUN_SIZE']) delete e[k]; if (letter) e.CONSONANCE_PANE = SEAT[letter]; return e; };
  w.run = (letter, flags = [], code = 0) => spawnSync(process.execPath, [HELPER, '--run', '--on', 'none', ...flags, ...(flags.includes('--cmd') ? [] : ['--cmd', 'a look']), '--', process.execPath, '-e', `process.exit(${code})`], { env: w.env(letter), encoding: 'utf8', windowsHide: true });
  w.find = (letter = 'A') => P.pieceOf(letter, { dataDir: data, room });
  w.log = () => L.read(data);
  return w;
}
/** One more piece out to a seat of `w`: lap `lap`, node `two`, delivered after all there is. */
function also(w, lap, { tier = 'check it', pane = 'A', delivered = true } = {}) {
  const f = lap.toLowerCase(); put(path.join(w.room, `packet_${f}.md`), `# ${lap}\nTIER: ${tier}\n`);
  put(path.join(w.room, `graph_${f}.json`), JSON.stringify({ lap, nodes: [{ id: 'two', pane, packet: `packet_${f}.md` }] }));
  const at = 1000 + fs.readFileSync(path.join(w.data, 'graph-registry.jsonl'), 'utf8').split('\n').length;
  fs.appendFileSync(path.join(w.data, 'graph-registry.jsonl'), JSON.stringify({ lap, path: `graph_${f}.json`, at }) + '\n');
  if (delivered) fs.appendFileSync(path.join(w.data, 'lap.jsonl'), JSON.stringify({ chain: 'graph-edge', lap, from: 'harmonia', to: 'two', ok: true }) + '\n'); return w;
}
module.exports = { world, also, SEAT, HELPER };
if (require.main !== module) return;

test('a run leaves one line: whose, which piece, what, how long and how it ended', () => {
  const w = world(), r = w.run('A', [], 3); assert.strictEqual(r.status, 3, r.stderr);
  const [l, ...more] = w.log(); assert.strictEqual(more.length, 0);
  assert.deepStrictEqual([l.seat, l.piece, l.tier, l.cmd, l.lane, l.ended], ['A', 'D1 one', 'check it', 'a look', 'slot', 'exit 3']);
  assert.ok(Number.isFinite(l.waited) && Number.isFinite(l.ran) && Date.parse(l.at));
});
test('a run whose piece is not found goes, and its line says why', () => {
  const w = world({ delivered: false }), r = w.run('A'); assert.strictEqual(r.status, 0, r.stderr);
  const [l] = w.log(); assert.strictEqual(l.piece, undefined); assert.match(l.why, /no piece is out/);
});
test('a run that was killed is written by the next one', async () => {
  const w = world(), cp = spawn(process.execPath, ['-e', `require(${JSON.stringify(HELPER)}).hold({cmd:'long',on:['none']});console.log('up');setInterval(()=>{},1000)`], { env: w.env('A'), windowsHide: true });
  await new Promise((res) => cp.stdout.once('data', res)); cp.kill('SIGKILL'); await new Promise((res) => cp.once('close', res));
  assert.strictEqual(w.run('A').status, 0);
  assert.deepStrictEqual(w.log().map((l) => [l.cmd, l.piece, l.ended]), [['long', 'D1 one', 'killed'], ['a look', 'D1 one', 'ok']]);
});
test('a piece that was handed on is not found, and is found again when it is delivered again', () => {
  const w = world(); assert.strictEqual(w.find().piece, 'D1 one');
  w.edge('one', 'harmonia'); assert.match(w.find().why, /no piece is out/);
  w.edge('harmonia', 'one'); assert.strictEqual(w.find().piece, 'D1 one');
});
test('another seat\'s piece is not mine', () => assert.match(world({ pane: 'B' }).find().why, /no piece is out/));
test('the last TIER line of a packet is the one that counts', () => {
  const w = world(); fs.appendFileSync(path.join(w.room, 'packet.md'), '\n## Amended\nTIER: prove it (concurrency) — seen at once: no; cheap to undo: yes\n');
  assert.strictEqual(w.find().tier, 'prove it');
});
test('a file that is broken or gone is a reason, never a throw', () => {
  const w = world(); fs.rmSync(path.join(w.room, 'packet.md')); assert.match(w.find().why, /not read/);
  const x = world({ tier: null }); assert.match(x.find().why, /no TIER line/);
  const y = world(); fs.writeFileSync(path.join(y.room, 'graph.json'), '{'); assert.match(y.find().why, /graph of D1/);
  const z = world(); fs.rmSync(path.join(z.data, 'lap.jsonl')); assert.match(z.find().why, /not read/);
});
test('--drift counts the runs of a piece today, and says so when there are none', () => {
  const w = world(), drift = () => spawnSync(process.execPath, [HELPER, '--drift'], { env: w.env('A'), encoding: 'utf8', windowsHide: true }).stdout;
  assert.match(drift(), /no run in the log today/);
  w.run('A'); w.run('A', [], 1); w.run('A', ['--short']);
  assert.match(drift(), /D1 one {2}A {2}check it: 3 runs \(2 ended well, 1 short, 0 timing\)/);
});

// a seat with several pieces out (D947): also() gives this seat one more, later than the first
test('of two open pieces the one named at the head of the text is the one, else the newest', () => {
  const w = also(world(), 'D2', { tier: 'prove it' }), of = (cmd) => P.pieceOf('A', { dataDir: w.data, room: w.room, cmd }).piece;
  assert.strictEqual(of(undefined), 'D2 two'); assert.strictEqual(of('a look'), 'D2 two');
  for (const c of ['D1 look2', 'A D1 look2, 4 min', 'a d1: look2', '  A  D1, look']) assert.strictEqual(of(c), 'D1 one', c);
  for (const c of ['A look at D1', 'A D11 look', 'A D1x look', 'the D1 look']) assert.strictEqual(of(c), 'D2 two', c);
});
test('a name that is no open piece of this seat changes nothing', () => {
  const w = also(also(world(), 'D2'), 'D3', { pane: 'R', tier: 'prove it' }), of = (cmd) => P.pieceOf('A', { dataDir: w.data, room: w.room, cmd }).piece;
  assert.strictEqual(of('A D3 look'), 'D2 two', 'another seat\'s'); assert.strictEqual(of('A D9 look'), 'D2 two', 'no lap');
  w.edge('one', 'harmonia'); assert.strictEqual(of('A D1 look'), 'D2 two', 'handed on');
});
test('a named piece whose graph or packet cannot be read is not counted for another one', () => {
  const w = also(world(), 'D2'), of = (cmd) => P.pieceOf('A', { dataDir: w.data, room: w.room, cmd });
  fs.rmSync(path.join(w.room, 'packet.md')); assert.match(of('A D1 look').why, /not read/); assert.strictEqual(of('A look').piece, 'D2 two');
  fs.writeFileSync(path.join(w.room, 'graph.json'), '{'); assert.match(of('A D1 look').why, /graph of D1/); assert.strictEqual(of('A look').piece, 'D2 two');
});
test('a run that was killed is written for the piece it named', async () => {
  const w = also(world(), 'D2'), cp = spawn(process.execPath, ['-e', `require(${JSON.stringify(HELPER)}).hold({cmd:"A D1 long",on:["none"]});console.log("up");setInterval(()=>{},1000)`], { env: w.env('A'), windowsHide: true });
  await new Promise((res) => cp.stdout.once('data', res)); cp.kill('SIGKILL'); await new Promise((res) => cp.once('close', res));
  assert.strictEqual(w.run('A').status, 0);
  assert.deepStrictEqual(w.log().map((l) => [l.cmd, l.piece]), [['A D1 long', 'D1 one'], ['a look', 'D2 two']]);
});
test('a piece the graph has not delivered yet, begun at the chair\'s word, is named like an open one', () => {
  const w = also(also(world(), 'D2', { tier: 'prove it', delivered: false }), 'D3', { pane: 'R', delivered: false }), of = (cmd) => P.pieceOf('A', { dataDir: w.data, room: w.room, cmd }).piece;
  assert.strictEqual(of('A D2 count'), 'D2 two'); assert.strictEqual(of('a look'), 'D1 one', 'unnamed it is nobody\'s'); assert.strictEqual(of('A D3 look'), 'D1 one', 'another seat\'s');
  fs.appendFileSync(path.join(w.data, 'lap.jsonl'), JSON.stringify({ chain: 'graph-edge', lap: 'D2', from: 'two', to: 'harmonia', ok: true }) + '\n'); assert.strictEqual(of('A D2 count'), 'D1 one', 'handed on');
});
