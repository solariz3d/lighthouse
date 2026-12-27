#!/usr/bin/env node
'use strict';
// heavy-run-size.test.js: a piece that is just do it or check it has two runs, and a third with a fault named (D927). Real runs, each against a machine
// of its own (heavy-run-log.test.js, world), where the rule was in force before the piece was given.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path'), { spawn, spawnSync } = require('node:child_process');
const { world, also, HELPER } = require('./heavy-run-log.test.js');
const ruled = (o) => { const w = world(o); fs.writeFileSync(path.join(w.data, 'heavy-run.jsonl'), JSON.stringify({ at: new Date(500).toISOString(), rule: 1, ended: 'ok' }) + '\n'); return w; };
const codes = (w, n, letter = 'A', flags = []) => Array.from({ length: n }, () => w.run(letter, flags).status);

test('the third run of a check-it piece is refused, in two lines that say what it had and the way on', () => {
  const w = ruled(); assert.deepStrictEqual(codes(w, 2), [0, 0]);
  const r = w.run('A'); assert.strictEqual(r.status, 6);
  assert.match(r.stderr, /^heavy-run: refused: D1 one is "check it" and has had its 2 runs \("a look", "a look"\)\.\r?\nHand on what you have\. .*--bug/);
  assert.strictEqual(w.log().at(-1).ended, 'refused');
});
test('a just-do-it piece is held the same', () => assert.deepStrictEqual(codes(ruled({ tier: 'just do it' }), 3), [0, 0, 6]));
test('the third run goes with a fault named, once', () => {
  const w = ruled(); codes(w, 2);
  assert.strictEqual(w.run('A', ['--bug', 'the roof blinks']).status, 0); assert.strictEqual(w.log().at(-1).bug, 'the roof blinks');
  assert.strictEqual(w.run('A', ['--bug', 'it still blinks']).status, 6);
});
test('--bug without a fault is not a fault named', () => { const w = ruled(); codes(w, 2); assert.strictEqual(w.run('A', ['--bug']).status, 2); });
test('a run that fell over is not counted', () => {
  const w = ruled(); for (let i = 0; i < 3; i++) assert.strictEqual(w.run('A', [], 1).status, 1);
  assert.deepStrictEqual(codes(w, 3), [0, 0, 6]);
});
test('a run whose piece cannot be found goes', () => assert.deepStrictEqual(codes(ruled({ delivered: false }), 3), [0, 0, 0]));
test('the lander\'s runs go', () => assert.deepStrictEqual(codes(ruled({ pane: 'R' }), 3, 'R'), [0, 0, 0]));
test('a prove-it piece\'s runs go', () => assert.deepStrictEqual(codes(ruled({ tier: 'prove it' }), 3), [0, 0, 0]));
test('a short run and a timing go, and are not counted', () => {
  const w = ruled(); assert.deepStrictEqual(codes(w, 3, 'A', ['--short']), [0, 0, 0]); assert.deepStrictEqual(codes(w, 1, 'A', ['--timing', '--exclusive']), [0]);
  assert.deepStrictEqual(codes(w, 3), [0, 0, 6]); assert.deepStrictEqual(codes(w, 1, 'A', ['--short']), [0]); assert.deepStrictEqual(codes(w, 1, 'A', ['--timing']), [0]);
});
test('a piece given before the rule keeps the rule it began under', () => {
  const w = world(); fs.writeFileSync(path.join(w.data, 'heavy-run.jsonl'), JSON.stringify({ at: new Date(2000).toISOString(), rule: 1 }) + '\n');
  assert.deepStrictEqual(codes(w, 3), [0, 0, 0]);
});
test('CONSONANCE_RUN_SIZE=off lets every run go', () => {
  const w = ruled(), env = w.env; w.env = (l) => ({ ...env(l), CONSONANCE_RUN_SIZE: 'off' });
  assert.deepStrictEqual(codes(w, 3), [0, 0, 0]);
});
test('three runs started at once: the third is refused when its turn comes', async () => {
  const w = ruled(), go = () => new Promise((res) => { const cp = spawn(process.execPath, [HELPER, '--run', '--on', 'none', '--cmd', 'x', '--', process.execPath, '-e', 'setTimeout(()=>{},1500)'], { env: { ...w.env('A'), CONSONANCE_HEAVY_SLOTS: '2' }, stdio: 'ignore', windowsHide: true }); cp.on('close', res); });
  assert.deepStrictEqual((await Promise.all([go(), go(), go()])).sort(), [0, 0, 6]);
  assert.deepStrictEqual(fs.readdirSync(w.data).filter((n) => /\.lock$/.test(n)), []);
});

test('a run counts for the piece it names, and its looks are its own', () => {
  const w = also(ruled(), 'D2'), go = (cmd) => w.run('A', ['--cmd', cmd]).status;
  assert.deepStrictEqual([go('A D1 look1'), go('A D1 look2'), go('A D1 look3')], [0, 0, 6]);
  assert.deepStrictEqual([go('A D2 look1'), go('A look'), go('A D2 look3')], [0, 0, 6]);
  assert.strictEqual(go('A D9 look'), 6, 'a name that is no piece of this seat is no way round');
});
test('a prove-it run is not refused for the looks of a check-it piece, nor counted among them', () => {
  const w = also(also(ruled(), 'D2', { tier: 'prove it' }), 'D3'), go = (cmd) => w.run('A', ['--cmd', cmd]).status;
  assert.deepStrictEqual([go('A D3 look1'), go('A D2 count'), go('A D2 count'), go('A D2 count'), go('A D3 look2'), go('A D2 count'), go('A D3 look3')], [0, 0, 0, 0, 0, 0, 6]);
});
test('a run at work for one piece is no look of another', async () => {
  const w = also(ruled(), 'D2'); assert.strictEqual(w.run('A', ['--cmd', 'A D2 look1']).status, 0);
  const cp = spawn(process.execPath, [HELPER, '--run', '--on', 'none', '--cmd', 'A D1 long', '--', process.execPath, '-e', 'console.log(1);setTimeout(()=>{},60000)'], { env: { ...w.env('A'), CONSONANCE_HEAVY_SLOTS: '2' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
  try { await new Promise((res) => cp.stdout.once('data', res)); assert.strictEqual(w.run('A', ['--cmd', 'A D2 look2']).status, 0); } finally { const gone = new Promise((res) => cp.once('close', res)); spawnSync('taskkill', ['/T', '/F', '/PID', String(cp.pid)], { windowsHide: true }); await gone; }
});
