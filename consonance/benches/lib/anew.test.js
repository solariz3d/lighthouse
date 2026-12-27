'use strict';
// Which files have to be read again for a change, and when the world must be opened anew: on a few small files that import each other as a hub's places do.
const { test } = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { mkdtemp } = require('../../tools/scratch.js');
const { planOf, versioned } = require('./anew.js');

const root = mkdtemp('anew-'), A = 'app/home/world/areas/', put = (f, t) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), t); };
test.after(() => fs.rmSync(root, { recursive: true, force: true }));
const FILES = {
  [A + 'index.js']: "import { AREAS } from './plan.js'; const M = { dam: () => import('./dam/index.js'), farm: () => import('./farm/index.js') };", [A + 'plan.js']: "import { PAD } from '../../world/areas/farm/layout.js';",
  [A + 'dam/index.js']: "import { wall } from './wall.js'; import { mesh } from '../shared/mesh.js'; new Worker(new URL('./sums_worker.js', import.meta.url));", [A + 'dam/wall.js']: 'let seed = 5;', [A + 'dam/dice.js']: '', [A + 'dam/sums_worker.js']: "import { sums } from './sums.js';", [A + 'dam/sums.js']: '',
  [A + 'farm/index.js']: "import { mesh } from '../shared/mesh.js'; import { PAD } from './layout.js'; const p = 'leaf.png';", [A + 'farm/layout.js']: '', [A + 'farm/leaf.png']: 'x', [A + 'farm/odd.bin']: 'x', [A + 'shared/mesh.js']: '',
  [A + 'stops/index.js']: "const MODULES = { motel: () => import('./motel.js') };", [A + 'stops/motel.js']: '', 'app/home/world/desert.js': "import { STOPS } from './areas/stops/index.js';",
};
for (const [f, t] of Object.entries(FILES)) put(f, t);
const served = { files: Object.fromEntries(Object.keys(FILES).map((f) => [f, crypto.createHash('sha1').update(FILES[f]).digest('hex')])), twice: [] }, of = (...files) => planOf(root, served, files.map((f) => ({ file: f, why: 'has changed' }))), short = (l) => l.map((f) => f.slice(A.length)).sort();

test('a place\'s own file takes its place alone, and the rest of its folder is read again with it', () => { const p = of(A + 'dam/wall.js'); assert.strictEqual(p.why, undefined); assert.deepStrictEqual(short(p.places), ['dam/index.js']); assert.deepStrictEqual(short(p.files), ['dam/index.js', 'dam/wall.js']); assert.ok(short(p.refresh).includes('dam/dice.js')); });
test('a file two places read takes both', () => assert.deepStrictEqual(short(of(A + 'shared/mesh.js').places), ['dam/index.js', 'farm/index.js']));
test('what only a worker reads takes the place that has the worker', () => assert.deepStrictEqual(short(of(A + 'dam/sums.js').places), ['dam/index.js']));
test('a picture takes whoever names it, and one nobody names opens anew', () => { assert.deepStrictEqual(short(of(A + 'farm/leaf.png').places), ['farm/index.js']); assert.match(of(A + 'farm/odd.bin').why, /nobody names/); });
test('a stop takes the stops', () => { const p = of(A + 'stops/motel.js'); assert.strictEqual(p.why, undefined); assert.strictEqual(p.stops, true); });
test('a place\'s file that the plan reads too opens anew, and says who reads it', () => assert.match(of(A + 'farm/layout.js').why, /farm\/layout\.js is read by .*plan\.js too/));
for (const f of [A + 'plan.js', A + 'index.js', A + 'stops/index.js', 'app/home/world/desert.js']) test(`${path.basename(path.dirname(f))}/${path.basename(f)} opens anew`, () => assert.ok(of(f).why));
test('one change that cannot be put in opens anew, whatever else changed', () => assert.ok(of(A + 'dam/wall.js', 'app/home/world/desert.js').why));
test('a file given in two versions opens anew', () => assert.match(planOf(root, { ...served, twice: ['x.js'] }, []).why, /two versions/));

test('only imports of what was read again get a new address, each its own', () => {
  const t = versioned("import a from './wall.js'; import('../shared/mesh.js'); import b from './dice.js'; const s = './wall.js';", A + 'dam/index.js', new Map([[A + 'dam/wall.js', 2], [A + 'shared/mesh.js', 5]]));
  assert.strictEqual(t, "import a from './wall.js?v=2'; import('../shared/mesh.js?v=5'); import b from './dice.js'; const s = './wall.js';"); });

// ---- the page's part, with a loader and a desert of a few lines ----
const { IN_PAGE } = require('./anew.js');
function page(build) {
  global.window = {}; (0, eval)(IN_PAGE); const N = global.window.__anew, areas = {}, failed = {}, others = {}, dropped = [], thrown = []; N.kitDrops = (s) => dropped.push(s);
  const kit = { shadow: (o) => ({ of: o }) }, ctx = { others, cast: (l) => thrown.push(l) }, plan = { a: { name: 'a' }, b: { name: 'b' } }, made = [];
  const make = async (n) => { made.push(n); const r = await N.build({ build: build[n] }, ctx, plan[n], kit, n); return { rec: { name: n, place: plan[n], r } }; }, finish = async ({ rec }) => { N.stands(rec.place, rec.r, clearing); clear(rec); areas[rec.name] = rec; others[rec.name] = rec.r; };
  // one tile of three plants at x = 1, 2, 3; a footprint is the plants it covers
  const im = { count: 3, instanceMatrix: { array: new Float32Array(48) } }, a = im.instanceMatrix.array; for (let j = 0; j < 3; j++) { a[16 * j] = 1; a[16 * j + 12] = j + 1; }
  const clearing = () => (place, feet, m) => (j) => feet.includes(m[16 * j + 12]), clear = ({ place, r }) => { const under = clearing()(place, r.footprints, a); for (let j = 0; j < 3; j++) if (under(j)) { N.cut(im, j, place); a.fill(0, 16 * j, 16 * j + 16); } };
  N.loader({ areas, failed, plan, modules: { a: () => 0, b: () => 0 }, order: ['a', 'b'], ctx, pending: new Set(), make, finish });
  return { N, areas, failed, made, dropped, thrown, open: async (...l) => { for (const n of l) await finish(await make(n)); }, plants: () => [0, 1, 2].map((j) => a[16 * j + 12]) };
}
const thing = (more = {}) => { const r = { gone: 0, footprints: [], group: { removeFromParent: () => { r.away = true; } }, dispose: () => { r.gone++; }, ...more }; return r; };

test('a place put in anew takes the first away, frees it, and drops its shadows', async () => { const all = [], P = page({ a: async (ctx, place, kit) => { kit.shadow('s' + all.length); all.push(thing()); return all.at(-1); }, b: async () => thing() }); await P.open('a', 'b');
  const got = await P.N.put({ names: ['a'] }); assert.deepStrictEqual(got.put, ['a']); assert.ok(all[0].away); assert.strictEqual(all[0].gone, 1); assert.deepStrictEqual(P.dropped, [{ of: 's0' }]); assert.strictEqual(P.areas.a.r, all[1]); assert.deepStrictEqual(P.made, ['a', 'b', 'a']); });
test('plants stand again where the new one leaves the ground free, but not under another place', async () => { let feet = [1, 2]; const P = page({ a: async () => thing({ footprints: feet }), b: async () => thing({ footprints: [2] }) }); await P.open('a', 'b'); assert.deepStrictEqual(P.plants(), [0, 0, 3]);
  feet = [3]; await P.N.put({ names: ['a'] }); assert.deepStrictEqual(P.plants(), [1, 0, 0]); feet = []; await P.N.put({ names: ['a'] }); assert.deepStrictEqual(P.plants(), [1, 0, 3]); });
test('a place made out of others is made again after them; one that only looks later is not', async () => { const P = page({ a: async () => thing(), b: async (ctx) => { void ctx.others.a; return thing(); } }); await P.open('a', 'b'); await P.N.put({ names: ['a'] }); assert.deepStrictEqual(P.made, ['a', 'b', 'a', 'b']);
  const Q = page({ a: async () => thing(), b: async (ctx) => thing({ tick: () => ctx.others.a }) }); await Q.open('a', 'b'); Q.areas.b.r.tick(); await Q.N.put({ names: ['a'] }); assert.deepStrictEqual(Q.made, ['a', 'b', 'a']); });
test('the same shadow on the land is not thrown twice, and another one says the place moved it', async () => { let top = 5; const P = page({ a: async (ctx) => { ctx.cast([{ top }]); return thing(); }, b: async () => thing() }); await P.open('a'); assert.deepStrictEqual((await P.N.put({ names: ['a'] })).moved, []); assert.strictEqual(P.thrown.length, 1); top = 6; assert.deepStrictEqual((await P.N.put({ names: ['a'] })).moved, ['a']); });
test('one that fails is said for as long as it fails, and stands once it is mended', async () => { let bad = true; const was = console.error; console.error = () => {}; try { const P = page({ a: async () => { if (bad) throw new Error('no wall'); return thing(); }, b: async () => thing() });
  await P.N.put({ names: ['a'] }); assert.deepStrictEqual(P.N.failed(), { a: 'no wall' }); bad = false; await P.N.put({ names: ['a'] }); assert.deepStrictEqual(P.N.failed(), {}); assert.ok(P.areas.a); } finally { console.error = was; } });
