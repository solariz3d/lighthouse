'use strict';
// A whole visit, a visit with nothing opened, and one that is stopped half way.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { sleep } = require('./game.js');
const { world, listOf, go, allBack, ours } = require('./rehearsal.js');
test('the-whole-tour: the figures come out, and every file is as it was though the game spoilt many', async () => { const m = world(), r = await go(m, 'whole'); assert.strictEqual(r.exit, 0, r.said); allBack(m); assert.match(r.said, /pad .* 100 /); assert.match(r.said, /loading: \d/); assert.match(r.said, /something is missing/); assert.ok(fs.existsSync(path.join(m.out, 'pictures/pad.jpg'))); assert.ok(!fs.existsSync(path.join(m.visits, 'open.json'))); });
test('nothing-opened: no game is started and nothing is left', async () => { const m = world(), r = await go(m, 'whole', { open: 'no' }); assert.strictEqual(r.exit, 0, r.said); allBack(m); assert.match(r.said, /was not opened/); assert.strictEqual(fs.readFileSync(path.join(m.docs, 'logs/tries.txt'), 'utf8'), ''); });
test('put-back: a visit whose process is killed is ended by its guard, game and files', async () => {
  const m = world(), env = { ...process.env, PRETEND: 'hang', PRETEND_DOCS: m.docs, NODE_OPTIONS: '--require ' + JSON.stringify(path.join(__dirname, 'pretend.js').replace(/\\/g, '/')), CONSONANCE_PROC_LIST: m.procs };
  const p = spawn(process.execPath, ['-e', `require(${JSON.stringify(path.join(__dirname, 'run.js'))}).run({inputs:${JSON.stringify(m.inputs)},out:${JSON.stringify(m.top)},log(){}})`], { env, stdio: 'ignore' }); const until = async (what, ms) => { for (const t = Date.now(); !await what();) { assert.ok(Date.now() - t < ms, 'waited too long'); await sleep(200); } };
  await until(() => fs.existsSync(path.join(m.docs, 'cfg/video.ini')) && fs.readFileSync(path.join(m.docs, 'cfg/video.ini'), 'utf8') === 'spoilt', 30000); assert.strictEqual((await ours(m)).length, 1); p.kill(); const { dir } = JSON.parse(fs.readFileSync(path.join(m.visits, 'open.json'), 'utf8'));
  await until(() => JSON.parse(fs.readFileSync(path.join(dir, 'state.json'), 'utf8')).phase === 'done', 45000); assert.strictEqual((await ours(m)).length, 0); allBack(m);
  assert.strictEqual((await go(m, 'whole', { 'put-back': 'yes' })).exit, 0); assert.ok(!fs.existsSync(path.join(m.visits, 'open.json')));
});
test('a-list: two folders one after the other, a sheet of both, and every file as it was', async () => { const m = world(), r = await go(m, 'whole', listOf(m, [{ name: 'a', track: 't180b_a' }, { name: 'b', track: 't180b_b', hour: 21.5 }])); assert.strictEqual(r.exit, 0, r.said); allBack(m); assert.match(fs.readFileSync(path.join(m.out, 'sheet.html'), 'utf8'), /12:00[^]*21:30/); });
test('the-plan: the time is said and no folder is made', async () => { const m = world(), r = await go(m, 'whole', { ...listOf(m, [{ name: 'a', track: 't180b_a' }]), open: 'plan' }); assert.strictEqual(r.exit, 0, r.said); assert.match(r.said, /the whole visit: \d+ min/); assert.deepStrictEqual(fs.readdirSync(m.visits), []); });
