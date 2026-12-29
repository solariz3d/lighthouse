'use strict';
const test = require('node:test'), assert = require('node:assert'), { whoseOf, firstOf } = require('./holds.js');
const thing = (kind, bytes, ...owners) => ({ kind, bytes, kept: 0, owners });
test('a thing two cars wear is counted once, as shared by cars', () => { const r = whoseOf([thing('pictures', 10, 'car 1', 'car 2'), thing('shapes', 4, 'car 1')]); assert.deepStrictEqual(r.map((x) => [x.who, x.shapes, x.pictures]), [['shared by cars', 0, 10], ['car 1', 4, 0]]); });
test('a thing of one place in both its versions stays with that place', () => { assert.deepStrictEqual(whoseOf([thing('shapes', 8, 'place dam, far', 'place dam, near')]).map((x) => x.who), ['place dam, far and near']); });
test('the frames before the hub is shown are not among the first seconds', () => { const f = firstOf([[100, 90], [203, 3], [205.5, 2.5]], { shown: 200, seconds: 1 }); assert.deepStrictEqual([f.frames, f.kept, f.longest[0][0]], [2, 1, 3]); });
test('no frame gives no figure', () => { assert.strictEqual(firstOf([], { shown: 0, seconds: 60 }), null); });
