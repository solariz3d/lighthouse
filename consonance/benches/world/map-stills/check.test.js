'use strict';
// One short example for each variation the card lists, in a real headless browser, on a tiny stand-in hub that paints its camera's name and light as a
// flat colour. bench.js check runs this file.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { project } = require('../../lib/fixture.js');
const { HUB } = require('../../lib/standinhub.js');
const { pick, lightsOf, ALL } = require('./run.js');

const P = project();
process.env.CONSONANCE_HEAVY_RUN_TOKEN = 'check';   // a stand-in hub is no heavy run
P.commit(HUB, 'hub');
const has = (dir, f) => fs.existsSync(path.join(dir, f)) && fs.statSync(path.join(dir, f)).size > 500;

let first;
test('one-area: five pictures of the area and its sheet', async () => {
  first = await useHub({ places: 'dam' });
  assert.strictEqual(first.exit, 0, first.said);
  for (const k of ['ground', 'car', 'close', 'air', 'hub']) assert.ok(has(first.out, `noon_dam-${k}.jpg`), k);
  assert.ok(has(first.out, 'sheet_dam.jpg')); assert.match(first.said, /areas standing: dam/);
});
test('sun-of-a-game: a latitude left out is left out, 0 is one, and words are none', async () => {
  const none = await useHub({ places: 'dam-air', latitude: '' }); assert.strictEqual(none.exit, 0, none.said);
  for (const [latitude, says] of [['0', /does not say its sun's latitude/], ['north', /latitude is degrees north/]]) await assert.rejects(useHub({ places: 'dam-air', latitude }).then((r) => { throw new Error(r.said); }), says);   // the stand-in hub has no sun to turn: asked for one, the bench says so
});
test('four-lights: one opening, and the clock is really moved for each light', async () => {
  const r = await useHub({ places: 'farms-air', lights: 'all' });
  assert.strictEqual(r.exit, 0, r.said);
  const pics = ['noon', 'low', 'dusk', 'night'].map((l) => fs.readFileSync(path.join(r.out, `${l}_farms-air.jpg`)).toString('base64'));
  assert.strictEqual(new Set(pics).size, 4);
});
test('against-last-pass: the pictures in both passes are laid side by side', async () => {
  const r = await useHub({ places: 'dam-air', against: first.out });
  assert.strictEqual(r.exit, 0, r.said); assert.ok(has(r.out, 'beside_dam.jpg'));
});
test('two-finished-passes: nothing is drawn again, and a pass with no picture in common is a fault', async () => {
  const bench = require('../../bench.js'), card = bench.readCards().find((c) => c.name === 'map-stills'), said = [], one = first.out + '-copy';
  fs.cpSync(first.out, one, { recursive: true }); fs.rmSync(path.join(one, 'beside_dam.jpg'), { force: true });
  assert.strictEqual(await bench.use(card, { against: first.out }, { seat: 'T', root: P.root, out: one, log: (l) => said.push(l) }), 0, said.join('\n'));
  assert.ok(has(one, 'beside_dam.jpg'));
  const empty = first.out + '-other'; fs.mkdirSync(empty); fs.writeFileSync(path.join(empty, 'noon_cave-air.jpg'), 'x');
  assert.strictEqual(await bench.use(card, { against: empty }, { seat: 'T', root: P.root, out: one, log: (l) => said.push(l) }), 1);
});
test('hub-idle-shots: idle shots are taken by number, at their own poses', async () => {
  const r = await useHub({ places: 'idle,out' }), rec = JSON.parse(fs.readFileSync(path.join(r.out, 'stills.json'), 'utf8'));
  assert.strictEqual(r.exit, 0, r.said); assert.strictEqual(Object.keys(rec.shots).length, 13);
  assert.strictEqual(rec.shots['noon_shot05.jpg'].pos[0], 4);
});
// a hub that has its own table of three shots, says where each camera stands, and lets a car be chosen and turned
const TABLE = 'const SHOTS = [{ name: "nose", family: "car", at: 1 }, { name: "ring", family: "cars", at: 2 }, { name: "tail", family: "car", at: 3 }];\nif (typeof module !== "undefined" && module.exports) module.exports = { SHOTS }; else window.T180IdleShots = { SHOTS };\n';
const SAYS = 'window.T180IdlePlace = { measuresOf: (i) => i, poseOf: (s, u, ctx) => ({ pos: [s.at, 100 * ctx.bay + (window.__turned || 0), 10 * u], dir: [0, 0, 1], fov: 40 }) };\n';
const OWN = { 'app/home/world/idleshots.js': TABLE, 'app/home/world/idleplace.js': SAYS,
  'app/home/controller.js': 'const S = { cars: [{ id: "a" }, { id: "a2" }, { id: "a3" }] }; window.T180Home = { createHomeController: () => ({ state: S, scan: async () => {}, selectCar: (id) => { window.__car = S.cars.findIndex((c) => c.id === id); } }) };\n',
  'app/home/world/world.js': "import './idleshots.js'; import './idleplace.js';\n" + HUB['app/home/world/world.js'].replace('solar: { info: () => ({})', 'chosen: () => window.__car || 0, turn: (a) => { window.__turned = Math.round(-a * 180 / Math.PI); }, moving: () => false, mapSide: () => ({ sharp: true }), scene: { traverse() {}, updateMatrixWorld() {} }, solar: { info: () => ({ bays: [0, 1, 2], rr: 30 })') };
test('any-car: the checkout\'s own table, whole and by family, of the car, the turn and the moment asked for', async () => {
  P.commit(OWN, 'own table');
  try {
    const all = await useHub({ places: 'idle' }); assert.strictEqual(all.exit, 0, all.said);
    for (const f of ['noon_shot01.jpg', 'noon_shot02.jpg', 'noon_shot03.jpg', 'sheet_shots-car.jpg', 'sheet_shots-cars.jpg']) assert.ok(has(all.out, f), f); assert.ok(!fs.existsSync(path.join(all.out, 'noon_shot04.jpg')));
    const r = await useHub({ places: 'shots-car', car: '1,3', turned: '0,90', at: 'start,end' }), S = JSON.parse(fs.readFileSync(path.join(r.out, 'stills.json'), 'utf8')).shots; assert.strictEqual(r.exit, 0, r.said);
    assert.strictEqual(Object.keys(S).length, 16); assert.deepStrictEqual(S['noon_shot03.jpg'].pos, [3, 0, 0]); assert.deepStrictEqual(S['noon_shot03-car3-turned90-end.jpg'].pos, [3, 290, 10]); assert.strictEqual(S['noon_shot03.jpg'].says, 'tail');
  } finally { P.commit(HUB, 'back'); }
  await assert.rejects(useHub({ places: 'shot01', car: '2' }), /car 2 could not be chosen/);   // an older hub, which cannot say who is chosen
});
test('same-pictures: a hub beside its own copy is the same, still and in flight; one with another colour is found and named', async () => {
  const old = path.join(P.base, 'old-checkout'); fs.cpSync(P.repo, old, { recursive: true }); process.env.CONSONANCE_SAME_KEPT = path.join(P.base, 'kept');
  const r = await useHub({ same: old, places: 'dam-close,flight', scale: '1' }), S = JSON.parse(fs.readFileSync(path.join(r.out, 'same.json'), 'utf8'));
  assert.strictEqual(r.exit, 0, r.said); assert.strictEqual(Object.keys(S.views).length, 11); assert.ok(Object.values(S.views).every((v) => v.verdict === 'same'), r.said); assert.doesNotMatch(r.said, /are kept from an earlier run/);
  P.commit({ 'app/home/world/world.js': HUB['app/home/world/world.js'].replace(',90)', ',120)') }, 'bluer');
  try {
    const n = await useHub({ same: old, places: 'dam-close,flight', scale: '1' }), v = JSON.parse(fs.readFileSync(path.join(n.out, 'same.json'), 'utf8')).views['noon_dam-close'];
    assert.strictEqual(n.exit, 1, n.said); assert.match(n.said, /are kept from an earlier run/); assert.match(n.said, /DIFFERENT +noon_dam-close/); assert.strictEqual(v.worst, 30); assert.strictEqual(v.share, 1); assert.ok(has(n.out, 'noon_dam-close_where.png'));
  } finally { P.commit(HUB, 'back'); }
  await assert.rejects(useHub({ places: 'dam-close', plant: 'dam' }), /plant goes with same/);
});
// a table of one road, 200 m due east at z 40, 8 m wide, and a bridge at its far end
const ROAD = { 'app/home/world/outside/network.js': 'export const ROADS = [{ name: "the new road", w: 8, p: [[0, 40], [200, 40]] }];\nexport const BRIDGES = [{ road: "the new road", from: 150, to: 200, deck: 9 }];\n',
  'app/home/world/areas/plan.js': 'export const AREAS = { shed: { x: 100, z: 200, swap: 50 } };\nexport const toWorld = (p, x, z) => [p.x + x, p.z + z];\n' };
test('road-before-after: a driver in the right-hand lane, by day and night, and an older checkout without the road from the same spot', async () => {
  const old = path.join(P.base, 'before-the-road'); fs.cpSync(P.repo, old, { recursive: true }); P.commit(ROAD, 'a road');
  const r = await useHub({ before: old, eyes: 'the new road @ 50; other: The New Road @ 160 back ahead 20', lights: 'noon,night' }), at = (d, f) => JSON.parse(fs.readFileSync(path.join(d, 'stills.json'), 'utf8')).shots[f].pos;
  assert.strictEqual(r.exit, 0, r.said); assert.ok(has(r.out, 'pair_the-new-road-50.jpg')); assert.ok(has(r.out, 'pair_other.jpg')); assert.ok(has(path.join(r.out, 'before'), 'night_other.jpg'));
  assert.deepStrictEqual(at(r.out, 'noon_the-new-road-50.jpg'), [50, 6.19, 42]); assert.deepStrictEqual(at(r.out, 'night_other.jpg'), [160, 10.19, 38]); assert.deepStrictEqual(at(path.join(r.out, 'before'), 'night_other.jpg'), [160, 10.19, 38]);
});
test('place-without-camera: points of one\'s own, inline or from a file; a wrong one is refused before anything opens, with what to give', async () => {
  const f = path.join(P.base, 'eyes.json'); fs.writeFileSync(f, JSON.stringify({ front: '10,20,1.5 to 40,20,0', air: 'shed 10,20,80 to 40,20,0 lens 35' }));
  const r = await useHub({ eyes: f, lights: 'day=2026-06-21T10:30' }), S = JSON.parse(fs.readFileSync(path.join(r.out, 'stills.json'), 'utf8')).shots; assert.strictEqual(r.exit, 0, r.said); assert.ok(has(r.out, 'sheet_eyes.jpg')); assert.deepStrictEqual(Object.values(S).map((s) => s.pos), [[10, 6.5, 20], [110, 85, 220]]); assert.ok(has(r.out, 'day_air.jpg'));
  for (const [eyes, why] of [['10,20 to 40,20,0', /where it stands, then what it looks at/], ['barn 1,2,3 to 4,5,6', /no place called barn[^]*shed/], ['no such road @ 5', /no road called no such road[^]*the new road/], ['the new road @ 180', /60 m ahead is past the end[^]*200 m long/], ['out: 1,2,3 to 4,5,6', /a fixed camera called out/]]) await assert.rejects(useHub({ eyes }), why);
});
test('older-hub: a hub with no land and no areas is photographed all the same', async () => {
  P.commit({ 'app/home/world/outside/desert.js': 'export function build() {}\n' }, 'older');
  const r = await useHub({ places: 'out' }); P.commit(HUB, 'back');
  assert.strictEqual(r.exit, 0, r.said); assert.ok(has(r.out, 'noon_out.jpg'));
});
test('a page that complains is a fault that names its picture, and a hub whose cameras cannot be held is refused', async () => {
  P.commit({ 'app/home/world/world.js': HUB['app/home/world/world.js'].replace('clock = d;', 'console.error("no sky");') }, 'bad');
  const r = await useHub({ places: 'out', lights: 'noon,low' }); assert.strictEqual(r.exit, 1); assert.match(r.said, /FAULT low out: error: no sky/);
  P.commit({ 'app/home/world/idlecam.js': HUB['app/home/world/idlecam.js'].replace('exposure) =>', 'exposure ) =>') }, 'moved');
  await assert.rejects(useHub({ places: 'out' }), /cameras cannot be held/); P.commit(HUB, 'back');
});
test('the stand-in car is the size it is asked to be, whole, and faces along +z', () => {
  const { carKn5, CARS } = require('./standin.js'), root = path.join(P.base, 'writer'); let scene = null; fs.mkdirSync(path.join(root, 'src/export'), { recursive: true });
  fs.writeFileSync(path.join(root, 'src/export/kn5write.js'), 'exports.writeKn5 = (s) => { globalThis.__scene = s; return Buffer.from("x"); };\n');
  for (const c of CARS) { carKn5(root, c); scene = globalThis.__scene; const lo = [9, 9, 9], hi = [-9, -9, -9];
    for (const m of scene.root.children) { assert.ok(m.normals.every(Number.isFinite), m.name); m.positions.forEach((x, i) => { lo[i % 3] = Math.min(lo[i % 3], x); hi[i % 3] = Math.max(hi[i % 3], x); }); }
    [c.width, c.height, c.length].forEach((want, k) => assert.ok(Math.abs(hi[k] - lo[k] - want) < 0.01, `${hi[k] - lo[k]} for ${want}`)); }
  const z = (name) => scene.root.children.find((m) => m.name === name).positions[2]; assert.ok(z('lamps') > 0 && z('jet') < 0);
});
// a builder's page in little: a road as wide as the picture, whose right half stands behind something the world's depth holds and the land's does not
const BUILDER = {
  'app/index.html': `<!doctype html><style>canvas{position:absolute;inset:0;width:320px;height:180px}</style><div class="preview-hud">Free view</div><div id="preview"><canvas class="preview-world"></canvas><canvas id="road" width="320" height="180"></canvas></div>
<script>const win = window; let closeDirty; const shell = { doc: { pieces: [] }, getState: () => ({ history: { present: shell.doc } }), adopt: (d) => { shell.doc = structuredClone(d); }, extend: (p) => shell.doc.pieces.push(p) };
closeDirty = () => false;</script><script src="/app/preview/index.js"></script><script src="/app/preview/worldview.js"></script><script src="/app/preview/preview.js"></script>`,
  'app/preview/index.js': 'function hand(p) { return { preview: p, unmount() {} }; }',
  'app/preview/worldview.js': 'const scene = {}, renderer = { backend: { device: {} } }; let desert; { const made = { land: { at: () => 2 } }; desert = made; }',
  'app/preview/preview.js': `const gl = document.getElementById('road').getContext('webgl2'), world = { depthPicture: () => ({}) }, free = { lookFrom() {}, look() {} }, R = { draw(w) {
  gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 80, w.picture ? 160 : 320, 20); gl.clearColor(1, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } };
hand({ renderer: R, rig: { free }, setMode() {}, setGuides() {}, view: () => ({ pose: { eye: [0, 0, 0] } }) }); const frame = () => { R.draw({ picture: world.depthPicture() }); requestAnimationFrame(frame); }; frame();`,
};
test('road-in-the-builder: with hides both, the half that stands behind a thing is gone in one picture and there in the other, and an eye keeps to its own road', async () => {
  P.commit(BUILDER, 'a builder');
  const r = await useHub({ tracks: 'low: 0,0,1 90 100; high: 0,0,@9 90 100', eyes: 'low-side: 0,9,2 to 5,5,0', hides: 'both' }); assert.strictEqual(r.exit, 0, r.said);
  for (const f of ['builder_low_low-side.png', 'builder_low_low-side_land-only.png', 'sheet_builder.jpg']) assert.ok(has(r.out, f), f);
  assert.match(r.said, /all 3200 0, land only 6400 0/); assert.match(r.said, /high: begins 9\.0 m up, 1 pieces/); assert.ok(!/high_low-side/.test(r.said), r.said);
  await assert.rejects(useHub({ tracks: 'low: 0,0,1 90 900', eyes: '0,9,2 to 5,5,0' }), /at most 500 m/);
});
test('names: a wrong place or light is refused, and every place has its own name', () => {
  assert.throws(() => pick('damm'), /no place called damm/); assert.throws(() => lightsOf('noon,evening'), /no light called evening/);
  assert.strictEqual(new Set(ALL.map((p) => p.name)).size, 70); assert.strictEqual(pick('-air').length, 9); assert.strictEqual(pick('4')[0].name, 'shot04');
});
let n = 0;
async function useHub(set) {
  const bench = require('../../bench.js'), card = bench.readCards().find((c) => c.name === 'map-stills'), said = [], out = path.join(P.base, 'pass-' + ++n);
  const exit = await bench.use(card, { checkout: P.repo, scale: '0.3', ...set }, { seat: 'T', root: P.root, out, log: (l) => said.push(l) });
  return { exit, said: said.join('\n'), out };
}
// ---- a world that stays open: its keeper is a real process, with a real browser ----
const W = require('../../lib/standing.js'), { pidAlive } = require('../../../tools/heavy-run.js');
process.env.CONSONANCE_WORLDS = path.join(P.base, 'worlds'); process.env.CONSONANCE_PROC_LIST = path.join(P.base, 'processes.txt'); fs.writeFileSync(process.env.CONSONANCE_PROC_LIST, '1|idle|0|\n');   // whatever is open on this machine
const mine = () => W.worlds().find((w) => w.root === path.resolve(P.repo)), until = async (ok, ms = 8000) => { const t = Date.now(); while (!ok()) { if (Date.now() - t > ms) return false; await new Promise((r) => setTimeout(r, 100)); } return true; };
test.after(() => W.endWorld(P.repo));
test('world-stays-open: the second look finds the world of the first, and every picture says what it was made from', async () => {
  const a = await useHub({ places: 'dam-air', stand: 'yes' }), w = mine(); assert.strictEqual(a.exit, 0, a.said); assert.ok(w, a.said);
  const b = await useHub({ places: 'dam-close,out', lights: 'noon,night', stand: 'yes' }); assert.strictEqual(b.exit, 0, b.said); assert.match(b.said, /a world stands since/); assert.strictEqual(mine().pid, w.pid);
  const from = JSON.parse(fs.readFileSync(path.join(b.out, 'stills.json'), 'utf8')).shots['night_out.jpg'].from; assert.ok(fs.readFileSync(path.join(b.out, 'night_out.jpg')).includes(from.sha)); assert.ok(JSON.parse(fs.readFileSync(path.join(b.out, `made_from_${from.sha}.json`), 'utf8')).files['app/home/world/world.js']);
  assert.notStrictEqual(fs.readFileSync(path.join(b.out, 'noon_out.jpg'), 'base64'), fs.readFileSync(path.join(b.out, 'night_out.jpg'), 'base64'));
});
test('a standing world with a changed file is never passed off as the new one: it is named OLD, or opened anew', async () => {
  await useHub({ places: 'out', stand: 'yes' }); const w = mine(); P.commit({ 'app/home/world/world.js': HUB['app/home/world/world.js'].replace("',90)'", "',10)'") }, 'another colour');
  try {
    const old = await useHub({ places: 'out', stand: 'old' }); assert.match(old.said, /AN OLD VERSION/); assert.ok(has(old.out, 'OLD-noon_out.jpg')); assert.ok(!fs.existsSync(path.join(old.out, 'noon_out.jpg'))); assert.strictEqual(mine().pid, w.pid);
    const now = await useHub({ places: 'out', stand: 'yes' }); assert.match(now.said, /world\.js has changed/); assert.notStrictEqual(mine().pid, w.pid); assert.ok(!pidAlive(w.browser), 'the old browser is still there');
    const [x, y] = [path.join(old.out, 'OLD-noon_out.jpg'), path.join(now.out, 'noon_out.jpg')].map((f) => { const b = fs.readFileSync(f); return b.subarray(4 + b.readUInt16BE(4)).toString('base64'); }); assert.notStrictEqual(x, y);
  } finally { P.commit(HUB, 'back'); }
});
test('a hold ends a standing world and its browser by itself, and no look is taken while it stands', async () => {
  process.env.CONSONANCE_DATA = path.join(P.base, 'data'); await W.endWorld(P.repo); await useHub({ places: 'out', stand: 'yes' }); const w = mine(), f = path.join(P.base, 'data/heavy-run.hold'); fs.writeFileSync(f, JSON.stringify({ pid: process.pid, seat: 'T', cmd: 'timing', exclusive: true, token: 'x', started: new Date().toISOString() }));
  try { assert.ok(await until(() => !pidAlive(w.pid) && !pidAlive(w.browser)), 'it stood on'); await assert.rejects(useHub({ places: 'out', stand: 'yes' }), /an exclusive hold stands/); } finally { fs.unlinkSync(f); }
});
test('another branch ends it', async () => {
  await useHub({ places: 'out', stand: 'yes' }); const w = mine(); P.git('checkout', '-q', '-b', 'other'); try { assert.ok(await until(() => !pidAlive(w.browser)), 'it stood on after the branch'); } finally { P.git('checkout', '-q', 'main'); }
});
test('a world opens beside the track builder and stands on', async () => { await W.endWorld(P.repo);
  fs.writeFileSync(process.env.CONSONANCE_PROC_LIST, '1|idle|0|\n7|t180-track-builder|1|C:/x.exe\n'); try { await useHub({ places: 'out', stand: 'yes' }); const w = mine(); await new Promise((r) => setTimeout(r, 2500)); assert.ok(pidAlive(w.pid) && pidAlive(w.browser), 'it did not stand on'); } finally { fs.writeFileSync(process.env.CONSONANCE_PROC_LIST, '1|idle|0|\n'); }
});
test('a keeper that is killed leaves no browser behind', async () => { await useHub({ places: 'out', stand: 'yes' }); const w = mine(); process.kill(w.pid); assert.ok(await until(() => !pidAlive(w.browser)), 'the browser is still there'); });
test('world-in-builder: the builder\'s page is photographed from each eye once its world stands', async () => {
  const { BUILDER } = require('./standinbuilder.js'), B = project(); B.commit(BUILDER, 'builder');
  const bench = require('../../bench.js'), said = [], out = path.join(B.base, 'pics'), exit = await bench.use(bench.readCards().find((c) => c.name === 'map-stills'), { checkout: B.repo, page: 'builder', road: 'yes', eyes: 'one: 10,0,5 to 0,0,1; two: -10,0,5 to 0,0,1' }, { seat: 'T', root: B.root, out, log: (l) => said.push(l) });
  assert.strictEqual(exit, 0, said.join('\n')); assert.ok(has(out, 'builder_one.jpg')); assert.ok(has(out, 'builder_two.jpg')); assert.match(said.join('\n'), /standing: dam/);
  assert.notStrictEqual(fs.readFileSync(path.join(out, 'builder_one.jpg'), 'base64'), fs.readFileSync(path.join(out, 'builder_two.jpg'), 'base64'));
});
