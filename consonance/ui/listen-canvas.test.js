// listen-canvas.test.js — run with: node listen-canvas.test.js
//
// The Listening tab's canvas draws while there is something to draw, and not otherwise. This runs the REAL app.js, whole, over a
// made-up page whose animation frames are counted.
'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SRC = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
let pass = 0, fail = 0;
const queue = [];
const t = (name, fn) => queue.push([name, fn]);
const settle = async () => { for (let i = 0; i < 10; i++) await new Promise((r) => setImmediate(r)); };

async function load() {
  const els = {}, listeners = {}, frames = [];
  const pen = { setTransform() {}, clearRect() {}, createLinearGradient: () => ({ addColorStop() {} }), fillRect() { page.bars++; } };
  const el = () => ({ value: '', style: {}, dataset: {}, clientWidth: 640, clientHeight: 120, on: {}, classList: { add() {}, remove() {} }, appendChild() {}, removeChild() {}, addEventListener(k, f) { this.on[k] = f; }, getContext: () => pen });
  const $ = (sel) => (els[sel] ||= el());
  const window = { addEventListener: (k, f) => { listeners[k] = f; }, devicePixelRatio: 1,
    __TAURI__: { dialog: {}, core: { invoke: async (cmd) => (cmd === 'audio_sources' ? { sources: [] } : cmd === 'get_state' ? {} : true) }, event: { listen: (k, f) => { listeners[k] = f; } } } };
  const ctx = { window, document: { querySelector: $, querySelectorAll: () => [], createElement: el }, history: { pushState() {} }, location: { href: '' },
    requestAnimationFrame: (f) => frames.push(f), escapeHtml: (s) => s, console };
  const page = {
    bars: 0,
    /** Runs up to `n` frames; how many were asked for. */
    run: (n) => { let ran = 0; while (ran < n && frames.length) { frames.shift()(); ran++; } return ran; },
    waiting: () => frames.length,
    hear: (level) => listeners.spectrum({ payload: { bands: new Array(64).fill(level), peaks: [], voices: [] } }),
    toggle: async () => { $('#listensrc').value = '{"pid":1,"label":"x"}'; await $('#listentoggle').onclick(); },
  };
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx, { filename: 'app.js' });
  await settle();
  return page;
}

t('nothing is drawn from app start while nobody listens', async () => {
  const page = await load();
  assert.ok(page.run(100) < 100, 'it draws every frame');
});
t('the drawing stops once listening has stopped and the bars have settled, and one loop runs while listening', async () => {
  const page = await load();
  page.run(100);
  await page.toggle();
  page.hear(0.8); page.hear(0.2);
  assert.strictEqual(page.waiting(), 1, 'more than one loop, or none');
  assert.strictEqual(page.run(200), 200, 'it stopped while listening');
  await page.toggle();
  page.hear(0.8); page.run(1); page.hear(0);
  const ran = page.run(500);
  assert.ok(ran > 5 && ran < 500, 'frames until it stopped: ' + ran);
});
t('sound that arrives while the drawing is stopped starts it again', async () => {
  const page = await load();
  page.run(100);
  assert.strictEqual(page.waiting(), 0, 'precondition: it is stopped');
  page.hear(0.5);
  page.run(3);
  assert.ok(page.bars > 0, 'no bar was drawn');
});

(async () => {
  console.log('ui/listen-canvas');
  for (const [name, fn] of queue) {
    try { await fn(); console.log(`  ok   ${name}`); pass++; }
    catch (e) { console.log(`  FAIL ${name}\n       ${String(e.message).split('\n').slice(0, 8).join('\n       ')}`); fail++; }
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
