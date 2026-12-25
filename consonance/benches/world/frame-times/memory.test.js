'use strict';
// The ledger on a pretend card, without a browser: every kind of thing it lists is planted once at a known size, and one of each is let go. The example the bench's card lists, memory-held, is in check.test.js, where bench.js check runs it.
const { test } = require('node:test');
const assert = require('node:assert');
const { sum } = require('./memoryhooks.js');
const { page } = require('./pretendcard.js');
const { text } = require('./memory.js');

test('a picture has the bytes of all its levels, in blocks and in samples', () => {
  const p = page(); p.run('keep.t = [dev.createTexture({ size: [1024, 1024], format: "bc7-rgba-unorm-srgb", mipLevelCount: 11, usage: 6 }), dev.createTexture({ size: { width: 100, height: 50 }, format: "rgba16float", sampleCount: 4, usage: 16 }), dev.createTexture({ size: [4096, 4096], format: "depth32float", usage: 20 })]');
  assert.deepStrictEqual(Array.from(p.read().card, (x) => [x.kind, x.bytes]), [['picture', 1398128], ['target', 160000], ['target', 67108864]]);
});
test('what was destroyed is off the list', () => {
  const p = page(); p.run('keep.b = dev.createBuffer({ size: 50000 }); keep.c = dev.createBuffer({ size: 70000 }); keep.b.destroy();');
  assert.deepStrictEqual(Array.from(p.read().card, (x) => x.bytes), [70000]);
});
test('an array sent by a write is a copy too, and a small one is not listed', () => {
  const p = page(); p.run('keep.a = new Uint8Array(20000); keep.s = new Uint8Array(200); keep.b = dev.createBuffer({ size: 20000 }); q.writeBuffer(keep.b, 0, keep.a);');
  const r = p.read(); assert.strictEqual(r.card[0].kept, 20000); assert.strictEqual(r.page.length, 1);
});
test('the arrays the page makes still behave: kind, constructor, slice', () => { const p = page(); assert.ok(p.run('const a = new Float32Array([1, 2, 3]); a instanceof Float32Array && a.constructor === Float32Array && a.slice(1).length === 2 && Float32Array.from([1, 2]).length === 2 && new Uint16Array(8).BYTES_PER_ELEMENT === 2')); });
test('the text puts the biggest first and says what the page keeps twice', () => {
  const said = text({ name: 'x', heap: { objects: 0, arrays: 3145728 }, processes: { page: { private: 1048576, working: 0 }, card: { private: 2097152, working: 0 } }, card: [{ kind: 'buffer', who: 'small.js', bytes: 1048576, kept: 0 }, { kind: 'buffer', who: 'big.js', bytes: 2097152, kept: 2097152 }], page: [{ kind: 'array', who: 'big.js', bytes: 2097152, onCard: true }] }, 5);
  assert.ok(said.indexOf('big.js') < said.indexOf('small.js')); assert.match(said, /3\.0 MB held by the browser/); assert.match(said, /page keeps 2\.0/); assert.match(said, /2\.0 also on the card/);
  assert.strictEqual(sum([{ bytes: 1 }, { bytes: 2 }], () => 'k')[0].bytes, 3);
});
