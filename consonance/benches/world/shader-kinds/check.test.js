'use strict';
// The arithmetic on a made-up record. No browser.
const { test } = require('node:test');
const assert = require('node:assert');
const { sheetOf, linesOf } = require('./kinds.js');
const V = (n, id) => `var<uniform> NodeBuffer_${id} : array< mat4x4<f32>, ${n} >;\nfn main() {}`, F = (k) => `fn main() { let a = vec3<f32>( ${k}, 0.5, -1.0 ); }`, OTHER = 'fn main() { discard; }';
const S = (o = {}) => JSON.stringify({ points: [], shape: { cull: 'back' }, ...o });
const record = (texts, pipes) => ({ opened: 100, texts, pipes: pipes.map(([v, f, state = S(), from = 200]) => ({ label: 'renderPipeline_wall_12', v, f, state, from, to: from + 10 })) });
const steps = (s, k) => s.steps.map((t) => t[k]);

test('what-sets-them-apart: a name, a list length and a number each fall away at their own step, another build does not', () => {
  const s = sheetOf(record([V(4, 1), V(4, 2), V(9, 3), F('0.25'), F('0.75'), OTHER], [[0, 3], [1, 3], [2, 3], [0, 4], [0, 5]]));
  assert.deepStrictEqual(steps(s, 'vertex'), [3, 2, 1, 1]); assert.deepStrictEqual(steps(s, 'fragment'), [3, 3, 3, 2]); assert.deepStrictEqual(steps(s, 'pairs'), [5, 4, 3, 2]);
});
test('a number that lost its sign is the same family', () => { assert.strictEqual(sheetOf(record(['v', F('0.25'), F('-0.25')], [[0, 1], [0, 2]])).families.length, 1); });
test('before-and-after: only what was asked for after the picture is counted', () => { const s = sheetOf(record(['v', F('1.0'), F('2.0')], [[0, 1, S(), 50], [0, 2]])); assert.strictEqual(s.all, 2); assert.strictEqual(s.after, 1); });
test('the same texts with another state are named by what was another', () => { const s = sheetOf(record(['v', F('1.0')], [[0, 1], [0, 1, S({ shape: { cull: 'none' } })]])); assert.deepStrictEqual(s.again.why, [['shape', 1]]); });
test('a pass that only writes depth has no fragment text', () => { assert.strictEqual(sheetOf(record(['v'], [[0, null]])).steps[0].pairs, 1); });
test('nothing after the picture gives a sheet of noughts', () => { const s = sheetOf(record(['v'], [])); assert.strictEqual(s.after, 0); assert.ok(linesOf(s).length > 3); });
