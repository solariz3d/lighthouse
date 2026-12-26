'use strict';
/* shader-kinds: HOW MANY SHADERS THE HUB BUILDS, AND WHAT SETS THEM APART. The hub is opened in a browser, every shader text and every pipeline is written down as the
 * page asks for it, until every place stands and nothing has been asked for a while. kinds.js then wears the texts down (names, list lengths, numbers) and counts. */
const fs = require('fs');
const path = require('path');
const { openHub, isHub } = require('../../lib/hubworld.js');
const T = require('../../lib/tree.js');
const { sheetOf, linesOf } = require('./kinds.js');

const QUIET = 4000;   // ms with nothing asked for, once every place stands: then it is over
const RECORDER = `(() => {
  const now = () => performance.now(), R = window.__kinds = { texts: [], pipes: [], last: now() }, D = GPUDevice.prototype, at = new Map(), of = new WeakMap();
  const make = D.createShaderModule; D.createShaderModule = function (d) { const m = make.call(this, d); if (!at.has(d.code)) { at.set(d.code, R.texts.length); R.texts.push(d.code); } of.set(m, at.get(d.code)); return m; };
  const state = (d) => JSON.stringify({ points: d.vertex.buffers, colours: d.fragment ? d.fragment.targets : null, shape: d.primitive, depth: d.depthStencil, samples: d.multisample });
  for (const n of ['createRenderPipelineAsync', 'createRenderPipeline']) { const was = D[n]; D[n] = function (d) { const p = { label: d.label || '', v: of.get(d.vertex.module), f: d.fragment ? of.get(d.fragment.module) : null, state: state(d), from: now(), to: null, inFrame: n === 'createRenderPipeline' }; R.pipes.push(p); R.last = now();
    const r = was.call(this, d); if (r && r.then) { const end = () => { p.to = R.last = now(); }; r.then(end, end); } else p.to = now(); return r; }; }
})();`;

async function record({ root, inputs, px, limit }) {
  const hub = await openHub({ root, ac: inputs['cars-from'] || '', cars: Number(inputs.cars || 14), px, date: inputs.clock, still: false, inject: RECORDER });
  try {
    const opened = await hub.page.evaluate(() => window.__openMs), t = Date.now();
    const done = await hub.page.waitForFunction(async (quiet) => { const D = window.__desert, A = D && D.areas; if (!A) return false; if (A.settled) await A.settled(); const R = window.__kinds; return !R.pipes.some((p) => p.to === null) && performance.now() - R.last > quiet; }, { timeout: limit * 1000, polling: 500 }, QUIET).then(() => true, (e) => { if (/timeout|exceeded/i.test(e.message)) return false; throw e; });
    const size = await hub.page.evaluate(() => { window.__text = JSON.stringify(window.__kinds); return window.__text.length; }); let s = ''; for (let i = 0; i < size; i += 8e6) s += await hub.page.evaluate((a, b) => window.__text.slice(a, b), i, i + 8e6);
    const areas = await hub.page.evaluate(() => { const A = window.__desert && window.__desert.areas; return A && A.info ? Object.keys(A.info().areas || {}) : []; });
    return { ...JSON.parse(s), opened, done, areas, waited: Date.now() - t, errors: hub.errors };
  } finally { await hub.close(); }
}

async function run({ inputs, out, log }) {
  const roots = T.list(inputs.checkouts).map((d) => path.resolve(d)); for (const r of roots) if (!isHub(r)) throw T.refuse(r + ' is not a T-180 checkout: no app/home/world there');
  const m = /^(\d+)x(\d+)$/.exec(inputs.window || '1600x900'); if (!m) throw T.refuse('window is a width and a height, like 1600x900'); const px = [+m[1], +m[2]];
  const limit = Number(inputs.limit || 240), top = Number(inputs.top || 25), most = inputs.most ? Number(inputs.most) : null; if (![limit, top].every((v) => v > 0) || (most !== null && !(most >= 0))) throw T.refuse('limit, top and most are numbers above 0');
  const lines = [], say = (l) => { lines.push(l); log(l); }, figures = []; let bad = false;
  for (const [i, root] of roots.entries()) {
    const name = `${i + 1}-${path.basename(root)}`, r = await record({ root, inputs, px, limit }), sheet = sheetOf(r);
    say(''); say(`${name}: ${r.areas.length} places in` + (r.done ? '' : `, AND NOT OVER after ${limit} s: the counts are what there was by then`)); linesOf(sheet, top).forEach(say); if (r.errors.length) say('  the page complained: ' + r.errors.slice(0, 5).join(' | '));
    fs.writeFileSync(path.join(out, name + '-record.json'), JSON.stringify(r)); figures.push({ name, root, done: r.done, areas: r.areas, ...sheet }); if (!r.done || (most !== null && sheet.after > most)) bad = true;
  }
  if (most !== null) say(figures.at(-1).after > most ? `OVER THE MARK: ${figures.at(-1).after} after the picture, ${most} allowed` : 'under the mark');
  fs.writeFileSync(path.join(out, 'kinds.txt'), lines.join('\n') + '\n'); fs.writeFileSync(path.join(out, 'kinds.json'), JSON.stringify(figures, null, 1)); return bad ? 1 : 0;
}
const leftIn = () => [];   // the checkouts are only read, the station is not written
module.exports = { run, leftIn };
