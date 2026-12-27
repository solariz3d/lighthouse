// world-shaderkeep.test.js: node --test app/test/world-shaderkeep.test.js
// THE OPENING'S SHADERS BUILT ONCE MORE (app/home/world/shaderkeep.js): the same shaders, asked of another device with that device's own layouts and modules, and nothing after the opening.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { writeShaders } = require('../home/world/shaderkeep.js');

// a device as far as this goes: what it makes knows whose it is and what it was asked with
class Made { constructor(of, kind, d) { Object.assign(this, { of, kind, d }); } }
const deviceOf = (name, { bad = () => false } = {}) => { const all = [], make = (kind) => function (d) { const m = new Made(name, kind, d); all.push(m); return m; }; let open = 0, most = 0;
  return { all, gone: false, most: () => most, createShaderModule: make('module'), createBindGroupLayout: make('group'), createPipelineLayout: make('layout'), createRenderPipeline: make('pipeline'),
    createRenderPipelineAsync: async function (d) { most = Math.max(most, ++open); await new Promise((r) => setTimeout(r, 1)); open--; if (bad(d)) throw new Error('no'); return make('pipeline').call(this, d); }, destroy() { this.gone = true; } }; };
const ask = async (dev, code, d = {}) => { const group = dev.createBindGroupLayout({ entries: [{ binding: 0, buffer: {} }] }), layout = dev.createPipelineLayout({ bindGroupLayouts: [group] }), module = dev.createShaderModule({ code });
  Object.assign(d, { layout, vertex: { module, buffers: [{ arrayStride: 12 }] }, multisample: { count: 4 } }); await dev.createRenderPipelineAsync(d); return d; };

test('the same shaders are asked of the other device, with layouts and modules of its own, and it is put away', async () => {
  const one = deviceOf('one'), two = deviceOf('two'), keep = writeShaders(one); await ask(one, 'a'); await ask(one, 'b');
  assert.deepEqual(await keep.again(async () => two), { built: 2, failed: 0 }); const pipes = two.all.filter((m) => m.kind === 'pipeline'); assert.deepEqual(pipes.map((p) => p.d.vertex.module.d.code), ['a', 'b']);
  for (const { d } of pipes) { assert.equal(d.vertex.module.of, 'two'); assert.equal(d.layout.of, 'two'); assert.equal(d.layout.d.bindGroupLayouts[0].of, 'two'); assert.deepEqual(d.vertex.buffers, [{ arrayStride: 12 }]); } assert.equal(two.gone, true);
});
test('a descriptor the page fills again for its next shader does not change what was written down', async () => {
  const one = deviceOf('one'), two = deviceOf('two'), keep = writeShaders(one), d = await ask(one, 'a'); d.multisample.count = 1; d.vertex.buffers.length = 0;
  await keep.again(async () => two); const [p] = two.all.filter((m) => m.kind === 'pipeline'); assert.equal(p.d.multisample.count, 4); assert.equal(p.d.vertex.buffers.length, 1);
});
test('what is asked after the opening is not written down, and the device has its own calls back', async () => {
  const one = deviceOf('one'), own = one.createShaderModule, keep = writeShaders(one); await ask(one, 'a'); keep.stop(); assert.equal(one.createShaderModule, own); await ask(one, 'late'); assert.equal(keep.count(), 1);
});
test('a call somebody else has put in the place of ours is left to them', () => { const one = deviceOf('one'), keep = writeShaders(one), theirs = () => {}; one.createRenderPipelineAsync = theirs; keep.stop(); assert.equal(one.createRenderPipelineAsync, theirs); });
test('one that fails holds up none of the others, and no more than atOnce are built side by side', async () => {
  const one = deviceOf('one'), two = deviceOf('two', { bad: (d) => d.vertex.module.d.code === 'b' }), keep = writeShaders(one); for (const c of 'abcdef') await ask(one, c);
  assert.deepEqual(await keep.again(async () => two, { atOnce: 2 }), { built: 5, failed: 1 }); assert.equal(two.most(), 2);
});
test('a hub that is closed asks for no other device, and one closed half way begins no more', async () => {
  const one = deviceOf('one'), keep = writeShaders(one); await ask(one, 'a'); let opened = 0; assert.deepEqual(await keep.again(async () => { opened++; }, { alive: () => false }), { built: 0, failed: 0 }); assert.equal(opened, 0);
  const again = deviceOf('one'), two = deviceOf('two'), k2 = writeShaders(again); for (const c of 'abcd') await ask(again, c); let left = 3; const out = await k2.again(async () => two, { atOnce: 1, alive: () => left-- > 0 }); assert.equal(out.built, 2); assert.equal(two.gone, true);
});
test('no device is refused', () => assert.throws(() => writeShaders(null), /needs a GPUDevice/));
