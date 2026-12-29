'use strict';
// Whether every version of a thing is met by the next one, off the distances in the files.
const { test } = require('node:test'), assert = require('node:assert'), { followed } = require('./follows.js');
const m = (name, from, to, x = 0) => ({ name, from, to, at: [x, 0, 0], drawn: true }), ask = (...meshes) => { const r = followed([['a.kn5', { meshes }]]); return [r.holes.size, r.twice.size]; };
test('versions that take over where the one before ends are neither a hole nor twice', () => assert.deepStrictEqual(ask(m('T_0_0', 0, 400), m('T_1_0', 400, 900), m('T_2_0', 900, 20000)), [0, 0]));
test('a version that comes late is a hole, one that comes early is there twice', () => { assert.deepStrictEqual(ask(m('T_0_0', 0, 400), m('T_1_0', 500, 20000)), [1, 0]); assert.deepStrictEqual(ask(m('T_0_0', 0, 400), m('T_1_0', 300, 20000)), [0, 1]); });
test('a small square has to stay until the wide one is there, however the two middles lie', () => { assert.deepStrictEqual(ask(m('T_0_0', 0, 500, 100), m('T_1_0', 400, 20000)), [0, 0]); assert.deepStrictEqual(ask(m('T_0_0', 0, 450, 100), m('T_1_0', 400, 20000)), [1, 0]); });
test('nothing in is nothing found', () => assert.deepStrictEqual(ask(), [0, 0]));
