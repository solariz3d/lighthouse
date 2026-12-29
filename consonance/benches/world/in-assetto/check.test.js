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
test('second-opening: it is timed at the second, with what the game laid by at the first', async () => { const m = world(), r = await go(m, 'whole', { twice: 'yes' }); assert.strictEqual(r.exit, 0, r.said); allBack(m); assert.match(r.said, /opened twice; the first time: /); assert.match(r.said, /second opening found cache\/meshes\/n1\.bin/); });
test('a-script: a part whose stop presses the script\'s keys is opened twice and gone through, and a key that is none is refused', async () => {
  const m = world(), acts = (key) => fs.writeFileSync(path.join(m.top, 'stops.json'), JSON.stringify([{ name: 'pad', acts: [{ wait: 1 }, { key }, { picture: 'menu' }] }])), it = () => listOf(m, [{ name: 'a', track: 't180b_a', twice: 'yes' }]); acts('M'); const r = await go(m, 'whole', it()); assert.strictEqual(r.exit, 0, r.said); allBack(m); assert.strictEqual((r.said.match(/the game is open/g) || []).length, 2, r.said);
  acts('M"'); const bad = await go(m, 'whole', { ...it(), open: 'plan' }).catch((e) => ({ said: e.message })); assert.match(bad.said, /KeyIndex/); });
test('a-lent-skin: it is worn for the visit and is not among his afterwards', async () => { const m = world(), from = path.join(m.top, 'ready/night_run'), skins = path.join(m.game, 'content/cars', m.inputs.car, 'skins'), had = fs.readdirSync(skins); fs.mkdirSync(from, { recursive: true }); for (const f of ['ui_skin.json', 'body.dds']) fs.writeFileSync(path.join(from, f), 'ours');
  const r = await go(m, 'whole', { 'skin-from': from }); assert.strictEqual(r.exit, 0, r.said); assert.match(r.said, /is lent to the car/); assert.deepStrictEqual(fs.readdirSync(skins), had); allBack(m); });
test('a-drive-by: a part with a car sent past and one ridden along with is gone through, and one with no speed is refused', async () => {
  const m = world(), by = { pass: 'by', from: [0, 0, -50], nose: [0, 1], speed: 50, shots: 3, within: 9 }, stops = (a) => fs.writeFileSync(path.join(m.top, 'stops.json'), JSON.stringify([{ name: 'pad', eye: [5, 1, 0], look: [0, 0, 0], acts: [a, { pass: 'along', from: [0, 0, -50], nose: [0, 1], speed: 50, shots: 3, ride: [2, 1, 0], at: [0, 0, 0] }] }])), it = () => listOf(m, [{ name: 'a', track: 't180b_a' }]);
  stops(by); const r = await go(m, 'whole', it()); assert.strictEqual(r.exit, 0, r.said); allBack(m);
  stops({ ...by, speed: 0 }); const bad = await go(m, 'whole', { ...it(), open: 'plan' }).catch((e) => ({ said: e.message })); assert.match(bad.said, /a pass has a speed/);
});
test('after-a-leap: a part leapt to and one gone along with pictures is gone through, and a leap without a place is refused', async () => {
  const m = world(), stops = (l) => fs.writeFileSync(path.join(m.top, 'stops.json'), JSON.stringify(l)), it = () => listOf(m, [{ name: 'a', track: 't180b_a' }]), pad = { name: 'pad', eye: [5, 1, 0], look: [0, 0, 0] };
  stops([pad, { ...pad, name: 'there', eye: [900, 1, 0], jump: 1 }, { name: 'way', way: [[0, 1, 0], [100, 1, 0]], speed: 100, ahead: 20, seen: 50 }]); const r = await go(m, 'whole', it()); assert.strictEqual(r.exit, 0, r.said); allBack(m);
  stops([{ name: 'pad', jump: 1 }]); const bad = await go(m, 'whole', { ...it(), open: 'plan' }).catch((e) => ({ said: e.message })); assert.match(bad.said, /jump is seconds/);
});
test('a-filmed-lap: a part with a driven lap is gone through, and one whose take runs past the drive is refused', async () => {
  const m = world(), lap = (at) => fs.writeFileSync(path.join(m.top, 'stops.json'), JSON.stringify([{ name: 'pad', acts: [{ ai: 'lap', from: 0, seconds: 2, fps: 10, film: [{ at, seconds: 1, ride: [2, 1, 0] }] }] }])), it = () => listOf(m, [{ name: 'a', track: 't180b_a' }]);
  lap(0); const r = await go(m, 'whole', it()); assert.strictEqual(r.exit, 0, r.said); allBack(m); lap(5); const bad = await go(m, 'whole', { ...it(), open: 'plan' }).catch((e) => ({ said: e.message })); assert.match(bad.said, /within the drive/);
});
