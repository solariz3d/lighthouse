'use strict';
// A visit under graphics settings that are worn for it alone: they are in the files while the game is open, and his own are back after every end.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { sleep } = require('./game.js'), { settingsOf } = require('./visit.js'), { stopsOf } = require('./run.js'), { w, world, go, allBack, ours } = require('./rehearsal.js');
const profiles = (m, more = []) => { const f = path.join(m.top, 'profiles.json'); w(f, JSON.stringify({ profiles: [{ id: 'base', set: [{ file: 'cfg/video.ini', section: 'VIDEO', key: 'AASAMPLES', value: '4' }] }, { id: 'full', with: 'base', set: [{ file: 'extension/extra_fx.ini', section: 'BASIC', key: 'ENABLED', value: '1' }, { file: 'extension/weather_fx.ini', section: 'PERFORMANCE', key: 'A', value: '2' }, ...more] }] })); return f; };

test('killed while the game is open: the settings were worn, and his own are back', async () => {
  const m = world(), settings = profiles(m) + '#full', env = { ...process.env, PRETEND: 'hang', PRETEND_DOCS: m.docs, NODE_OPTIONS: '--require ' + JSON.stringify(path.join(__dirname, 'pretend.js').replace(/\\/g, '/')), CONSONANCE_PROC_LIST: m.procs };
  const p = spawn(process.execPath, ['-e', `require(${JSON.stringify(path.join(__dirname, 'run.js'))}).run({inputs:${JSON.stringify({ ...m.inputs, settings })},out:${JSON.stringify(m.top)},log(){}})`], { env, stdio: 'ignore' });
  const until = async (what, ms) => { for (const t = Date.now(); !await what();) { assert.ok(Date.now() - t < ms, 'waited too long'); await sleep(200); } }, cfg = (f) => fs.readFileSync(path.join(m.docs, 'cfg', f), 'latin1');
  await until(() => cfg('video.ini') === 'spoilt', 30000);
  assert.match(cfg('extension/extra_fx.ini'), /\[BASIC\]\s+ENABLED=1/); assert.strictEqual(cfg('extension/weather_fx.ini'), "[BASIC]\r\nCONTROLLER='his'\r\n\r\n[PERFORMANCE]\r\nA=2\r\n");
  p.kill(); const { dir } = JSON.parse(fs.readFileSync(path.join(m.visits, 'open.json'), 'utf8')); await until(() => JSON.parse(fs.readFileSync(path.join(dir, 'state.json'), 'utf8')).phase === 'done', 45000);
  assert.strictEqual((await ours(m)).length, 0); allBack(m);
});
test('a profile stands on another: that one comes first, so its own values win', () => {
  const m = world(), l = settingsOf(profiles(m, [{ file: 'cfg/video.ini', section: 'VIDEO', key: 'AASAMPLES', value: '2' }]) + '#full'); assert.deepStrictEqual(l.map((s) => s.file + ' ' + s.key + '=' + s.value), ['video.ini AASAMPLES=4', 'extension/extra_fx.ini ENABLED=1', 'extension/weather_fx.ini A=2', 'video.ini AASAMPLES=2']);
});
test('what is not a graphics setting is refused, and nothing is opened', async () => { for (const s of [{ file: 'cfg/controls.ini', section: 'STEER', key: 'JOY', value: '1' }, { file: 'extension/../race.ini', section: 'RACE', key: 'CAR', value: 'x' }, { file: 'cfg/video.ini', section: 'VIDEO', key: 'WIDTH', value: '1\r\n[X]' }]) { const m = world(); await assert.rejects(go(m, 'whole', { settings: profiles(m, [s]) + '#full' }), /not a graphics setting/); allBack(m); } });
test('a profile that is not there is refused', () => { const m = world(); assert.throws(() => settingsOf(profiles(m) + '#ultra'), /has no profile ultra/); });
test('a stop sets the patch\'s graphics and nothing else', () => { const m = world(), f = path.join(m.top, 's.json'), of = (module) => { w(f, JSON.stringify([{ name: 'a', set: [{ module, section: 'TAA', key: 'ENABLED', value: '1' }] }])); return stopsOf(f); }; assert.strictEqual(of('extra_fx').length, 1); assert.throws(() => of('ffb_tweaks'), /graphics modules/); });
test('an effect is held against the stops without it on both sides, and the sheet says how far those wandered', () => {
  const { effectsOf } = require('./sheet.js'), at = (name, ms, bareOf) => ({ name, set: [], bareOf, time: { p50: ms, cpu: 1, gpu: ms } }), l = effectsOf([at('off-0', 2, true), at('taa', 2.5), at('off-1', 2.2, true)]); assert.match(l[2], /taa +0\.40 +0\.00 +0\.40 +\(0\.20, card 0\.20\)/); assert.strictEqual(effectsOf([at('taa', 2.5)]).length, 0);
});
