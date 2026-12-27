'use strict';
// The matching on made-up lists. No browser.
const { test } = require('node:test');
const assert = require('node:assert');
const { compare } = require('./compare.js');
const A = [['wall', 8, 'a'], ['wall', 8, 'b'], ['roof', 4, 'c']];
test('read-back: the same meshes in another order are the same', () => { assert.deepStrictEqual(compare(A, [A[2], A[1], A[0]]), { same: 3, other: [], only: [] }); });
test('one corner moved is told by the mesh\'s name', () => { const c = compare(A, [A[0], ['wall', 8, 'x'], A[2]]); assert.strictEqual(c.same, 2); assert.strictEqual(c.other.length, 1); assert.match(c.other[0], /wall/); });
test('two-checkouts: a mesh that is only in one is told apart from one that changed', () => { const c = compare(A, A.slice(0, 2)); assert.deepStrictEqual([c.same, c.other.length, c.only.length], [2, 0, 1]); assert.match(c.only[0], /only in the first: roof/); });
