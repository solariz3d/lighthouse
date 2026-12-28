'use strict';
// node --test consonance/benches/world/frame-times/buildflight.test.js   (no browser: the figures alone)
const test = require('node:test'), assert = require('node:assert/strict'), { figures } = require('./buildflight.js'), { over } = require('./flight.js');
const flown = (more = {}) => ({ frames: Array.from({ length: 1001 }, (_, i) => [i * 2.8, i === 500 ? 80 : 2.8]), way: 1000, all: 1000, draws: 1000, idle: 'none', ...more });
test('one stop is told with its moment, and does not touch the share that kept the pace', () => { const f = figures(flown(), 2.77); assert.equal(f.longest[0], 80); assert.equal(f.worst[0].s, 1.4); assert.equal(f.kept, 99.9); assert.deepEqual(f.void, []); });
test('a builder flight is void when the camera stood, the world was not drawn, or the hub ran its idle cameras', () => { for (const m of [{ way: 100 }, { draws: 12 }, { idle: 'run' }]) assert.equal(figures(flown(m), 2.77).void.length, 1); });
test('a hub flight is void when the idle cameras ran or the nearest place never changed', () => { const each = (n) => Array.from({ length: 200 }, (_, i) => ({ by: i < 100 || n < 2 ? 'a' : 'b' })), p = (m) => ({ passes: [{ over: 0, idled: 0, each: each(2), ...m }] }); assert.deepEqual(over(p({}), 0), []); assert.match(over(p({ idled: 3 }), 0)[0], /VOID/); assert.match(over(p({ each: each(1) }), 0)[0], /VOID/); });
