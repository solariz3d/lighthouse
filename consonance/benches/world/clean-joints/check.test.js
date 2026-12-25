'use strict';
// One short example for each variation the card lists, and one for each thing the bench must know: made of boxes and sheets written out here. bench.js check runs this file.
const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const scratch = require('../../../tools/scratch.js');
const { partsOf, meet, flush } = require('./parts.js');
const { run, readMeant, faultsOf } = require('./run.js');

const base = scratch.mkdtemp('clean-joints-'); after(() => fs.rmSync(base, { recursive: true, force: true }));
const QUADS = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]];
/** a box from corner to corner, turned by `lean` about the z axis through its own middle; open: without its two ends across x */
function box(name, a, b, { lean = 0, open = false } = {}) {
  const m = [0, 1, 2].map((k) => (a[k] + b[k]) / 2), c = Math.cos(lean), s = Math.sin(lean), at = (x, y, z) => [m[0] + (x - m[0]) * c - (y - m[1]) * s, m[1] + (x - m[0]) * s + (y - m[1]) * c, z];
  const P = [at(a[0], a[1], b[2]), at(b[0], a[1], b[2]), at(b[0], b[1], b[2]), at(a[0], b[1], b[2]), at(a[0], a[1], a[2]), at(b[0], a[1], a[2]), at(b[0], b[1], a[2]), at(a[0], b[1], a[2])];
  return { name, group: name, pos: P.flat(), ix: QUADS.filter((_, i) => !open || (i !== 2 && i !== 3)).flatMap(([p, q, r, t]) => [p, q, r, p, r, t]) };
}
const sheet = (name, x0, x1, z0, z1, y) => ({ name, group: name, pos: [x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1], ix: [0, 2, 1, 0, 3, 2] });
const pair = (a, b) => { const [A, B] = partsOf([a, b]); return meet(A, B); };
let n = 0; const look = async (inputs) => { const out = path.join(base, 'out' + ++n), said = []; const code = await run({ inputs, out, log: (t) => said.push(t) }), f = path.join(out, 'joints.json'); return { code, out, said: said.join('\n'), list: fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).rows : null }; };
/** the pieces as a model file, each an object by its name */
function glb(file, pieces) {
  const chunks = [], views = [], acc = [], add = (b, a) => { views.push({ buffer: 0, byteOffset: chunks.reduce((s, c) => s + c.length, 0), byteLength: b.length }); chunks.push(b); acc.push({ bufferView: views.length - 1, ...a }); return acc.length - 1; };
  const meshes = pieces.map((p) => ({ primitives: [{ attributes: { POSITION: add(Buffer.from(Float32Array.from(p.pos).buffer), { componentType: 5126, type: 'VEC3', count: p.pos.length / 3 }) }, indices: add(Buffer.from(Uint32Array.from(p.ix).buffer), { componentType: 5125, type: 'SCALAR', count: p.ix.length }) }] })), bin = Buffer.concat(chunks);
  let j = JSON.stringify({ asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: pieces.map((_, i) => i) }], nodes: pieces.map((p, i) => ({ name: p.name, mesh: i })), meshes, accessors: acc, bufferViews: views, buffers: [{ byteLength: bin.length }] }); while (j.length % 4) j += ' ';
  const head = Buffer.alloc(20), mid = Buffer.alloc(8); head.write('glTF', 0, 'latin1'); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + j.length + bin.length, 8); head.writeUInt32LE(j.length, 12); head.writeUInt32LE(0x4E4F534A, 16); mid.writeUInt32LE(bin.length, 0); mid.writeUInt32LE(0x004E4942, 4);
  const f = path.join(base, file); fs.writeFileSync(f, Buffer.concat([head, Buffer.from(j), mid, bin])); return f;
}

test('two boxes that only touch are clean', () => { const m = pair(box('a', [0, 0, 0], [1, 1, 1]), box('b', [1, 0, 0], [2, 1, 1])); assert.equal(m && m.hits, null); });
test('a leg whose head stands in a deck and out past its side is found, with how deep and how far out', () => {
  const m = pair(box('deck', [-20, 5, -3], [20, 11, 3]), box('leg', [-1, -30, 1], [1, 7.4, 3.65])).hits; assert.equal(m.kind, 'overlap'); assert.ok(Math.abs(m.out - 0.65) < 0.01, 'out ' + m.out); assert.ok(m.depth > 1.9 && m.depth <= 2.4, 'deep ' + m.depth); });
test('two bars crossing at a knot are told as that, equally thick or not', async () => { for (const z of [0.2, 0.15]) { const r = await look({ thing: glb('knot.glb', [box('a', [-3, -0.2, -0.2], [3, 0.2, 0.2], { lean: 0.7 }), box('b', [-3, -0.2, -z], [3, 0.2, z], { lean: -0.7 })]), pictures: '0' }); assert.equal(r.list.length, 1); assert.equal(r.list[0].kind, 'bars crossing'); assert.equal(r.list[0].shows, z === 0.2, 'the thinner goes clean through the thicker, equal ones cut each other'); } });
test('a thin beam clean through a thick one is told apart from two that cut each other', () => assert.equal(pair(box('thin', [-3, 0.4, 0.4], [3, 0.6, 0.6]), box('thick', [0, 0, 0], [1, 1, 1])).hits.kind, 'passes'));
test('a post that ends inside a beam ends there, open tube or closed', () => { for (const open of [false, true]) assert.equal(pair(box('post', [-3, 0.4, 0.4], [0.5, 0.6, 0.6], { open }), box('beam', [0, 0, 0], [1, 1, 1])).hits.kind, 'ends'); });
test('the same box twice is found though no edge is inside', () => assert.equal(pair(box('a', [0, 0, 0], [1, 1, 1]), box('b', [0, 0, 0], [1, 1, 1])).hits.kind, 'same'));
test('faces in one plane that look the same way are found; faces that lie against each other are not', () => {
  const [A, B, C] = partsOf([box('a', [0, 0, 0], [2, 1, 1]), box('b', [1.5, 0, 0.2], [3, 1, 0.8]), box('c', [0, 1, 0], [2, 2, 1])]); assert.ok(flush(A, B).area > 0.5); assert.equal(flush(A, C), null); });
test('a model by the names of its parts: sheets in one place, a hanging part and a ragged foot; an empty name list hides nothing', async () => {
  const f = glb('sheets.glb', [sheet('sand', 0, 10, 0, 10, 0), sheet('road', 2, 8, 2, 8, 0.01), box('slab', [0, -1, 0], [10, 0, 10]), box('door leaf', [30, 5, 0], [31, 7, 0.1])]), r = await look({ thing: f, pictures: '0' });
  assert.ok(r.list.some((q) => q.kind === 'two sheets in one place' && q.shows)); assert.ok(r.list.some((q) => q.how === 'hangs' && q.places[0].a.name === 'door leaf' && /nothing within/.test(q.places[0].more)));
  const ground = path.join(base, 'cliff.mjs'); fs.writeFileSync(ground, 'export const at = (x) => (x < 1 ? 8 : 1);\n'); const g = await look({ thing: glb('foot.glb', [box('block', [0, 0, 0], [3, 10, 3])]), ground, pictures: '0' }); assert.equal(g.list[0].how, 'teeth'); });
test('a hanging part says how far short it is; a thin plate without its edge is no open end', async () => { const r = await look({ thing: glb('short.glb', [box('arm', [0, 0, 0], [4, 1, 1]), box('insulator', [1, -2, 0.2], [1.4, -0.2, 0.6]), box('mesh', [0, 1, 0], [4, 3, 0.01], { open: true })]), pictures: '0' }); assert.deepEqual(r.list.map((q) => q.how), ['hangs']); assert.ok(Math.abs(r.list[0].places[0].depth - 0.2) < 0.01); });
test('a band right round a pipe and a sheet that only cuts through the ground are no fault', async () => {
  assert.equal(pair(box('pipe', [0, 0, 0], [10, 2, 2]), box('band', [4, -0.1, -0.1], [4.2, 2.1, 2.1])).hits.kind, 'passes'); const slope = path.join(base, 'slope.mjs'); fs.writeFileSync(slope, 'export const at = (x) => x * 0.2 - 1;\n');
  const r = await look({ thing: glb('cut.glb', [sheet('sand', 0, 10, 0, 10, 0)]), ground: slope, pictures: '0' }); assert.ok(!r.list.some((q) => q.how === 'sheets')); const l = await look({ thing: glb('lie.glb', [sheet('sand', 0, 10, 0, 10, 0.01)]), ground: '0', pictures: '0' }); assert.ok(l.list.some((q) => q.how === 'sheets')); });
test('a model looked at by itself is not blamed for what is under its floor, and is for the same thing over it', () => { const told = (up) => faultsOf(partsOf([box('foot', [0, up - 1, 0], [1, up + 0.1, 1]), box('post', [0.4, up - 1.3, 0.4], [0.6, up + 3, 0.6])].map((p) => ({ ...p, set: 'fence' }))), { ground: null, tol: 0.03, gap: 0.05, teeth: 1, meant: [], soil: { test: () => false }, apart: true, until: Date.now() + 9999 }).faults.length; assert.equal(told(0), 0); assert.equal(told(2), 1); });
test('a name list takes whole names only: "leaf" leaves a door leaf standing', async () => { const f = glb('leaf.glb', [box('door leaf', [0, 0, 0], [1, 2, 0.1]), box('leaf', [0.5, 1, 0], [3, 1.1, 0.1])]); const r = await look({ thing: f, leave: 'leaf', pictures: '0' }); assert.match(r.said, /1 parts looked at/); });
test('what is not a model, a name that is no place, and nothing to look at are refused with the reason', async () => {
  const f = path.join(base, 'no.glb'); fs.writeFileSync(f, 'this is not a model at all'); await assert.rejects(look({ thing: f }), /not a \.glb/); await assert.rejects(look({}), /give a thing/); await assert.rejects(look({ thing: 'areas/x' }), /needs --checkout/); await assert.rejects(look({ thing: glb('all.glb', [box('a', [0, 0, 0], [1, 1, 1])]), leave: '*' }), /nothing in/); assert.throws(() => readMeant('leg into shoe'), /meant is/); });

test('model: what the maker means is let through by name up to its depth, and the rest fails the run', async () => {
  const parts = [box('shoe 1', [0, 0, 0], [1, 1, 1]), box('leg 1', [0.3, 0.5, 0.3], [0.7, 6, 0.7])], f = glb('leg.glb', parts), bad = await look({ thing: f, must: 'clean' }); assert.equal(bad.code, 1); assert.ok(fs.readdirSync(bad.out).some((q) => q.endsWith('.png')), 'no picture');
  const good = await look({ thing: f, must: 'clean', meant: 'leg* in shoe* 0.6' }); assert.equal(good.code, 0); assert.match(good.said, /CLEAN/); assert.match(good.said, /leg\* in shoe\* 0\.6: 1 times/); assert.equal((await look({ thing: f, must: 'clean', meant: 'leg* in shoe* 0.1' })).code, 1); });

/** a checkout with one place: a post through a slab, drawn by the shared mesher from the place's own file */
function checkout() {
  const root = path.join(base, 'checkout'), put = (f, s) => { const p = path.join(root, 'app', f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); }; put('../package.json', '{"type":"commonjs"}'); for (const d of ['home', 'vendor']) put(d + '/package.json', '{"type":"module"}');
  put('vendor/three/build/three.webgpu.js', 'export class BufferGeometry { constructor() { this.attributes = {}; this.userData = {}; } setAttribute(n, v) { this.attributes[n] = v; return this; } }\n');
  put('home/world/areas/aqueduct/mesh.js', 'import { BufferGeometry } from "../../../../vendor/three/build/three.webgpu.js";\nexport class Mesher { constructor() { this.sets = new Map(); } set(n) { if (!this.sets.has(n)) this.sets.set(n, { p: [], ix: [] }); return this.sets.get(n); }\n quad(n, a, b, c, d) { const s = this.set(n), o = s.p.length / 3; s.p.push(...a, ...b, ...c, ...d); s.ix.push(o, o + 1, o + 2, o, o + 2, o + 3); return this; }\n sheet() {} box() {} sweep() {}\n part(name) { return { prims: [...this.sets].map(([surface, s]) => { const geometry = new BufferGeometry(); geometry.setAttribute("position", { count: s.p.length / 3, getX: (i) => s.p[3 * i], getY: (i) => s.p[3 * i + 1], getZ: (i) => s.p[3 * i + 2] }); geometry.index = { array: s.ix }; return { surface, geometry }; }) }; } }\n');
  put('home/world/areas/index.js', "export const AREAS = { yard: () => import('./shed/index.js'), };\n"); const q = JSON.stringify([box('slab', [0, 1, 0], [4, 2, 4]), box('post', [1, 0, 1], [1.5, 5, 1.5])].map((b) => Array.from({ length: b.ix.length / 6 }, (_, i) => [b.ix[6 * i], b.ix[6 * i + 1], b.ix[6 * i + 2], b.ix[6 * i + 5]].map((k) => b.pos.slice(3 * k, 3 * k + 3)))));
  put('home/world/areas/shed/index.js', 'import { Mesher } from "../aqueduct/mesh.js";\nexport async function build() { const m = new Mesher(), Q = ' + q + ';\n  for (const f of Q[0]) m.quad("slab", ...f);\n  for (const f of Q[1]) m.quad("post", ...f);\n  return m.part("yard"); }\n');
  put('test/world-solids.test.js', "'use strict';\nconst PLAN = { AREAS: { yard: {} }, BESIDE: {} };\nasync function openSolids() { return { land: { floorAt: () => 0 }, area: async (name) => { const place = PLAN.AREAS[name] || PLAN.BESIDE[name]; const r = await (await import(`../home/world/areas/${name}/index.js`)).build({}, place); return r.prims.map((p) => ({ g: p.geometry, m: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }, what: 'yard: yard-' + p.surface })); } }; }\nmodule.exports = { openSolids };\n");
  return root;
}
test('place: a place in a folder of another name is built and its fault named with the file and line that drew it; its folder does as well', async () => {
  const root = checkout(), r = await look({ thing: 'areas/yard', checkout: root, pictures: '0' }), f = r.list[0]; assert.equal(f.how, 'passes'); assert.deepEqual([f.places[0].a.name, f.places[0].b.name].sort(), ['yard-post', 'yard-slab']); assert.match(f.places[0].a.by, /^areas\/shed\/index\.js:[34] build$/);
  assert.equal((await look({ thing: 'areas/shed', checkout: root, pictures: '0' })).list.length, r.list.length); await assert.rejects(look({ thing: 'areas/barn', checkout: root }), /there is no place barn; there are: yard/); });
test('whole-map: two runs become one line for the same maker with both counted, and a place that failed is named', async () => {
  const all = path.join(base, 'all'); for (const d of ['one', 'two']) { await run({ inputs: { thing: glb(d + '.glb', [box('shoe', [0, 0, 0], [1, 1, 1]), box('leg', [0.3, 0.5, 0.3], [1.4, 6, 0.7])]), pictures: '0' }, out: path.join(all, d), log() {} }); } fs.mkdirSync(path.join(all, 'well')); fs.writeFileSync(path.join(all, 'well', 'failed.txt'), 'it would not load');
  const r = await look({ gather: all }), list = JSON.parse(fs.readFileSync(path.join(r.out, 'list.json'), 'utf8')); assert.equal(list.rows.length, 1); assert.equal(list.rows[0].stands, 2); assert.equal(list.rows[0].places.length, 2); assert.match(r.said, /well: it would not load/); });
