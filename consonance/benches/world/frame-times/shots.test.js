'use strict';
const test = require('node:test'), assert = require('node:assert'), { slowest, readLine } = require('./shots.js');
const frames = (list) => { let t = 0; return list.map((ms) => [ms, 0, 0, (t += ms)]); };
test('a slow stretch of a tenth of the way is the slowest tenth, whatever the rest did', () => { assert.strictEqual(slowest(frames([...Array(90).fill(2), ...Array(10).fill(20)])), 20); });
test('one long frame among many does not make a slow tenth', () => { assert.strictEqual(slowest(frames([...Array(50).fill(2), 9, ...Array(50).fill(2)])), 2); });
test('no frames: no figure', () => { assert.strictEqual(slowest([]), null); });
test('the line of the viewer gives the shot and the one it waits for', () => { assert.deepStrictEqual(readLine('12 of 73 · in, low · 1.2 s   getting ready: 13 · head on'), { at: 12, of: 73, name: 'in, low', waiting: { at: 13, name: 'head on' } }); assert.strictEqual(readLine('').name, null); });
