'use strict';
// Which surfaces and eyes are asked for, and that a wrong name is refused by name. No browser.
const { test } = require('node:test'), assert = require('node:assert'), { eyesOf, surfacesOf, folderOf } = require('./run.js');
const table = { clay: { size: 1.5, mean: [0.5, 0.4, 0.2] }, sand: { size: 3, mean: [0.2, 0.1, 0.05] } };
test('every-surface: nothing asked for is all of the table, each with its own size and files', () => { const l = surfacesOf(table, ''); assert.deepStrictEqual(l.map((s) => [s.name, s.size, s.n]), [['clay', 1.5, '/kit/clay_n.dds'], ['sand', 3, '/kit/sand_n.dds']]); });
test('one-deeper: one surface by name; a name the kit has not is refused and the real ones are told', () => { assert.deepStrictEqual(surfacesOf(table, 'sand').map((s) => s.name), ['sand']); assert.throws(() => surfacesOf(table, 'mud'), /no surface mud: clay, sand/); });
test('eyes: by name, and a wrong one or none is refused', () => { assert.deepStrictEqual(eyesOf('close,foot').map((e) => e.name), ['close', 'foot']); assert.throws(() => eyesOf('bird'), /no eye called bird/); assert.throws(() => eyesOf(','), /no eye/); });
test('canyon-wall: the kit unless another folder is named; a way out of the assets is refused', () => { assert.strictEqual(folderOf(''), 'kit'); assert.strictEqual(folderOf('ground'), 'ground'); assert.throws(() => folderOf('../x'), /one name/); });
