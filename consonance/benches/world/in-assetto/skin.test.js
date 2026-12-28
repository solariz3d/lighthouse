'use strict';
// A visit with a skin that is lent to a car: it lies among his skins for the visit alone, and no skin of his is touched after any end.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { sleep } = require('./game.js'), { world, listOf, go, allBack, ours } = require('./rehearsal.js');
const NAME = 'night_run', skinIn = (m, name = NAME, files = ['ui_skin.json', 'body.dds']) => { const d = path.join(m.top, 'ready', name); fs.mkdirSync(d, { recursive: true }); for (const f of files) fs.writeFileSync(path.join(d, f), 'ours'); return d; };
const skins = (m) => path.join(m.game, 'content/cars', m.inputs.car, 'skins'), there = (m) => path.join(skins(m), NAME);
const until = async (what, ms) => { for (const t = Date.now(); !await what();) { assert.ok(Date.now() - t < ms, 'waited too long'); await sleep(200); } };

test('killed while the game is open: the skin was lent and chosen, and is gone again', async (t) => {
  const m = world(), from = skinIn(m), had = fs.readdirSync(skins(m)), env = { ...process.env, PRETEND: 'hang', PRETEND_DOCS: m.docs, NODE_OPTIONS: '--require ' + JSON.stringify(path.join(__dirname, 'pretend.js').replace(/\\/g, '/')), CONSONANCE_PROC_LIST: m.procs };
  const p = spawn(process.execPath, ['-e', `require(${JSON.stringify(path.join(__dirname, 'run.js'))}).run({inputs:${JSON.stringify({ ...m.inputs, 'skin-from': from })},out:${JSON.stringify(m.top)},log(){}})`], { env, stdio: 'ignore' });
  t.after(() => p.kill());   // a failure half way leaves no pretend game: its guard ends it
  await until(() => fs.readFileSync(path.join(m.docs, 'cfg/video.ini'), 'utf8') === 'spoilt', 30000);
  assert.strictEqual(fs.readFileSync(path.join(there(m), 'body.dds'), 'utf8'), 'ours'); assert.match(fs.readFileSync(path.join(m.docs, 'cfg/race.ini'), 'latin1'), /SKIN=night_run\r\n/);
  p.kill(); const { dir } = JSON.parse(fs.readFileSync(path.join(m.visits, 'open.json'), 'utf8')); await until(() => JSON.parse(fs.readFileSync(path.join(dir, 'state.json'), 'utf8')).phase === 'done', 45000);
  assert.strictEqual((await ours(m)).length, 0); assert.deepStrictEqual(fs.readdirSync(skins(m)), had); allBack(m); assert.strictEqual(fs.readFileSync(path.join(from, 'body.dds'), 'utf8'), 'ours');
});
test('a part of a list with a lent skin, then one without: the second wears its own', async () => {
  const m = world(); skinIn(m); const had = fs.readdirSync(skins(m)), r = await go(m, 'whole', listOf(m, [{ name: 'a', track: 't180b_a', 'skin-from': 'ready/' + NAME }, { name: 'b', track: 't180b_b' }]));
  const rows = JSON.parse(fs.readFileSync(path.join(m.out, 'visit.json'), 'utf8')); assert.deepStrictEqual(rows.map((p) => p.state), ['gone through', 'gone through'], r.said); assert.strictEqual(r.said.match(/is lent to the car/g).length, 1); assert.deepStrictEqual(fs.readdirSync(skins(m)), had); allBack(m);
});
test('a skin of that name that is there already is left alone, and nothing is opened', async () => {
  const m = world(), from = skinIn(m); fs.mkdirSync(there(m)); fs.writeFileSync(path.join(there(m), 'body.dds'), 'his'); await assert.rejects(go(m, 'whole', { 'skin-from': from }), /is there already/);
  assert.deepStrictEqual(fs.readdirSync(there(m)), ['body.dds']); assert.strictEqual(fs.readFileSync(path.join(there(m), 'body.dds'), 'utf8'), 'his'); assert.ok(!fs.existsSync(path.join(m.visits, 'open.json')));
});
test('a folder that is no skin, or has a name that could lead elsewhere, is refused', async () => {
  const m = world(); await assert.rejects(go(m, 'whole', { 'skin-from': skinIn(m, NAME, ['body.dds']) }), /is no skin: ui_skin.json/); await assert.rejects(go(m, 'whole', { 'skin-from': skinIn(m, 'Night run') }), /name of a skin/);
  await assert.rejects(go(m, 'whole', { 'skin-from': path.join(m.top, 'nowhere') }), /is no skin/);
});
