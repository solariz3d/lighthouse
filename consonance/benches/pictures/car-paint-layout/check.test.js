'use strict';
// One short example a variation, on a made-up car (two walls, 4 m long, 0.6 m apart, an island each) and a made-up painter, which can be told to lay wrong: a bench that cannot say BAD proves nothing.
const { test, after } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { run, kindOf } = require('./run.js'), scratch = require('../../../tools/scratch.js');
const base = scratch.mkdtemp('car-paint-'), cars = path.join(base, 'cars'); after(() => fs.rmSync(base, { recursive: true, force: true }));
function kn5() {   // two walls: the left at x = -0.3 looks to -x, the right at x = 0.3 to +x
  const parts = [], i32 = (v) => { const b = Buffer.alloc(4); b.writeInt32LE(v); parts.push(b); }, f = (...v) => { const b = Buffer.alloc(4 * v.length); v.forEach((q, i) => b.writeFloatLE(q, 4 * i)); parts.push(b); }, str = (s) => { i32(s.length); parts.push(Buffer.from(s)); }, u8 = (...v) => parts.push(Buffer.from(v));
  parts.push(Buffer.from('sc6969')); i32(5); i32(1); i32(1); str('paint.dds'); i32(4); parts.push(Buffer.alloc(4)); i32(1); str('m'); str('ksPerPixelMultiMap'); u8(0, 0); i32(0); i32(0); i32(1); str('txDiffuse'); i32(0); str('paint.dds');
  i32(1); str('root'); i32(2); u8(1); f(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
  for (const s of [-1, 1]) {
    i32(2); str(s < 0 ? 'left' : 'right'); i32(0); u8(1, 1, 1, 0); i32(4); for (const [z, y] of [[2 * s, 0], [-2 * s, 0], [-2 * s, 1.2], [2 * s, 1.2]]) f(0.3 * s, y, z, s, 0, 0, (s < 0 ? 0 : 0.5) + (z + 2) / 8, 1 - y / 1.2, 1, 0, 0);
    i32(6); for (const k of [0, 1, 2, 0, 2, 3]) { const b = Buffer.alloc(2); b.writeUInt16LE(k); parts.push(b); } i32(0); i32(0); f(0, 0, 0, 0, 0, 5); u8(1);
  }
  return Buffer.concat(parts);
}
for (const n of ['first', 'other']) { fs.mkdirSync(path.join(cars, n), { recursive: true }); fs.writeFileSync(path.join(cars, n, 'a.kn5'), kn5()); }

// the made-up reader and painter, by hand for those two walls. shift moves the paint along the car, through lays it on the far wall as well
const KN5 = `exports.shownPictures = () => [{ slot: 'txDiffuse', texture: 'paint.dds' }];
exports.readCar = () => ({ textures: [{ name: 'paint.dds', bytes: new Uint8Array(4) }], materials: [{ alphaBlend: 0 }], meshes: [] });`;
const PAINT = (shift, through) => `const S = 512, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((v, i) => v - b[i]), pos = [], uv = [], idx = [];
for (const s of [-1, 1]) { const o = pos.length / 3; for (const [z, y] of [[2 * s, 0], [-2 * s, 0], [-2 * s, 1.2], [2 * s, 1.2]]) { pos.push(0.3 * s, y, z); uv.push((s < 0 ? 0 : 0.5) + (z + 2) / 8, 1 - y / 1.2); } idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
const L = { pos, uv, idx, pic: [0, 0, 0, 0], clear: [0, 0, 0, 0], takes: true, pictures: [{ name: 'paint.dds', slot: 'txDiffuse', area: 9.6, flat: 0, tiles: 1, both: 0, paint: true, takes: true, why: '' }] };
const at = (o) => { const x = o % S, y = (o - x) / S, r = x >= S / 2; return [r ? 0.3 : -0.3, 1.2 * (1 - (y + 0.5) / S), ((x + 0.5) / S - (r ? 0.5 : 0)) * 8 - 2]; };
exports.TWICE = 2; exports.layoutOf = () => L; exports.sizeFor = () => S; exports.mapOf = () => ({ w: S, h: S, dot: new Uint16Array(S * S).fill(1) }); exports.designOf = (d) => d;
exports.hitOf = (_, eye, d) => { const s = d[0] > 0 ? -1 : 1, t = (0.3 * s - eye[0]) / d[0], p = eye.map((v, i) => v + d[i] * t); return t > 0 && p[1] >= 0 && p[1] <= 1.2 && Math.abs(p[2]) <= 2 ? { at: p, normal: [s, 0, 0], picture: 0, paint: true, uv: [(s < 0 ? 0 : 0.5) + (p[2] + 2) / 8, 1 - p[1] / 1.2], far: t * Math.hypot(...d) } : null; };
exports.place = (_, view, h, o) => ({ ...o, eye: view.eye, right: view.right, up: view.up, toward: view.forward, at: h.at, reach: 0.8, side: 0, flip: false });
const other = exports.mirrored = (p, reads) => { const m = (v) => [-v[0], v[1], v[2]]; return { ...p, eye: m(p.eye), at: m(p.at), toward: m(p.toward), up: m(p.up), right: m(p.right).map((v) => -v), flip: !reads }; };
const spot = exports.spotIn = (p, q) => { const d = sub(q, p.eye), a = sub(p.at, p.eye), k = dot(a, p.toward) / dot(d, p.toward), u = 0.5 + (dot(d, p.right) * k - dot(a, p.right)) / p.w, v = 0.5 - (dot(d, p.up) * k - dot(a, p.up)) / p.h; return u < 0 || v < 0 || u > 1 || v > 1 ? null : [p.flip ? 1 - u : u, v]; };
exports.lay = (_, maps, d, p, o = {}) => {
  const data = new Uint8ClampedArray(S * S * 4), all = o.mirror ? [p, other(p, o.reads)] : [p];
  for (let i = 0; i < S * S; i++) { const q = at(i); q[2] += ${shift}; for (const e of all) { if (!${through} && q[0] * e.at[0] < 0) continue; const s = spot(e, q); if (!s) continue; const c = 4 * (Math.min(d.height - 1, Math.floor(s[1] * d.height)) * d.width + Math.min(d.width - 1, Math.floor(s[0] * d.width))); data.set(d.rgba.slice(c, c + 4), 4 * i); } }
  return { patches: [{ picture: 0, x: 0, y: 0, w: S, h: S, data }], area: 0.3, twice: 0, sides: all.length };
};
exports.over = (rgba, w, h, ps) => { for (const p of ps) for (let i = 0; i < rgba.length; i += 4) if (p.data[i + 3]) rgba.set(p.data.slice(i, i + 4), i); return rgba; };
exports.dotsOf = (_, t, w, h, each) => { if (t % 2) return; const x0 = t ? S / 2 : 0, a = 3 * idx[3 * t], b = 3 * idx[3 * t + 1]; for (let y = 0; y < S; y++) for (let x = x0; x < x0 + S / 2; x++) { const p = at(y * S + x), up = p[1] / 1.2, on = (p[2] - pos[a + 2]) / (pos[b + 2] - pos[a + 2]); each(y * S + x, on - up, up); } };
`;
const checkout = (name, shift = 0, through = false) => { const d = path.join(base, name); for (const [f, text] of [['app/home/world/kn5car.js', KN5], ['src/paint/index.js', PAINT(shift, through)]]) { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), text); } return d; };
let n = 0;
async function use(dir, more = {}) { const said = [], out = path.join(base, 'out-' + n++), code = await run({ inputs: { checkout: dir, cars, only: 'first', do: 'readback', spots: 'left', mirror: 'no', wide: '0.6', size: '0', pictures: 'no', ...more }, out, log: (s) => said.push(s) }); return { code, said, made: fs.readdirSync(out).sort() }; }

test('how-it-lies: a line a car and a line a picture', async () => { const r = await use(checkout('good'), { do: 'table', only: '' }); assert.equal(r.code, 0); assert.match(r.said[0], /first: takes a design/); assert.match(r.said[1], /paint\.dds/); assert.match(r.said[2], /other/); });
test('where-it-was-seen: a design laid right is good from each side, with a picture of it', async () => { const r = await use(checkout('good'), { spots: 'left,right', pictures: 'yes' }); assert.equal(r.code, 0, r.said.join('\n')); assert.deepEqual(r.made, ['car-paint-layout.json', 'car1_left.png', 'car1_right.png']); });
test('on-both-sides: the mirror is looked for on the other side', async () => { for (const mirror of ['reads', 'turned']) { const r = await use(checkout('good'), { mirror }); assert.equal(r.code, 0, r.said.join('\n')); assert.match(r.said[1], /from the other side/); } });
test('one-car-one-spot: one line, and one laid 5 cm off is BAD', async () => { assert.equal((await use(checkout('good'))).said.length, 1); const r = await use(checkout('off', 0.05)); assert.equal(r.code, 1); assert.match(r.said[0], /^BAD/); });
test('one that goes through to the far side is BAD, though it looks right from where it was held', async () => { const r = await use(checkout('through', 0, true)); assert.equal(r.code, 1); assert.match(r.said[0], /right [1-9]\d{3}, wrong \d{1,2}, outside 0/); assert.match(r.said[0], /elsewhere [1-9]/); });
test('a colour is known in light and in shade', () => { assert.deepEqual([kindOf(200, 20, 20), kindOf(60, 6, 6), kindOf(20, 90, 20), kindOf(10, 14, 90), kindOf(120, 110, 10), kindOf(90, 90, 90)], ['red', 'red', 'green', 'blue', 'yellow', 'bare']); });
test('a folder that is none, a car that is none and a checkout without the painter are refused', async () => { await assert.rejects(use(checkout('good'), { cars: path.join(base, 'none') }), /no such folder/); await assert.rejects(use(checkout('good'), { only: 'zzz' }), /called like/); await assert.rejects(use(base), /has no/); });
