'use strict';
/* With memory yes: what one open hub holds, biggest first, and who made it: on the card, in the page, and in the browser's own processes.
 * The page writes its own ledger as things are made (memoryhooks.js). It is read once the hub is whole, and again after the camera has been to each of
 * memory-places, so what comes on the way and never goes is seen too. Each reading is taken after two collections: what is left is what somebody keeps.
 * No frame is timed, and the ledger slows the page: it takes an ordinary slot and never the quiet hold. */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { openHub } = require('../../lib/hubworld.js');
const T = require('../../lib/tree.js');
const { settle, NEAR } = require('../map-stills/run.js');
const { hooks, sum } = require('./memoryhooks.js');

const PLACES = path.join(__dirname, '../map-stills/places.json'), MB = 1048576, SETTLE = 150 /* s, or settle-seconds where that is longer */, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mb = (b) => (b / MB).toFixed(1).padStart(8), num = (b) => mb(b).trim(), all = (rows) => rows.reduce((a, x) => a + x.bytes, 0), whole = (r) => Object.values(r.processes).reduce((a, x) => a + x.private, 0);

/** { page, card, browser, other }: the private memory of the browser's processes, by what they do; read in one look */
async function processes(browser) {
  const cdp = await browser.target().createCDPSession(), { processInfo } = await cdp.send('SystemInfo.getProcessInfo'); await cdp.detach();
  const said = execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', `Get-Process -Id ${processInfo.map((p) => p.id).join(',')} -ErrorAction SilentlyContinue | ForEach-Object { "$($_.Id) $($_.PrivateMemorySize64) $($_.WorkingSet64)" }`], { encoding: 'utf8', windowsHide: true });
  const own = new Map(said.trim().split(/\r?\n/).map((l) => l.trim().split(' ').map(Number)).map(([id, p, w]) => [id, { private: p, working: w }])), out = {};
  for (const p of processInfo) { const k = { renderer: 'page', GPU: 'card', browser: 'browser' }[p.type] || 'other', m = own.get(p.id); if (!m) continue; const x = (out[k] = out[k] || { private: 0, working: 0 }); x.private += m.private; x.working += m.working; }
  return out;
}
async function reading(hub, cdp, name) {
  for (let k = 0; k < 2; k++) { await cdp.send('HeapProfiler.collectGarbage'); await sleep(400); }
  const heap = await cdp.send('Runtime.getHeapUsage'), led = await hub.page.evaluate(() => ({ ...window.__mem.read(), own: window.__W.memory ? window.__W.memory() : null }));
  return { name, heap: { objects: heap.usedSize, arrays: heap.backingStorageSize || 0 }, processes: await processes(hub.browser), ...led };
}

function text(r, top) {
  const P = r.processes, p = (k) => (P[k] ? num(P[k].private) : '?'), of = (kind) => num(all(r.card.filter((x) => x.kind === kind))), copies = r.page.filter((x) => x.onCard), small = r.card.filter((x) => x.kind === 'buffer' && x.bytes <= 4096);
  const out = [`## ${r.name}`, `${mb(whole(r))} MB held by the browser: the page ${p('page')}, the card's process ${p('card')}`,
    `${mb(all(r.card))} MB on the card by the page's own asking: pictures ${of('picture')}, targets ${of('target')}, buffers ${of('buffer')}; ${r.card.length} things, ${small.length} of them buffers of 4 KB or less (${num(all(small))} MB)`,
    `${mb(r.heap.arrays)} MB of arrays in the page (${num(all(r.page))} named below, of it ${num(all(copies))} a second copy of what the card has), and ${num(r.heap.objects)} MB of objects`];
  if (r.made && Object.keys(r.made).length) out.push(`          made since the opening: ${Object.entries(r.made).map(([k, n]) => `${n} ${k.slice(6)}`).join(', ')}`);
  if (r.own) out.push(`          the hub's own word: ${JSON.stringify(r.own)}`);
  const table = (title, rows, key) => { const s = sum(rows, key); out.push('', title); for (const x of s.slice(0, top)) out.push(`${mb(x.bytes)}  ${String(x.n).padStart(5)} x  ${x.k}${x.kept ? `   [page keeps ${num(x.kept)}]` : ''}${x.onCard ? `   [${num(x.onCard)} also on the card]` : ''}`); if (s.length > top) out.push(`${mb(all(s.slice(top)))}  in ${s.length - top} smaller rows`); };
  table('ON THE CARD, MB, by who made it', r.card, (x) => `${x.kind}: ${x.who}`);
  table('ON THE CARD, MB, by kind and size', r.card.filter((x) => x.kind !== 'buffer'), (x) => `${x.kind}: ${x.what}`);
  table('IN THE PAGE, MB, by who made it', r.page, (x) => `${x.kind}: ${x.who}`);
  return out.join('\n');
}

function asked(inputs) {
  const top = Number(inputs['memory-top']), bar = Number(inputs['memory-bar']), least = Number(inputs['memory-least'] ?? 16); if (!(top > 0) || !(bar >= 0) || !(least > 0)) throw T.refuse('memory-top, memory-bar and memory-least are numbers');
  const every = JSON.parse(fs.readFileSync(PLACES, 'utf8')), list = Array.isArray(every) ? every : every.places, names = T.list(inputs['memory-places']);
  return { top, bar, least, each: inputs['memory-each'] === 'yes', tour: names.includes('none') ? [] : names.map((n) => { const p = list.find((x) => x.name === n); if (!p) throw T.refuse(`no place called ${n}: map-stills has them`); return p; }) };
}

/** One checkout read. Writes <name>.json and <name>.txt, says the first and the last reading, and gives back 1 when the bar is passed or the page complained */
async function memory(root, { inputs, out, log, name = 'memory' }) {
  const { top, bar, least, each, tour } = asked(inputs), [w, h] = inputs.window.split('x').map(Number), rows = [], late = [];
  if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'memory held ' + path.basename(root));
  const hub = await openHub({ root, ac: inputs['cars-from'], cars: Number(inputs.cars), px: [w, h], scale: Number(inputs.scale), date: inputs.clock === 'now' ? '' : inputs.clock, hold: tour.length > 0, inject: `(${hooks})(window, ${1024 * least});`, patches: fs.existsSync(path.join(root, 'app/home/world/areas/index.js')) ? [NEAR] : [], log });
  try {
    const cdp = await hub.page.createCDPSession(), stood = async (at) => { const l = await settle(hub.page, 1000 * Math.max(SETTLE, Number(inputs['settle-seconds']) || 0), inputs['by-hub'] === 'yes'); if (l) late.push(`${at}: ${l}`); };
    const take = async (at) => { const r = await reading(hub, cdp, at); rows.push(r); fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ settings: inputs, checkout: root, at: new Date().toISOString(), rows }, null, 1)); log(`${at}: ${num(whole(r))} MB in all, ${num(all(r.card))} on the card in ${r.card.length} things, ${num(r.heap.arrays)} of arrays`); };
    await stood('the hub'); await hub.page.evaluate(() => Promise.all([window.__W.sharpDone, window.__W.looksWarm])); await sleep(5000);
    await take(inputs['by-hub'] === 'yes' ? 'the hub open, with the places it loads by itself' : 'the hub open and whole');
    for (const p of tour) {
      const v = p.look.map((x, i) => x - p.cam[i]), n = Math.hypot(...v);
      await hub.page.evaluate((F) => { window.__still = F; }, { pose: { pos: p.cam, dir: v.map((x) => x / n), fov: 2 * Math.atan(20.25 / 2 / (p.lens || 24)) * 180 / Math.PI }, ev: 0 });
      await stood(p.name); await sleep(300); if (each) await take('at ' + p.name);
    }
    if (tour.length) { await hub.page.evaluate(() => { window.__still = null; }); await sleep(5000); await take(`back at the hub, after ${tour.length} places`); }
    const said = (each ? rows : [...new Set([rows[0], rows.at(-1)])]).map((r) => text(r, top)).join('\n\n');
    fs.writeFileSync(path.join(out, name + '.txt'), said + '\n'); log(said);
    late.forEach((l) => log('FAULT ' + l)); const errors = [...new Set(hub.errors.filter((e) => !/^warn/.test(e)))]; errors.slice(0, 5).forEach((e) => log('FAULT ' + e));
    const most = Math.max(...rows.map(whole)), over = bar && most / MB > bar; if (over) log(`OVER THE BAR: ${num(most)} MB, over ${bar}`);
    return errors.length || late.length || over ? 1 : 0;
  } finally { await hub.close(); }
}
module.exports = { memory, asked, text };
