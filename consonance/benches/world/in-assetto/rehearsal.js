'use strict';
// rehearsal.js: made-up folders and node itself as the game (pretend.js), for the tests of a whole visit. The real game and the real settings are never named here.
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const scratch = require('../../../tools/scratch.js');
const { run } = require('./run.js'), { walk, sumOf } = require('./keep.js'), { sleep, running } = require('./game.js'), card = require('./bench.json'), { STAND_IN } = require('./pretend.js');
const w = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
// a file is what it holds and its time, to the millisecond: finer than that no call can set it
const picture = (dir) => Object.fromEntries(walk(dir).files.map((f) => [f, sumOf(fs.readFileSync(path.join(dir, f))) + ' ' + Math.round(fs.statSync(path.join(dir, f)).mtimeMs)]));

function world() {
  const top = scratch.mkdtemp('in-assetto-test-'), game = path.join(top, 'game'), docs = path.join(top, 'docs'), track = path.join(top, 't180b_world'), visits = path.join(top, 'visits'), stops = path.join(top, 'stops.json'), procs = path.join(top, 'procs.txt');
  fs.mkdirSync(game, { recursive: true }); fs.copyFileSync(process.execPath, path.join(game, STAND_IN)); w(path.join(game, 'content/cars/abarth500/skins/0_white_scorpion/a.txt'), ''); w(path.join(game, 'content/weather/3_clear/a.txt'), ''); w(path.join(game, 'content/tracks/his_track/a.kn5'), 'his'); w(path.join(game, 'apps/python/sol/settings/settings.ini'), 'his'); w(path.join(game, 'cache/a.bin'), 'c');
  w(path.join(docs, 'cfg/race.ini'), '[RACE]\r\nTRACK=his\r\n'); w(path.join(docs, 'cfg/audio.ini'), '[LEVELS]\r\nMASTER=0.22\r\n'); w(path.join(docs, 'cfg/video.ini'), 'V'); w(path.join(docs, 'cfg/replay.ini'), '[AUTOSAVE]\r\nENABLED=1\r\n'); w(path.join(docs, 'cfg/extension/state/imgui.ini'), 'I'); w(path.join(docs, 'cfg/extension/weather_fx.ini'), "[BASIC]\r\nCONTROLLER='his'\r\n\r\n[PERFORMANCE]\r\nA=1\r\n"); w(path.join(game, 'extension/weather/his/weather.lua'), 'his'); w(path.join(docs, 'replay/old.acreplay'), 'R'); w(path.join(docs, 'setups/a.ini'), 'S'); w(path.join(docs, 'logs/tries.txt'), '');
  w(path.join(track, 'models.ini'), '[MODEL_0]\nFILE=a.kn5\n'); w(path.join(track, 'a.kn5'), 'k'); w(path.join(track, 'data/surfaces.ini'), ''); w(path.join(track, 'ui/ui_track.json'), '{}'); w(stops, JSON.stringify([{ name: 'pad' }])); fs.mkdirSync(visits); w(procs, '1|explorer|1|\n');
  const inputs = { ...Object.fromEntries(Object.entries(card.inputs).filter(([, v]) => v.default !== undefined).map(([k, v]) => [k, v.default])), track, stops, game, documents: docs, visits, steam: 'no', program: STAND_IN };
  return { top, game, docs, visits, procs, inputs, before: { game: picture(game), docs: picture(docs) }, out: path.join(top, 'results') };
}
async function go(m, how, more = {}) {
  Object.assign(process.env, { PRETEND: how, PRETEND_DOCS: m.docs, NODE_OPTIONS: '--require ' + JSON.stringify(path.join(__dirname, 'pretend.js').replace(/\\/g, '/')), CONSONANCE_PROC_LIST: m.procs }); const said = []; fs.mkdirSync(m.out, { recursive: true });
  const exit = await run({ inputs: { ...m.inputs, ...more }, out: m.out, log: (t) => said.push(t) }); return { exit, said: said.join('\n') };
}
/** more folders beside the first, and a list of them: parts as in the list, each with its track made up */
function listOf(m, parts) {
  for (const p of parts) { const d = path.join(m.top, p.track); w(path.join(d, 'models.ini'), '[MODEL_0]\nFILE=a.kn5\n'); w(path.join(d, 'a.kn5'), 'k'); w(path.join(d, 'data/surfaces.ini'), ''); w(path.join(d, 'ui/ui_track.json'), '{}'); }
  const f = path.join(m.top, 'list.json'); w(f, JSON.stringify({ parts: parts.map((p) => ({ stops: 'stops.json', ...p })) })); return { list: f, track: undefined, stops: undefined, settle: '1', watch: '1' };
}
const allBack = (m) => { assert.deepStrictEqual(picture(m.game), m.before.game); assert.deepStrictEqual(picture(m.docs), m.before.docs); assert.ok(!fs.existsSync(path.join(m.game, 'content/tracks/t180b_world'))); };
const ours = async (m) => (await running(STAND_IN)).filter((r) => r.file.toLowerCase().startsWith(m.game.toLowerCase()));
/** another program of the same name, as if he had opened it */
const hisGame = (m) => spawn(path.join(m.game, STAND_IN), ['-e', 'setInterval(()=>{},1000)'], { stdio: 'ignore', env: { ...process.env, NODE_OPTIONS: '' } });
module.exports = { w, world, listOf, go, allBack, ours, hisGame };
