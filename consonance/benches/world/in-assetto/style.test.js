'use strict';
// A visit with a weather style of ours: it is chosen for the visit alone, and his own setting and folders are as they were after every end.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { sleep } = require('./game.js'), { raceIni } = require('./visit.js'), { world, listOf, go, allBack, ours } = require('./rehearsal.js');
const NAME = 't180b_air', styleIn = (m, files = ['weather.lua', 'manifest.ini', 'sky.fx']) => { const d = path.join(m.top, NAME); fs.mkdirSync(d); for (const f of files) fs.writeFileSync(path.join(d, f), 'ours'); return d; };
const setting = (m) => path.join(m.docs, 'cfg/extension/weather_fx.ini'), there = (m) => path.join(m.game, 'extension/weather', NAME);

test('killed while the game is open: the style was chosen, and his own is back', async () => {
  const m = world(), style = styleIn(m), env = { ...process.env, PRETEND: 'hang', PRETEND_DOCS: m.docs, NODE_OPTIONS: '--require ' + JSON.stringify(path.join(__dirname, 'pretend.js').replace(/\\/g, '/')), CONSONANCE_PROC_LIST: m.procs };
  const p = spawn(process.execPath, ['-e', `require(${JSON.stringify(path.join(__dirname, 'run.js'))}).run({inputs:${JSON.stringify({ ...m.inputs, style })},out:${JSON.stringify(m.top)},log(){}})`], { env, stdio: 'ignore' });
  const until = async (what, ms) => { for (const t = Date.now(); !await what();) { assert.ok(Date.now() - t < ms, 'waited too long'); await sleep(200); } };
  await until(() => fs.readFileSync(path.join(m.docs, 'cfg/video.ini'), 'utf8') === 'spoilt', 30000);
  assert.strictEqual(fs.readFileSync(setting(m), 'latin1'), `[BASIC]\r\nIMPLEMENTATION=${NAME}\r\nCONTROLLER='his'\r\n\r\n[PERFORMANCE]\r\nA=1\r\n`); assert.ok(fs.existsSync(path.join(there(m), 'sky.fx')));
  p.kill(); const { dir } = JSON.parse(fs.readFileSync(path.join(m.visits, 'open.json'), 'utf8')); await until(() => JSON.parse(fs.readFileSync(path.join(dir, 'state.json'), 'utf8')).phase === 'done', 45000);
  assert.strictEqual((await ours(m)).length, 0); assert.ok(!fs.existsSync(there(m))); allBack(m);
});
test('a part with the style that crashes, then one without: the second runs under his own', async () => {
  const m = world(), style = styleIn(m), r = await go(m, JSON.stringify({ t180b_z: 'whole', t180b_a: 'closed', t180b_b: 'whole' }), listOf(m, [{ name: 'z', track: 't180b_z' }, { name: 'a', track: 't180b_a', style }, { name: 'b', track: 't180b_b' }]));
  const rows = JSON.parse(fs.readFileSync(path.join(m.out, 'visit.json'), 'utf8')); assert.deepStrictEqual(rows.map((p) => p.state), ['gone through', 'crashed', 'gone through'], r.said); assert.strictEqual(r.said.match(/the weather style/g).length, 1); assert.ok(!fs.existsSync(there(m))); allBack(m);
});
test('a style of that name that is there already is left alone, and nothing is opened', async () => {
  const m = world(), style = styleIn(m); fs.mkdirSync(there(m)); fs.writeFileSync(path.join(there(m), 'weather.lua'), 'older'); await assert.rejects(go(m, 'whole', { style }), /is there already/);
  assert.strictEqual(fs.readFileSync(path.join(there(m), 'weather.lua'), 'utf8'), 'older'); assert.doesNotMatch(fs.readFileSync(setting(m), 'latin1'), /IMPLEMENTATION/);
});
test('half a style is refused', async () => { const m = world(); await assert.rejects(go(m, 'whole', { style: styleIn(m, ['weather.lua']) }), /not whole: manifest.ini/); });
test('the day is written for the game, and only where one is said', () => {
  const race = { track: 't', car: 'c', skin: 's', weather: 'w' }; assert.match(raceIni({ ...race, date: '2024-04-02' }), /__CM_DATE=1712016000\r\n/); assert.doesNotMatch(raceIni(race), /__CM_DATE/);
});
test('the wind is written for the game, and is none where none is said', () => {
  const race = { track: 't', car: 'c', skin: 's', weather: 'w' }; assert.match(raceIni({ ...race, wind: 20 }), /SPEED_KMH_MIN=20\r\nSPEED_KMH_MAX=20\r\n/); assert.match(raceIni(race), /SPEED_KMH_MIN=0\r\nSPEED_KMH_MAX=0\r\n/);
});
