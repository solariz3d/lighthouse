'use strict';
// A made-up road along x, 8 m wide and 5 m up, and a file with one post by it. No checkout's land: the scan is asked itself.
const { test, after } = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const scratch = require('../../../tools/scratch.js'), { scan } = require('./run.js'), base = scratch.mkdtemp('room-beside-roads-'); after(() => fs.rmSync(base, { recursive: true, force: true }));
const i32 = (v) => { const b = Buffer.alloc(4); b.writeInt32LE(v); return b; }, f32 = (...v) => Buffer.from(Float32Array.from(v).buffer), str = (s) => Buffer.concat([i32(s.length), Buffer.from(s)]);
const node = (name, pts, idx) => { const c = [0, 1, 2].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length), r = Math.max(...pts.map((p) => Math.hypot(...p.map((v, k) => v - c[k])))); return Buffer.concat([i32(2), str(name), i32(0), Buffer.from([1]), Buffer.from([1, 1, 0]), i32(pts.length), ...pts.map((p) => f32(...p, 0, 1, 0, 0, 0, 0, 0, 0)), i32(idx.length), Buffer.from(Uint16Array.from(idx).buffer), i32(0), i32(0), f32(0, 0, ...c, r), Buffer.from([1])]); };
// a picture of 70,000 bytes before the meshes: it is stepped over, past the window that is read at once
const kn5 = (file, ...meshes) => { const p = path.join(base, file); fs.writeFileSync(p, Buffer.concat([Buffer.from('sc6969'), i32(5), i32(1), i32(1), str('a.dds'), i32(70000), Buffer.alloc(70000), i32(1), str('paint'), str('ksPerPixel'), Buffer.alloc(6), i32(0), i32(0), i32(1), str('root'), i32(meshes.length), Buffer.from([1]), Buffer.alloc(64), ...meshes])); return p; };
const post = (name, z, y0 = 5, y1 = 7, x = 50) => node(name, [[x, y0, z], [x + 0.1, y0, z], [x, y1, z]], [0, 1, 2]);
const roads = [{ name: 'a', half: 4, rows: Float64Array.from([0, 25, 50, 75, 100].flatMap((x) => [x, 0, 1, 0, 5, 5, x])) }], how = { reach: 0.5, low: 0.25, high: 4.5, every: 10 };
const ask = (file, more = {}) => scan(file, roads, { ...how, ...more }).list;

test('a post 0.3 m past the edge is told with its side and place, and one in the lane is under nought', () => { const l = ask(kn5('a.kn5', post('beside', 4.3), post('in', -3)));
  const [b, i] = ['beside', 'in'].map((n) => l.find((e) => e.mesh === n)); assert.ok(Math.abs(b.room - 0.3) < 1e-6 && b.side === 'right' && b.s === 50, JSON.stringify(b)); assert.ok(Math.abs(i.room + 1) < 1e-6 && i.side === 'left', JSON.stringify(i)); });
test('what is further off, lower than a kerb, higher than a truck or past the end is not', () => assert.deepEqual(ask(kn5('b.kn5', post('far', 4.7), post('kerb', 0, 5, 5.2), post('arch', 0, 10, 12), post('past', 0, 5, 7, 130))), []));
test('a wall across the road with no point near it is found', () => assert.ok(ask(kn5('c.kn5', node('wall', [[50, 4, -60], [50, 4, 60], [50, 20, 0]], [0, 1, 2]))).some((e) => e.room < -3.5)));
test('a sliver whose three corners lie in one line is passed over', () => assert.deepEqual(ask(kn5('e.kn5', node('sliver', [[20, 6, 0], [60, 7, 0], [20, 6, 0]], [0, 1, 2]))), []));
test('a cut file and one that is no kn5 are refused', () => { const p = kn5('d.kn5', post('x', 0)), b = fs.readFileSync(p); fs.writeFileSync(p, b.subarray(0, b.length - 30)); assert.throws(() => ask(p), /ends too soon|read/); fs.writeFileSync(p, 'something else, and long enough'); assert.throws(() => ask(p), /is not a kn5/); });
