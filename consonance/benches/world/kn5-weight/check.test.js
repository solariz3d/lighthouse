'use strict';
// A small kn5 made here, byte by byte. No checkout, no browser.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { readKn5, seenFrom, apart, picture } = require('./read.js'), { run } = require('./run.js');
const i32 = (v) => { const b = Buffer.alloc(4); b.writeInt32LE(v); return b; }, f32 = (...l) => { const b = Buffer.alloc(4 * l.length); l.forEach((v, k) => b.writeFloatLE(v, 4 * k)); return b; }, str = (s) => Buffer.concat([i32(s.length), Buffer.from(s)]);
const dds = (w, h) => { const b = Buffer.alloc(128 + 4 * w * h); b.write('DDS '); b.writeUInt32LE(h, 12); b.writeUInt32LE(w, 16); b.writeUInt32LE(32, 88); return b; };
const mesh = (name, corners, ix, from, to, drawn = 1) => Buffer.concat([i32(2), str(name), i32(0), Buffer.from([1, 1, 1, 0]), i32(corners.length), ...corners.map((p) => f32(...p, 0, 1, 0, 0, 0, 1, 0, 0)), i32(ix.length), Buffer.from(Uint16Array.from(ix).buffer), i32(0), i32(0), f32(from, to, 0, 0, 0, 1), Buffer.from([drawn])]);
const kn5 = (meshes) => Buffer.concat([Buffer.from('sc6969'), i32(5), i32(1), i32(1), str('a.dds'), i32(dds(4, 4).length), dds(4, 4), i32(1), str('m'), str('ksPerPixel'), Buffer.alloc(6), i32(0), i32(0), i32(1), str('root'), i32(meshes.length), Buffer.from([1]), Buffer.alloc(64), ...meshes]);
const Q = [[0, 0, 0], [0, 0, 1], [1, 0, 0]], base = fs.mkdtempSync(path.join(os.tmpdir(), 'kn5-weight-')), put = (d, f, meshes) => { fs.mkdirSync(path.join(base, d), { recursive: true }); const p = path.join(base, d, f); fs.writeFileSync(p, kn5(meshes)); return p; };
const go = async (inputs) => { const out = fs.mkdtempSync(path.join(base, 'out-')), code = await run({ inputs: { by: 'file,material,distance,picture', only: '', top: '25', same: 'yes', spots: '0,0;900,0', ...inputs }, out, log() {} }); return { code, text: fs.readFileSync(path.join(out, 'weight.txt'), 'utf8') }; };
test.after(() => fs.rmSync(base, { recursive: true, force: true }));

test('weigh: a mesh is 44 bytes a point and 2 a corner, a picture its dots, and what is only hit is told apart', async () => { put('a', 'x.kn5', [mesh('one', Q, [0, 1, 2], 0, 0), mesh('floor', Q, [0, 1, 2], 0, 0, 0)]); const r = readKn5(path.join(base, 'a/x.kn5')); assert.deepStrictEqual(r.meshes.map((m) => [m.bytes, m.drawn]), [[138, true], [138, false]]); assert.strictEqual(r.pictures[0].card, 64); assert.strictEqual((await go({ kn5: path.join(base, 'a') })).code, 0); });
test('by-distance: near, far and hit are rows of their own', async () => { put('d', 'x.kn5', [mesh('n', Q, [0, 1, 2], 0, 500), mesh('f', Q, [0, 1, 2], 500, 0), mesh('h', Q, [0, 1, 2], 0, 0, 0)]); const { text } = await go({ kn5: path.join(base, 'd'), by: 'distance' }); assert.match(text, /near: from 0 m/); assert.match(text, /far: from 500 m/); assert.match(text, /hit: from 0 m/); });
test('lighter: the same triangles once instead of twice are nothing lost; one gone is, and one turned round is', async () => {
  put('was', 'x.kn5', [mesh('n', Q, [0, 1, 2], 0, 500), mesh('f', Q, [0, 1, 2], 500, 0)]); put('ok', 'x.kn5', [mesh('both', Q, [1, 2, 0], 0, 0)]); put('gone', 'x.kn5', [mesh('n', Q, [0, 1, 2], 0, 500)]); put('turned', 'x.kn5', [mesh('both', Q, [0, 2, 1], 0, 0)]);
  const beside = (d) => go({ kn5: `${path.join(base, 'was')},${path.join(base, d)}` }); assert.strictEqual((await beside('ok')).code, 0); assert.strictEqual((await beside('gone')).code, 1); assert.strictEqual((await beside('turned')).code, 1); });
test('a mesh is seen from its first distance up to its last', () => { const m = (from, to) => ({ drawn: true, at: [0, 0, 0], from, to, faces: Float64Array.of(1) }); assert.strictEqual(seenFrom([m(0, 5), m(5, 9), m(9, Infinity)], [5, 0, 0]).draws, 1); });
test('a triangle that is in a list twice counts once', () => assert.deepStrictEqual(apart([1, 1, 2], [1, 3]), { lost: 1, more: 1, both: 1 }));
test('a picture in blocks weighs its blocks', () => { const b = Buffer.alloc(148 + 16); b.write('DDS '); b.write('DX10', 84); b.writeUInt32LE(98, 128); assert.strictEqual(picture(b).card, 16); });
test('a file that is no kn5 is refused', () => { const p = path.join(base, 'no.kn5'); fs.writeFileSync(p, 'something else'); assert.throws(() => readKn5(p), /is not a kn5/); });
