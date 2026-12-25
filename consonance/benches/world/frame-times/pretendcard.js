'use strict';
// A page with a pretend graphics card and the memory ledger's hooks in it, for the tests that read the ledger without a browser.
const vm = require('node:vm');
const { hooks } = require('./memoryhooks.js');

// a window of its own, so the array makers of this process stay as they are
function page() {
  const c = vm.createContext({ console, WeakRef }); c.window = c;
  vm.runInContext(`const OwnRange = ArrayBuffer;   // the browser makes a mapped range itself, not through the page's array makers
    class GPUBuffer { constructor(n) { this.n = n; } getMappedRange() { return new OwnRange(this.n); } destroy() {} } class GPUTexture { destroy() {} }
    class GPUDevice { createBuffer(d) { return new GPUBuffer(d.size); } createTexture() { return new GPUTexture(); } } class GPUQueue { writeBuffer() {} writeTexture() {} }
    Object.assign(globalThis, { GPUBuffer, GPUTexture, GPUDevice, GPUQueue, WeakRef });
    (${hooks})(globalThis); globalThis.keep = {}; globalThis.dev = new GPUDevice(); globalThis.q = new GPUQueue();`, c);
  return { run: (s) => vm.runInContext(s, c), read: () => vm.runInContext('__mem.read()', c) };
}
module.exports = { page };
