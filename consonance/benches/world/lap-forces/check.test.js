'use strict';
// Laps made here by sums: a circle on flat ground, one on a wall, and a dished road. No recording, no checkout.
const { test } = require('node:test'), assert = require('node:assert');
const { moments, table, roadPart, roadOf, cut } = require('./run.js');
/** A circle of radius r at v m/s; the road leans `lean` degrees towards the middle, the nose points `nose` degrees in. */
function circle({ r = 200, v = 100, lean = 0, nose = 0, N = 400, dt = 0.015 } = {}) {
  const pos = [], nrm = [], fwd = [], L = lean * Math.PI / 180, q = nose * Math.PI / 180;
  for (let i = 0; i < N; i++) { const a = (v * i * dt) / r, c = Math.cos(a), s = Math.sin(a); pos.push(r * c, 0, r * s); nrm.push(-Math.sin(L) * c, Math.cos(L), -Math.sin(L) * s); const t = [-s, 0, c], n = [-c, 0, -s]; fwd.push(...t.map((w, k) => w * Math.cos(q) + n[k] * Math.cos(L) * Math.sin(q) + (k === 1 ? Math.sin(L) * -Math.sin(q) : 0))); }
  return { N, dt, pos, nrm, fwd };
}
const mid = (x, foot) => { const l = moments(x, foot || null); return l[l.length >> 1]; };
test('one-lap: on flat ground the driver does all the turning, on a wall the road does', () => {
  const flat = moments(circle()), wall = moments(circle({ lean: 90 })); assert.ok(roadPart(flat) < 0.001); assert.ok(roadPart(wall) > 0.999); const pull = 100 ** 2 / 200 / 9.81; assert.ok(Math.abs(mid(circle()).side - pull) < 0.05 * pull); assert.ok(mid(circle({ lean: 90 })).side < 0.05);
});
test('beside-him: a nose turned in reads as turned in, and one turned out as minus', () => { assert.ok(Math.abs(mid(circle({ nose: 30 })).nose - 30) < 1); assert.ok(Math.abs(mid(circle({ nose: -10 })).nose + 10) < 1); });
test('the foot is counted in the band it belongs to, and without pedals nothing is claimed', () => {
  const x = circle(), half = { gas: Array.from({ length: x.N }, (_, i) => (i % 2 ? 1 : 0)), brake: new Array(x.N).fill(0) }, t = table(moments(x, half), [0, 2, 100]); assert.strictEqual(t[0].n, 0); assert.ok(Math.abs(t[1].flat - 50) < 1); assert.ok(Number.isNaN(table(moments(x), [0, 100])[0].flat));
});
test('a jump of the recording is left out', () => { const x = circle(); for (let i = 200; i < x.N; i++) x.pos[i * 3] += 500; assert.ok(moments(x).every((q) => q.i < 200 || q.i > 200)); assert.ok(moments(x).every((q) => q.side < 10)); });
test('how-high: a dished road is found steeper at its edges, and the car where it stands', () => {
  const pos = [], idx = [], h = (s) => (s * s) / 40; for (let z = -40; z <= 40; z += 20) for (let s = -12; s <= 12; s += 1) pos.push(s, h(s), z); const w = 25; for (let a = 0; a < 4; a++) for (let b = 0; b < w - 1; b++) { const o = a * w + b; idx.push(o, o + 1, o + w, o + 1, o + w + 1, o + w); }
  const x = { N: 9, pos: [], nrm: [] }; for (let i = 0; i < 9; i++) { x.pos.push(8, h(8) + 0.3, i - 4); const n = [-8 / 20, 1, 0], l = Math.hypot(...n); x.nrm.push(...n.map((q) => q / l)); }
  const c = cut(roadOf([{ name: '1ROAD', pos, idx }], /ROAD/), x, 4); assert.ok(c && c.length > 20); assert.ok(c[1].bank > c[c.length >> 1].bank + 15); const near = c.reduce((a, b) => (Math.abs(b.s) < Math.abs(a.s) ? b : a)); assert.ok(Math.abs(near.bank - Math.atan(8 / 20) * 180 / Math.PI) < 3);
  assert.strictEqual(cut(roadOf([{ name: 'WALL', pos, idx }], /ROAD/), x, 4), null);
});
