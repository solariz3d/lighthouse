'use strict';
// One short example for each variation the card lists, on a made-up checkout: a square of 800 m, a floor at 10 m inside a wall 300 m from the hub, a gap
// in the wall to the west, a hill in the north-east, and one road. No browser. bench.js check runs this file.
const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const scratch = require('../../../tools/scratch.js');
const bench = require('../../bench.js');
const { fitTies, tightest } = require('./run.js');
const { shoot, light, grid } = require('./picture.js');
const { nearLine, lineOf } = require('./open.js');

const base = scratch.mkdtemp('land-from-above-'), repo = path.join(base, 'repo'), OUT = 'app/home/world/outside/', N = 81, HALF = 400;
process.env.CONSONANCE_DATA = path.join(base, 'data'); fs.mkdirSync(process.env.CONSONANCE_DATA); delete process.env.CONSONANCE_HEAVY_RUN_TOKEN;   // its own data folder, so its own hold
after(() => fs.rmSync(base, { recursive: true, force: true }));
const put = (name, v) => { const f = path.join(base, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' || Buffer.isBuffer(v) ? v : JSON.stringify(v)); return f; };
const wallAt = (x, z, gap) => { const r = Math.max(Math.abs(x), Math.abs(z)); return r >= 300 && r <= 340 && !(gap && x > 0 && Math.abs(z) <= 30); };
/** 10 m of floor, 100 m of wall, and a ramp on the east side: one metre up for every ten the farther east (smaller x), from x -100 on */
const land = (dir, gap, base0 = 10) => {
  const h = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * 10 - HALF, z = j * 10 - HALF; h[j * N + i] = wallAt(x, z, gap) ? 100 : base0 + Math.max(0, (-100 - x) / 10); }
  const z = zlib.gzipSync(Buffer.from(h.buffer)), cut = z.length >> 1; put(dir + '/land_1.bin', z.subarray(0, cut)); put(dir + '/land_2.bin', z.subarray(cut));
};
land('repo/' + OUT, true); land('closed', false); land('older', true, 14);
put('repo/' + OUT + 'land.js', `export const HALF = ${HALF};
export function parseLand(buf) {
  if (buf.byteLength !== ${N * N * 4}) throw new Error('not this kind of land');
  const h = new Float32Array(buf), at = (x, z) => { const u = Math.min(79.999, Math.max(0, (x + 400) / 10)), v = Math.min(79.999, Math.max(0, (z + 400) / 10)), i = Math.floor(u), j = Math.floor(v), k = j * ${N} + i, a = u - i, b = v - j;
    return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + ${N}] * (1 - a) + h[k + ${N + 1}] * a) * b; };
  return { at };
}
`);
put('repo/' + OUT + 'network.js', `const turn = Array.from({ length: 41 }, (_, i) => [50 * Math.cos(i / 40 * Math.PI), 50 * Math.sin(i / 40 * Math.PI)]);
export const ROADS = [{ name: 'the new road', w: 8, p: [[0, -200], [0, 200]], y: [10, 30] }, { name: 'half a ring, tight', w: 6, p: turn }, { name: 'not baked yet', w: 8, wall: true, p: [[200, -100], [200, 100]], y: [30, 30], rock: { deep: 1 } }];
export const curve = (p, step) => p.flatMap((q, i) => (i ? [0.5, 1].map((t) => q.map((v, k) => p[i - 1][k] + (v - p[i - 1][k]) * t)) : [q]));
`);
// the rock kit of a checkout, as far as the bench asks for it: the noise and the numbers stand in hub-land.cjs, each on a line of its own
put('repo/app/home/world/areas/plan.js', 'export const toLocal = () => [0, 0], outside = () => 0;\n');
put('repo/tools/hub-land.cjs', "const P = new Uint8Array(512);\nfunction noise() { return P[0]; }\nconst ss = (a, b, v) => v;\nconst mix = (a, b, t) => a + (b - a) * t;\nconst crack = () => 0;\nconst UP = 1;\nconst flutes = () => UP * crack();\nconst bend = (q) => q;\nconst CLIMB = 3, VERGE = 1, SINK = 0.5, FOOT = 0, ROUND = 0;\nthrow new Error('it bakes as soon as it is loaded');\n");
put('repo/tools/land/highrock.cjs', "module.exports = (kit, rock) => ({ wallRoad: (R) => (x, z) => (Math.abs(x - R.p[0][0]) < 10 && Math.abs(z) < 100 ? R.y[0] - kit.SINK - rock.deep : null), onWall: (lim, x, z, h) => lim(x, z) ?? h });\n");

let n = 0;
async function use(set) {
  const said = [], out = path.join(base, 'out-' + ++n), card = bench.readCards().find((c) => c.name === 'land-from-above');
  const exit = await bench.use(card, { checkout: repo, ...set }, { seat: 'T', root: path.join(base, 'root'), out, log: (l) => said.push(l) });
  return { exit, said: said.join('\n'), read: (f) => fs.readFileSync(path.join(out, f), 'utf8'), px: (f) => decode(path.join(out, f)) };
}
/** a png this bench wrote -> { W, H, at(x, y) } */
function decode(file) {
  const b = fs.readFileSync(file), W = b.readUInt32BE(16), H = b.readUInt32BE(20); let o = 8; const parts = [];
  while (o < b.length) { const len = b.readUInt32BE(o); if (b.toString('latin1', o + 4, o + 8) === 'IDAT') parts.push(b.subarray(o + 8, o + 8 + len)); o += 12 + len; }
  const raw = zlib.inflateSync(Buffer.concat(parts)); return { W, H, at: (x, y) => [...raw.subarray(y * (W * 3 + 1) + 1 + 3 * x, y * (W * 3 + 1) + 4 + 3 * x)] };
}
const like = (a, b, by = 12) => a.every((v, i) => Math.abs(v - b[i]) <= by);

test('heights-grid: north at the top, west on the left, and the ramp in the east', async () => {
  const r = await use({ job: 'heights', box: '-200,200,-100,100', step: '100' }); assert.strictEqual(r.exit, 0);
  assert.deepStrictEqual(r.read('heights.csv').trim().split('\n'), ['z,200,100,0,-100,-200', ...[100, 0, -100].map((z) => z + ',10.00,10.00,10.00,10.00,20.00')]);
  assert.match(r.said, /highest 20\.0 m at -200,100/);
});
test('road-profile: a built road, its own height, the grade, the fill and the ground to both sides', async () => {
  const r = await use({ job: 'profile', line: 'The New Road', every: '100', side: '150' }), rows = r.read('profile.csv').trim().split('\n').slice(1).map((l) => l.split(',').slice(1).map(Number));
  assert.deepStrictEqual(rows.map((q) => q[0]), [0, 100, 200, 300, 400]); assert.deepStrictEqual(rows[2], [200, 0, 0, 10, 20, -10, 5, 10, 15]);   // northward: the ramp in the east is on the right
  assert.match(r.said, /400 m long/); assert.match(r.said, /steepest 5\.0 %/); assert.match(r.said, /deepest cut 0\.0 m/); assert.match(r.said, /highest fill 20\.0 m at 400 m/); assert.match(r.said, /it is straight/);
  const bend = await use({ job: 'profile', line: 'half a ring, tight' }); assert.match(bend.said, /tightest bend 50\.0 m radius/);
});
test('drawn-line-profile: points of one\'s own, and how much of the way is over high ground', async () => {
  const r = await use({ job: 'profile', line: '0,0; -200,0', every: '50', above: '15' });
  assert.match(r.said, /200 m long, ground 10\.0 to 20\.0 m; it has no heights/); assert.match(r.said, /steepest 10\.0 %/); assert.match(r.said, /ground above 15 m: (45|50) m of it/);
  const two = await use({ job: 'profile', lines: put('two.json', { a: [[0, 0, 5], [0, 100, 5]], b: { p: [[0, 0], [100, 0]], y: [12, 12], w: 9 } }) }); assert.match(two.said, /a: 100 m[^]*deepest cut 5\.0 m[^]*b: 100 m[^]*highest fill 2\.0 m/);
});
test('older-land: the same road over the land of another bake', async () => { assert.match((await use({ job: 'profile', line: 'the new road', land: path.join(base, 'older') })).said, /deepest cut 4\.0 m at 0 m/); });
test('flood-from-hub: through the gap and out, and closed when the gap is', async () => {
  const open = await use({ job: 'flood', cell: '10' }); assert.match(open.said, /edge cells \d+ of 284: a car COULD leave/); assert.match(open.said, /shortest way out[^]*0,0,10/);
  const shut = await use({ job: 'flood', cell: '10', land: path.join(base, 'closed') }); assert.match(shut.said, /edge cells 0 of 284: a car could not leave/); const p = shut.px('flood.png'); assert.strictEqual(p.W, 1100); assert.ok(p.at(500, 300)[2] > p.at(500, 300)[0], 'a floor a car reaches is blue');
  const wall = await use({ job: 'flood', cell: '10', lines: put('wall.json', { plug: [[320, -60], [320, 60]] }), walls: 'plug' }); assert.match(wall.said, /edge cells 0 /);
});
test('flood goes down any drop and up none: off the top of the wall a car is outside', async () => {
  const off = await use({ job: 'flood', cell: '10', land: path.join(base, 'closed'), from: '320,0' }); assert.match(off.said, /edge cells 284 of 284: a car COULD leave/);
});
test('flood-least-rock: the gap in the wall and nothing else, and rock raised there shuts it', async () => {
  const r = await use({ job: 'flood', cell: '10', least: '20' }); assert.match(r.said, /least rock that shuts it, 20 m or more from every road: 7 places of 10 m in 1 stretches/);
  const [lot] = JSON.parse(r.read('least.json')); assert.ok(lot.cells.every(([x, z, ground, up]) => x >= 290 && x <= 350 && Math.abs(z) <= 30 && ground === 10 && up > 10 && up < 12), JSON.stringify(lot.cells));
  const ground = put('rock.mjs', 'const up = new Map(' + JSON.stringify(lot.cells.map(([x, z, , u]) => [x + ',' + z, u])) + '); export const shape = (x, z, h) => h + (up.get(x + "," + z) || 0);');
  assert.match((await use({ job: 'flood', cell: '10', ground, least: '20' })).said, /edge cells 0 of 284/);
});
test('seen-from-the-road: over open floor it is seen, behind the ramp\'s top it is not, and the ground that hides it is told', async () => {
  const lines = put('sees.json', { pond: [[0, 100, 10], [0, 140, 10]], outside: [[0, 380, 10], [20, 380, 10]] }), set = { job: 'sight', line: '-20,0; 20,0', every: '20', lines };
  assert.match((await use({ ...set, sees: 'pond' })).said, /pond is seen from 3 of 3 places/);
  const r = await use({ ...set, sees: 'outside' }); assert.match(r.said, /outside is seen from 0 of 3 places/); const d = Number(r.read('sight.csv').trim().split('\n')[2].split(',')[7]); assert.ok(d > 285 && d < 305, 'the wall begins 290 to 300 m off, told ' + d);
  assert.match((await use({ ...set, sees: 'outside', up: '2000' })).said, /outside is seen from 3 of 3 places/);
});
test('drawing-over-road: from above, the built road dark, the lines in colour, the second drawing over the first', async () => {
  const r = await use({ job: 'picture', box: '-100,100,-100,100', size: '400x400', marks: '100', lines: put('l.json', { spur: { p: [[60, -90], [60, 90]], w: 12 } }), over: put('o.json', { drawn: [[90, 50], [-90, 50]] }) });
  assert.match(r.said, /400 x 400, from above/); assert.match(r.said, /red: spur, 180 m/); assert.match(r.said, /over it, cyan: drawn/); const p = r.px('picture.png');
  assert.ok(like(p.at(200, 260), [45, 45, 50]), 'the road, dark: ' + p.at(200, 260)); assert.ok(like(p.at(80, 300), [250, 40, 40]), 'the line west of it, on the left: ' + p.at(80, 300)); assert.ok(like(p.at(80, 100), [0, 235, 255]), 'the drawing over it, in the north: ' + p.at(80, 100));
  assert.ok(!like(p.at(320, 300), [250, 40, 40], 60));
});
test('places-by-name: a dot, its name and its circle, in its colour; what is no place is refused', async () => {
  const r = await use({ job: 'picture', box: '-100,100,-100,100', size: '400x400', points: put('p.json', { 'Last Gas': { x: 40, z: 0, r: 30, c: 'green' }, bare: { x: -60, z: -60 } }) }), p = r.px('picture.png'); assert.match(r.said, /Last Gas: green, x 40, z 0, a circle of 30/); assert.match(r.said, /bare: white, x -60, z -60/);
  assert.ok(like(p.at(120, 200), [0, 150, 60]), 'the dot: ' + p.at(120, 200)); assert.ok(like(p.at(60, 200), [0, 150, 60], 60), 'the circle, 30 m west of it: ' + p.at(60, 200)); assert.ok(like(p.at(129, 199), [255, 255, 255]), 'the foot of its first letter: ' + p.at(129, 199));
  const no = (v, why) => assert.rejects(use({ job: 'picture', points: put('no.json', v) }), (e) => { assert.match(e.message, why); assert.ok(e.refused, e.stack); return true; });
  await no({}, /holds no points/); await no({ a: { x: 1 } }, /no x and z/); await no({ a: { x: 1, z: 9999 } }, /on the land/); await no({ a: { x: 1, z: 1, c: 'mauve' } }, /none of/); await no({ a: { x: 1, z: 1, r: -2 } }, /a circle of -2/);
});
test('line-on-the-drawing: the lines lie on the drawing itself, each beside its stroke; what is no drawing is refused', async () => {
  // 100 by 100 pixels of 2 m, white, a red stroke down the picture at 30 pixels across: x = 100 - 2 * 30 = 40
  const { save } = require('./picture.js'), px = new Uint8Array(30000).fill(255); for (let j = 0; j < 100; j++) for (let i = 28; i <= 32; i++) px.set([250, 0, 0], 3 * (j * 100 + i)); save(path.join(base, 'his.png'), { W: 100, H: 100, px });
  const ties = [[0, 0, 100, 100], [50, 50, 0, 0], [90, 20, -80, 60]], drawn = put('his.json', { picture: 'his.png', ties }), lines = put('mine.json', { spur: [[70, -80], [70, 80]] });
  const r = await use({ job: 'picture', drawn, lines, size: '400x400', marks: '0' }), p = r.px('picture.png'), across = (x) => Math.round((100 - x) / 198 * p.W); assert.match(r.said, /cyan: spur, 160 m/); assert.match(r.said, /2\.00 m a pixel of its own/);
  assert.ok(like(p.at(across(40), 200), [250, 0, 0]), 'the stroke: ' + p.at(across(40), 200)); assert.ok(like(p.at(across(70), 200), [0, 235, 255]), 'the line west of it: ' + p.at(across(70), 200)); assert.ok(like(p.at(across(-60), 40), [255, 255, 255]), 'bare paper: ' + p.at(across(-60), 40)); assert.ok(like(p.at(across(0), 200), [45, 45, 50]), 'the built road: ' + p.at(across(0), 200));
  const no = (set, why) => assert.rejects(use({ job: 'picture', ...set }), (e) => { assert.match(e.message, why); assert.ok(e.refused, e.stack); return true; });
  await no({ drawn: put('bare.json', { ties }) }, /names no picture/); await no({ drawn: put('gone.json', { ties, picture: 'gone.png' }) }, /is not there/); await no({ drawn: put('jpg.json', { ties, picture: put('a.jpg', 'x'.repeat(50)) }) }, /is not a png/); await no({ drawn, eye: '0,120,-280 to 0,10,0' }, /seen from above/);
});
test('slant-view: from an eye in the air, sky over land, and the road that is asked for in colour', async () => {
  const r = await use({ job: 'picture', eye: '0,120,-280 to 0,10,0', lens: '24', line: 'the new road', size: '400x240' }), p = r.px('picture.png'); assert.match(r.said, /red: the new road/);
  assert.ok(like(p.at(200, 4), [141, 171, 200], 4), 'sky: ' + p.at(200, 4)); let red = 0; for (let y = 60; y < 240; y++) if (like(p.at(200, y), [250, 40, 40])) red++; assert.ok(red > 40, 'red ' + red);
});
test('cut-before-bake: a change of ground of one\'s own is in the heights, the profile and the picture', async () => {
  const ground = put('cut.mjs', "let road;\nexport function shape(x, z, h, ctx) { road ??= ctx.near('the new road', 40); const q = road(x, z); return q ? ctx.mix(q.y, h, ctx.ss(10, 40, q.d)) : h; }\n");
  assert.match((await use({ job: 'profile', line: 'the new road', ground })).said, /deepest cut 0\.0 m[^]*highest fill 0\.0 m/);
  assert.match((await use({ job: 'heights', box: '-50,50,0,200', step: '50', ground })).said, /highest 30\.0 m at 0,200/);
  await assert.rejects(use({ job: 'heights', box: '0,10,0,10', step: '5', ground: put('bad.mjs', 'export const shape = () => undefined;\n') }), /gave no height at/);
  await assert.rejects(use({ job: 'heights', box: '0,10,0,10', ground: put('none.mjs', 'export const x = 1;\n') }), /must export shape/);
});
test('planned-road-rock: the bed of a road that is not baked is in the ground, made by the checkout\'s own kit, and nowhere else', async () => {
  const set = { job: 'heights', box: '150,250,0,50', step: '50', rock: 'Not baked yet' }, rows = (await use(set)).read('heights.csv').trim().split('\n'); assert.deepStrictEqual(rows.slice(1), ['50,10.00,28.50,10.00', '0,10.00,28.50,10.00']);
  await assert.rejects(use({ ...set, rock: 'the new road' }), /does not say what it does to the rock/); await assert.rejects(use({ ...set, rock: 'no such road' }), /has no road called "no such road"/);
});
test('settle-on-the-wall: a line that hangs before a wall goes to where the wall stands at its height, and its ends stay', async () => {
  const lines = put('hang.json', { shelf: [[-280, -200, 90], [-280, 200, 90]] }), r = await use({ job: 'settle', lines, side: '30', every: '40' }), p = JSON.parse(r.read('settled.json')).shelf;
  assert.deepStrictEqual([p[0], p.at(-1)], [[-280, -200, 90], [-280, 200, 90]]); const mid = p[p.length >> 1]; assert.ok(mid[0] <= -293 && mid[0] >= -304, 'the middle is at ' + mid);
  await assert.rejects(use({ job: 'settle', line: '0,0; 0,100' }), /needs a line with heights/);
});
test('screenshot-lines: a drawing in pixels comes out in metres, ready for the other jobs', async () => {
  const tie = (x, z) => [500 - x / 2, 400 - z / 2, x, z], drawn = put('d.json', { ties: [tie(0, 0), tie(300, 200), tie(-250, 100)], lines: { spur: [[500, 400], [450, 350], [450, 300]] } });
  const r = await use({ job: 'fit', drawn }); assert.match(r.said, /2\.000 m a pixel/); assert.deepStrictEqual(JSON.parse(r.read('lines.json')), { spur: [[0, 0], [100, 100], [100, 200]] });
  assert.throws(() => fitTies([[0, 0, 0, 0], [100, 0, 200, 0]]), /north up and west left/); assert.throws(() => fitTies([tie(0, 0)]), /at least two/); assert.throws(() => fitTies([tie(0, 0), tie(300, 200), [350, 400, -300, 0]]), /do not agree/);
});
test('lay-by-corners: a road by its corners, on a bank over the ground, joined to a built one at its height; one too steep is refused', async () => {
  put('repo/' + OUT + 'roadline.js', `export function layRoad({ corners, heights }) { const p = [], s = []; let run = 0; corners.forEach((c, i) => { if (!i) { p.push([c[0], c[1]]); s.push(0); return; } const a = corners[i - 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.ceil(l / 4); for (let k = 1; k <= n; k++) { p.push([a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n]); s.push(run + l * k / n); } run += l; });
    const H = heights.map(([d, y]) => [d === 'end' ? run : d, y]); return { p, s, y: s.map((d) => { let k = 1; while (k < H.length - 1 && H[k][0] < d) k++; const [a, u] = H[k - 1], [b, v] = H[k]; return u + (v - u) * (d - a) / (b - a); }) }; }
`);
  const plans = put('plans.json', { side: { corners: [['the new road', 5, 0], [120, 0, 30], [120, 200]] }, 'off the side': { corners: [['side', 118, 100], [250, 100]], bank: 2 } }), r = await use({ job: 'lay', plans, every: '40', bank: '1' });
  assert.match(r.said, /side: 320 m, from 0,0 at 20\.0 m to 120,200 at 10\.0 m/); const J = JSON.parse(r.read('lines.json')); assert.deepStrictEqual(J['off the side'].p[0], [120, 100]); assert.ok(Math.abs(J.side.y[50] - 11) < 0.05, 'a metre over the floor: ' + J.side.y[50]); assert.ok(Math.abs(J['off the side'].y[16] - 12) < 0.05); assert.ok(JSON.parse(r.read('laid.json')).side.heights.length > 5);
  const no = (q, why) => assert.rejects(use({ job: 'lay', plans: put('bad.json', q) }), (e) => { assert.match(e.message, why); assert.ok(e.refused, e.stack); return true; });
  await no({ a: { corners: [[0, 0], [50, 0]], from: 10, to: 40 } }, /30\.0 m to climb over 50 m/); await no({ a: { corners: [[0, 0]] } }, /two or more/); await no({ a: { corners: [['no such road', 0, 0], [50, 0]] } }, /no line or road called/);
});
test('bad input is refused in a plain sentence', async () => {
  const no = (set, why) => assert.rejects(use(set), (e) => { assert.match(e.message, why); assert.ok(e.refused, e.stack); return true; });
  await no({ job: 'profile', line: 'the old road' }, /no line or road called "the old road"; there are: [^]*the new road/); await no({ job: 'profile' }, /profile needs a line/); await no({ job: 'profile', line: '5,5' }, /at least two/);
  await no({ job: 'picture', lines: put('one.json', { a: [[1, 2]] }) }, /has 1 points/); await no({ job: 'picture', lines: put('mixed.json', { a: [[1, 2], [3, 4, 5]] }) }, /at some points/); await no({ job: 'picture', lines: path.join(base, 'nowhere.json') }, /there is no file/);
  await no({ job: 'heights', box: '100,-100,0,50' }, /wrong way round/); await no({ job: 'heights', box: '0,900,0,50' }, /past the land/); await no({ job: 'heights', box: '0,9,0' }, /box is x from/); await no({ job: 'heights' }, /needs a box/);
  await no({ job: 'heights', box: '0,9,0,9', eye: '1' }, /eye does nothing in heights/); await no({ job: 'picture', eye: '0,5,0 to 90,0,0' }, /in the ground/); await no({ job: 'picture', eye: '0,500,0 to 0,0,0' }, /straight down/); await no({ job: 'picture', step: '0.1' }, /too fine/);
  await no({ job: 'flood', checkout: base }, /has no land to read/); fs.mkdirSync(path.join(base, 'half')); fs.copyFileSync(path.join(base, 'older', 'land_1.bin'), path.join(base, 'half', 'land_1.bin'));
  await no({ job: 'flood', land: path.join(base, 'half') }, /land_2\.bin is missing/); fs.copyFileSync(path.join(base, 'older', 'land_1.bin'), path.join(base, 'half', 'land_2.bin')); await no({ job: 'flood', land: path.join(base, 'half') }, /spoiled/);
});
test('drawn-line-to-road: over the wall as drawn, through the gap beside it when it may leave the drawing, with the heights that hold, and refused where the grade allows none', async () => {
  const lines = put('pen.json', { pen: Array.from({ length: 30 }, (_, i) => [100 + 10 * i, -50 + (i % 2 ? 3 : -3)]) }), set = { job: 'route', lines, line: 'pen' }, road = (r) => Object.values(JSON.parse(r.read('route.json')))[0];
  const held = road(await use({ ...set, wide: '0' })), free = road(await use({ ...set, wide: '120', bend: '20', loose: '12' })), cut = (p) => Math.max(...p.map(([x, z, y]) => (wallAt(x, z, true) ? 100 : 10) - y));
  assert.ok(cut(held) > 60, 'the drawn way goes through the wall'); assert.ok(free.filter((q) => q[0] > 295 && q[0] < 345).every((q) => Math.abs(q[1]) < 36), 'the gap is found'); assert.ok(held.slice(6, -6).every((q) => Math.abs(q[1] + 50) < 1.5), 'the shake is out: ' + held.map((q) => q[1]));
  const up = road(await use({ ...set, wide: '0', through: '200,-50,16', grade: '8' })), steep = Math.max(...up.slice(1).map((q, i) => Math.abs(q[2] - up[i][2]) / Math.hypot(q[0] - up[i][0], q[1] - up[i][1]))), at = up.find((q) => Math.abs(q[0] - 200) < 5); assert.ok(Math.abs(at[2] - 16) < 0.6, 'it holds the height: ' + at[2]); assert.ok(steep < 0.095, 'no steeper than asked: ' + steep);
  for (const [through, why] of [['100,-53,10; 200,-50,60', /no way through: .* too little road/], ['100,390', /more than 400 m off|x,z/]]) await assert.rejects(use({ ...set, through }), (e) => { assert.match(e.message, why); assert.ok(e.refused); return true; });
});
test('nothing starts while somebody has the machine to himself; a hold whose holder is gone does not stop it', async () => {
  const hold = path.join(base, 'data', 'heavy-run.hold'), set = { job: 'heights', box: '0,9,0,9', step: '9' }, write = (pid, started) => fs.writeFileSync(hold, JSON.stringify({ pid, seat: 'x', cmd: 'a timing', exclusive: true, tree: 'x', token: 'x', started }));
  try {
    write(process.pid, new Date().toISOString()); await assert.rejects(use(set), (e) => { assert.match(e.message, /machine to himself \(a timing, since/); assert.ok(e.refused); return true; });
    // inside a slot that is held it goes on; with a token no slot has, it does not
    process.env.CONSONANCE_HEAVY_RUN_TOKEN = 'mine'; await assert.rejects(use(set), /machine to himself/); const slot = put('data/heavy-run.lock', { pid: process.pid, token: 'mine' }); assert.strictEqual((await use(set)).exit, 0); fs.rmSync(slot); delete process.env.CONSONANCE_HEAVY_RUN_TOKEN;
    write(2 ** 30, new Date(Date.now() - 600000).toISOString()); assert.strictEqual((await use(set)).exit, 0);
  } finally { fs.rmSync(hold, { force: true }); }
});
test('pieces: near() finds the nearest point of a line, a closed ring has its bend at the seam too, and a hill hides what is behind it', () => {
  const near = nearLine(lineOf('l', [[0, 0, 0], [100, 0, 10]]), 30); assert.deepStrictEqual(near(50, -20), { d: 20, s: 50, y: 5 }); assert.strictEqual(near(50, 31), null);
  const square = lineOf('q', [[0, 0], [50, 0], [100, 0], [50, 80], [0, 0]], { closed: true }); assert.ok(tightest(square).r > 0); assert.ok(tightest(square).s === 0 || tightest(square).s === 100);
  const g = light(grid((x, z) => (Math.abs(z) < 20 ? 80 : 0), [-200, 200, -200, 200], 5)), seen = (z) => { const { px } = shoot({ grids: [g], ribbons: [{ p: [[-150, 0, z], [150, 0, z]], w: 20, c: [255, 0, 255] }], eye: [0, 40, -190], at: [0, 20, 0], W: 200, H: 120 }); let c = 0; for (let i = 0; i < px.length; i += 3) if (px[i] > 230 && px[i + 1] < 30 && px[i + 2] > 230) c++; return c; };
  assert.ok(seen(-100) > 50); assert.strictEqual(seen(100), 0);
});
