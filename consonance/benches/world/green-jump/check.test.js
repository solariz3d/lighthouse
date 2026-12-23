'use strict';
// One short example for each variation the card lists, in a real headless browser, on a tiny stand-in hub that paints bushes of small leaves over a floor with
// their shadow on it. Its bushes either change in one frame at a distance or thin little by little. bench.js check runs this file.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { project } = require('../../lib/fixture.js');
const { HUB } = require('../../lib/standinhub.js');
const bench = require('../../bench.js');
const { standout, over, LINE } = require('./run.js');

const P = project();
process.env.CONSONANCE_HEAVY_RUN_TOKEN = 'check';   // a stand-in hub is no heavy run

// a bush: { name, x (its middle in the picture), at: a distance }. rule: 'swap' at `at` metres one leaf in four is drawn, twice as big; 'shade' only the shadow goes there; 'none'. two: a second bush beside it, which changes 6 m further on
const WORLD = (rule, two) => `import { make } from './idlecam.js'; import { build } from './outside/desert.js';
build({ busy: () => false }); const frame = make([]), RULE = '${rule}', C = [0, 5, 100];
const ball = { center: { toArray: () => C }, radius: 10, clone() { return this; }, applyMatrix4() { return this; } };
const bush = (name, x, at) => ({ name, x, at, visible: true, isMesh: true, geometry: { boundingSphere: ball }, matrixWorld: {}, children: [], traverse(f) { f(this); } });
let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, leaves = Array.from({ length: 900 }, () => [r() * 100, r() * 90, 40 + r() * 60]);
const scene = { children: [bush('hub-green-a', 20, 50)${two ? ", bush('hub-green-b', 190, 56)" : ''}], updateMatrixWorld() {}, traverse(f) { this.children.forEach(f); } };
customElements.define('t180-world', class extends HTMLElement { async connect() {
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; c.style.width = '100%'; this.append(c); const g = c.getContext('2d');
  const render = () => { const p = this.pose; if (!p) return; const d = Math.hypot(...p.pos.map((v, i) => v - C[i])); if (p.pos[0] > 500 && scene.children.length < 3) scene.children.push(bush('tuft', 100, 1e9));
    g.fillStyle = 'rgb(150,110,80)'; g.fillRect(0, 0, 320, 180);
    for (const b of scene.children) { const far = d > b.at; if (!(far && RULE !== 'none')) { g.fillStyle = 'rgb(90,66,48)'; g.fillRect(b.x, 140, 100, 25); } if (!b.visible) continue;
      leaves.forEach(([x, y, t], i) => { if (far && RULE === 'swap' && i % 4) return; const s = far && RULE === 'swap' ? 8 : 4; g.fillStyle = 'rgb(' + t * 0.5 + ',' + t + ',' + t * 0.3 + ')'; g.fillRect(b.x + x, 30 + y, s, s); }); } };
  const W = this.W = { n: 14, scene, render, renderer: { domElement: c }, restDone: 1, drawnWhole: 1, camera: {}, solar: { info: () => ({}) } };
  const loop = () => { const p = frame(0, 0, 1); if (p) { this.pose = p; render(); } requestAnimationFrame(loop); }; loop(); } });
`;
const put = (rule, two) => P.commit({ ...HUB, 'app/home/world/world.js': WORLD(rule, two) }, rule);
let n = 0;
async function use(set) {
  const said = [], out = path.join(P.base, 'jump-' + ++n), card = bench.readCards().find((c) => c.name === 'green-jump');
  const exit = await bench.use(card, { checkouts: P.repo, green: '^hub-green-a$', from: '40', to: '60', ...set }, { seat: 'T', root: P.root, out, log: (l) => said.push(l) });
  const f = path.join(out, 'jumps.json'); return { exit, said: said.join('\n'), out, all: fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [] };
}
const jumps = (one) => one.tests.filter((t) => t.jump.length);

test('one-switch: a swap at 50 m is found, to 5 cm, and its two pictures are there', async () => {
  put('swap'); const r = await use({}); assert.strictEqual(r.exit, 1, r.said); const [j, more] = jumps(r.all[0]);
  assert.ok(!more, r.said); assert.ok(j.at <= 50 && j.at + j.length >= 50 && j.length <= 0.051, r.said); assert.ok(j.jump.includes('patch'));
  for (const k of ['a_inside', 'b_outside']) assert.ok(fs.statSync(path.join(r.out, `repo_${k}.jpg`)).size > 500, k);
});
test('one-switch: a shadow that goes by itself is a jump of the ground alone', async () => { put('shade'); const r = await use({}); assert.deepStrictEqual(jumps(r.all[0]).map((t) => t.jump), [['ground']], r.said); });
test('before-and-after: the second checkout is looked at where the first one jumped, and passes', async () => {
  put('swap'); const after = path.join(P.base, 'after'); fs.cpSync(P.repo, after, { recursive: true }); fs.writeFileSync(path.join(after, 'app/home/world/world.js'), WORLD('none'));
  const r = await use({ checkouts: P.repo + ',' + after }), [a, b] = r.all; assert.strictEqual(jumps(a).length, 1, r.said); assert.strictEqual(jumps(b).length, 0, r.said);
  assert.strictEqual(b.tests.at(-1).at, jumps(a)[0].at); assert.match(r.said, /where the first one jumped/);
});
test('whole-garden: with every group taken at once, each one\'s own switch is found', async () => { put('swap', true); const r = await use({ green: '^hub-green-', bearing: '20' }); assert.deepStrictEqual(jumps(r.all[0]).map((t) => Math.round(t.at)).sort(), [50, 56], r.said); });
test('in-an-area: the camera goes there first, and the green that is only there then is found', async () => {
  put('none'); const near = require('../map-stills/run.js').ALL.find((p) => p.cam && p.cam[0] > 500 && p.name.endsWith('-close')).name, r = await use({ green: 'tuft', one: '0', near }); assert.strictEqual(r.exit, 0, r.said); assert.strictEqual(r.all[0].aim.used, 1); });
test('a name that is not there is answered with the names that are', async () => { await assert.rejects(use({ green: '^nothing$' }), /Names there: hub-green-a/); });
test('the line: a step is measured against those round it, and only what passes the control by a line counts', () => {
  const flat = { share: 0, light: 0, patch: 10, ground: 9 }, rows = Array.from({ length: 9 }, (_, i) => ({ d: 40 + i, step: { ...flat, patch: i === 5 ? 60 : 10 } })), s = standout(rows).sort((a, b) => b.score - a.score)[0];
  assert.deepStrictEqual([s.from, s.to, s.usual.patch], [44, 45, 10]); assert.deepStrictEqual(over({ ...flat, share: LINE.share + 0.1, patch: 10 + LINE.patch }, flat), ['share']);
});
