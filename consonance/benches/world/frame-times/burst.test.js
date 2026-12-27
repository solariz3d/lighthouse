'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), { told } = require('./burst.js');
const frame = (ms, work = {}) => ({ at: 0, ms, page: 1, work: { 'into screen': { n: 1, draws: 1, ms: 0.1 }, ...work } });

test('work that is in every frame is not blamed for a late one, and what only the late one has is named', () => {
  const l = [...Array(20)].map(() => frame(3)); l[10] = frame(30, { 'send rows': { n: 1, bytes: 393216, ms: 12 } });
  const t = told(l, 12); assert.equal(t.over25, 1); assert.deepEqual(t.late.map((x) => x.had.map((h) => h.kind)), [['send rows']]); assert.deepEqual(t.byWork.map((b) => [b.kind, b.frames, b.longest, b.after]), [['send rows', 1, 30, 3]]);
});
test('no frames give empty tables and no figure', () => { const t = told([]); assert.equal(t.middle, null); assert.deepEqual(t.late, []); assert.deepEqual(t.byWork, []); });
