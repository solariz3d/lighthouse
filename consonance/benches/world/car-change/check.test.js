'use strict';
// One short example for each variation the card lists, on a small page made here: a hub with cars, an engine that turns at once or late, and a car change that loses a frame or does not.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const { run, told, slowOnes, roundsOf } = require('./run.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'car-change-')); test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const game = path.join(dir, 'game'); for (const id of ['a_t180', 'b_t180']) { const d = path.join(game, 'content/cars', id); fs.mkdirSync(path.join(d, 'skins/one'), { recursive: true }); fs.writeFileSync(path.join(d, id + '.kn5'), 'x'); }
const tree = (name, late, block) => { const d = path.join(dir, name); fs.mkdirSync(path.join(d, 'app/home/world/areas'), { recursive: true });
  fs.writeFileSync(path.join(d, 'app/home/index.html'), `<!doctype html><title>x</title><button id="s">Start vehicle</button><button id="drive">go</button><div id="drive-world"></div><div class="ld" hidden></div>
<script>window.T180HomeDemo = () => ({ invoke: async (c) => (c === 'launch_race' ? { ok: true } : c === 'launch_result' ? { state: 'done' } : null) });</script>
<script>const I = T180HomeDemo('ok').invoke, e = document.createElement('t180-world'), on = []; let shown = true; e.W = { drawnWhole: Promise.resolve() }; e._loop = { state: () => ({ shown, frames: 0 }) };
e._hand = { cars: { running: () => on }, heard: () => ({ rpm: 900, state: 'idle' }), room: () => ({ ctx: { state: 'running' } }) }; document.getElementById('drive-world').append(e);
const home = window.__home = { state: { launch: { status: 'idle' }, cars: [{ id: 0 }, { id: 1 }] }, selectCar: () => { on.length = 0; setTimeout(() => { const t = performance.now(); while (performance.now() - t < ${block}); }, 60); } };
document.getElementById('s').onclick = () => setTimeout(() => { on[0] = 0; }, ${late});
document.getElementById('drive').onclick = async () => { await I('launch_race'); home.state.launch.status = 'waiting'; shown = false; on.length = 0; while ((await I('launch_result')).state !== 'done') await new Promise((r) => setTimeout(r, 50)); home.state.launch.status = 'done'; shown = true; };</script>`); return d; };
const old = tree('old', 400, 150), now = tree('now', 0, 0);
async function go(name, set) { const out = path.join(dir, name), said = [], exit = await run({ inputs: { checkouts: old + ',' + now, turns: '1', choices: '1', stay: '0.5', listen: '0.6', race: 'no', places: 'all', 'cars-from': game, window: '320x200', page: 'app/home/index.html?demo=ok', slow: '80', ...set }, out, log: (l) => said.push(l) }); return { exit, said: said.join('\n'), all: JSON.parse(fs.readFileSync(path.join(out, 'car-change.json'), 'utf8')) }; }

test('before-and-after: the lost frame and the late engine are the old checkout\'s', async () => { const r = await go('pair', {}); assert.equal(r.exit, 0, r.said); const [a, b] = r.all; assert.ok(a.choices[0].longest >= 140 && a.choices[0].slow >= 1, r.said); assert.ok(b.choices[0].longest < a.choices[0].longest, r.said); assert.ok(a.clicks[0].ms >= 390 && b.clicks[0].ms < 300, r.said); });
test('after-a-race: Start is clicked once more on the hub that is back', async () => { const r = await go('race', { checkouts: now, race: 'yes' }); assert.equal(r.exit, 0, r.said); assert.deepEqual(r.all[0].clicks.map((c) => c.what), ['car 2', 'after the race']); assert.match(r.said, /the same hub/); });
test('a slow frame is told with the steps that touch it, and none that do not', () => {
  const got = slowOnes({ frames: [[100, 10], [140, 40], [150, 10]], steps: [[90, 5, 'before'], [110, 20, 'in it'], [145, 2, 'after']], long: [] }, 50, 25); assert.deepEqual(got, [{ at: 90, ms: 40, sound: ['in it 20'] }]); });
test('no frames, one frame, and the rounds the other way about', () => { assert.deepEqual(told([], 25), { frames: 0, middle: 0, p95: 0, p99: 0, longest: 0, slow: 0 }); assert.equal(told([30], 25).slow, 1); assert.deepEqual(roundsOf(['a', 'b'], 2), ['a', 'b', 'b', 'a']); });
