'use strict';
// One short example for each variation the card lists, in a real headless browser, on a tiny stand-in hub whose part plays two squares as bundles. bench.js check runs this file.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { project } = require('../../lib/fixture.js'), { HUB } = require('../../lib/standinhub.js'), bench = require('../../bench.js');
const P = project(); process.env.CONSONANCE_HEAVY_RUN_TOKEN = 'check';   // a stand-in hub is no heavy run
// the part paints its two squares through the call the planted fault cuts short; off, they are painted without it. wrong: what the part paints instead of the second square
const WORLD = (wrong) => `import { make } from './idlecam.js'; import { build } from './outside/desert.js'; build({ busy: () => false });
const shots = ['s0', 's1'].map((name) => ({ name, dur: 1 })); let at = 0, open = false; window.T180IdleShots = { SHOTS: shots };
const view = { on: () => open, open: () => { open = true; }, frame: () => null, key: () => { at = (at + 1) % 2; }, line: () => (at + 1) + ' of 2 · ' + shots[at].name + ' · 0.1 s' };
customElements.define('t180-world', class extends HTMLElement { async connect() { const c = document.createElement('canvas'); c.width = 320; c.height = 180; this.append(c); const g = c.getContext('2d'), square = ([x, k]) => { g.fillStyle = k; g.fillRect(x, 20, 60, 60); };
  const Pass = window.GPURenderPassEncoder || (window.GPURenderPassEncoder = class {}); Pass.prototype.executeBundles = (l) => l.forEach(square); let on = true, t = 0; const nodeFrame = { frameId: 0, update() { this.frameId++; } };
  const W = this.W = { n: 14, replay: { on: (y) => { on = y; }, state: () => ({ on }) }, restDone: 1, drawnWhole: 1, scene: {}, camera: {}, solar: { info: () => ({}) }, renderer: { domElement: c, toneMappingExposure: 1, info: {}, _nodes: { nodeFrame }, backend: { device: { queue: { onSubmittedWorkDone: async () => {} } } } },
    tick: (dt) => { const ip = view.on() ? view.frame(dt) : null; t += dt; }, render: () => { g.fillStyle = 'rgb(90,80,70)'; g.fillRect(0, 0, 320, 180); const l = [[20 + 40 * at, 'red'], [140, 'blue']]; if (on) Pass.prototype.executeBundles.call(null, ${wrong ? "[l[0], [141, 'blue']]" : 'l'}); else l.forEach(square); } }; W.render(); } });`;
let n = 0;
async function use(wrong, set = {}) { P.commit({ ...HUB, 'app/home/world/world.js': WORLD(wrong) }, 'hub ' + n); const said = [], out = path.join(P.base, 'oo-' + ++n), card = bench.readCards().find((c) => c.name === 'on-off');
  const exit = await bench.use(card, { checkout: P.repo, px: '320x180', pairs: '3', run: '5', moments: '1', ...set }, { seat: 'T', root: P.root, out, log: (l) => said.push(l) }); return { exit, said: said.join('\n'), out }; }
test('same: a part that changes nothing is passed, and the planted fault is seen', async () => { const r = await use(false); assert.strictEqual(r.exit, 0, r.said); assert.ok(!/NOT FOUND|BLACK/.test(r.said)); });
test('different: a part that moves a thing by a point is found, with both pictures kept', async () => { const r = await use(true); assert.strictEqual(r.exit, 1, r.said); assert.ok(fs.existsSync(path.join(r.out, 's0_0_on.png')) && fs.existsSync(path.join(r.out, 's0_0_off.png'))); });
test('one-shot-profiled: only that shot, with the work by function', async () => { const r = await use(false, { shots: 's1', profile: '20' }); assert.match(r.said, /^s1 0: /m); assert.ok(!/^s0 0: /m.test(r.said)); assert.match(r.said, /by the profiler/); });
