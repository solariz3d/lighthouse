'use strict';
/* memory-held: what one open hub holds in memory, biggest first, and who made it: on the card, in the page, and in the browser's own processes.
 * The page writes its own ledger as things are made (hooks.js). It is read once the hub is whole, and again after the camera has been to each place,
 * so what comes on the way and never goes is seen too. Each reading is taken after two collections: what is left is what somebody keeps. */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { openHub, isHub } = require('../../lib/hubworld.js');
const T = require('../../lib/tree.js');
const { settle, NEAR } = require('../map-stills/run.js');
const { hooks, sum } = require('./hooks.js');

const PLACES = path.join(__dirname, '../map-stills/places.json'), MB = 1048576, mb = (b) => (b / MB).toFixed(1).padStart(8), sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** { page, card, browser }: MB of private memory of the browser's processes, by what they do; read in one look */
async function processes(browser) {
  const cdp = await browser.target().createCDPSession(), { processInfo } = await cdp.send('SystemInfo.getProcessInfo'); await cdp.detach();
  const said = execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', `Get-Process -Id ${processInfo.map((p) => p.id).join(',')} -ErrorAction SilentlyContinue | ForEach-Object { "$($_.Id) $($_.PrivateMemorySize64) $($_.WorkingSet64)" }`], { encoding: 'utf8', windowsHide: true });
  const own = new Map(said.trim().split(/\r?\n/).map((l) => l.trim().split(' ').map(Number)).map(([id, p, w]) => [id, { private: p, working: w }])), out = {};
  for (const p of processInfo) { const k = { renderer: 'page', GPU: 'card', browser: 'browser' }[p.type] || 'other', m = own.get(p.id); if (!m) continue; const x = (out[k] = out[k] || { private: 0, working: 0 }); x.private += m.private; x.working += m.working; }
  return out;
}
async function reading(hub, cdp, name) {
  for (let k = 0; k < 2; k++) { await cdp.send('HeapProfiler.collectGarbage'); await sleep(400); }
  const heap = await cdp.send('Runtime.getHeapUsage'), led = await hub.page.evaluate(() => window.__mem.read());
  return { name, heap: { objects: heap.usedSize, arrays: heap.backingStorageSize || 0 }, processes: await processes(hub.browser), ...led };
}

function text(r, top) {
  const all = (rows) => rows.reduce((a, x) => a + x.bytes, 0), P = r.processes, p = (k) => (P[k] ? mb(P[k].private) : '       ?'), total = Object.values(P).reduce((a, x) => a + x.private, 0), copies = r.page.filter((x) => x.onCard);
  const out = [`## ${r.name}`, `${mb(total)} MB held by the browser: the page ${p('page').trim()}, the card's process ${p('card').trim()}, the rest ${mb(total - (P.page?.private || 0) - (P.card?.private || 0)).trim()}`,
    `${mb(all(r.card))} MB on the card by the page's own asking: pictures ${mb(all(r.card.filter((x) => x.kind === 'picture'))).trim()}, targets ${mb(all(r.card.filter((x) => x.kind === 'target'))).trim()}, buffers ${mb(all(r.card.filter((x) => x.kind === 'buffer'))).trim()}`,
    `${mb(r.heap.arrays)} MB of arrays in the page (${mb(all(r.page)).trim()} named below, of it ${mb(all(copies)).trim()} a second copy of what the card has), and ${mb(r.heap.objects).trim()} MB of objects`];
  const table = (title, rows, key) => { const s = sum(rows, key); out.push('', title); for (const x of s.slice(0, top)) out.push(`${mb(x.bytes)}  ${String(x.n).padStart(5)} x  ${x.k}${x.kept ? `   [page keeps ${mb(x.kept).trim()}]` : ''}${x.onCard ? `   [${mb(x.onCard).trim()} also on the card]` : ''}`); if (s.length > top) out.push(`${mb(s.slice(top).reduce((a, x) => a + x.bytes, 0))}  in ${s.length - top} smaller rows`); };
  table('ON THE CARD, MB, by who made it', r.card, (x) => `${x.kind}: ${x.who}`);
  table('ON THE CARD, MB, by kind and size', r.card.filter((x) => x.kind !== 'buffer'), (x) => `${x.kind}: ${x.what}`);
  table('IN THE PAGE, MB, by who made it', r.page, (x) => `${x.kind}: ${x.who}`);
  return out.join('\n');
}

async function run({ inputs, out, log }) {
  const root = path.resolve(inputs.checkout); if (!isHub(root)) throw T.refuse(root + ' is not a T-180 checkout: no app/home/world there');
  const [w, h] = inputs.window.split('x').map(Number), top = Number(inputs.top), bar = Number(inputs.bar); if (!(w > 0 && h > 0) || !(top > 0) || !(bar >= 0)) throw T.refuse('window is like 1600x900; top and bar are numbers');
  const every = JSON.parse(fs.readFileSync(PLACES, 'utf8')), list = Array.isArray(every) ? every : every.places, asked = T.list(inputs.places);
  const tour = asked.includes('none') ? [] : asked.map((n) => { const p = list.find((x) => x.name === n); if (!p) throw T.refuse(`no place called ${n}: map-stills has them`); return p; });
  if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'memory held ' + path.basename(root));
  const hub = await openHub({ root, ac: inputs['cars-from'], cars: Number(inputs.cars), px: [w, h], scale: Number(inputs.scale), date: inputs.clock, hold: tour.length > 0, inject: `(${hooks})(window);`, patches: fs.existsSync(path.join(root, 'app/home/world/areas/index.js')) ? [NEAR] : [], log });
  const rows = [], late = [];
  try {
    const cdp = await hub.page.createCDPSession(), take = async (name) => { const r = await reading(hub, cdp, name); rows.push(r); fs.writeFileSync(path.join(out, 'memory.json'), JSON.stringify({ settings: inputs, at: new Date().toISOString(), rows }, null, 1)); const t = Object.values(r.processes).reduce((a, x) => a + x.private, 0); log(`${name}: ${mb(t).trim()} MB in all, ${mb(r.card.reduce((a, x) => a + x.bytes, 0)).trim()} on the card, ${mb(r.heap.arrays).trim()} of arrays`); return t; };
    const stood = async (name) => { const l = await settle(hub.page, 60000); if (l) late.push(`${name}: ${l}`); };
    await stood('the hub'); await hub.page.evaluate(() => Promise.all([window.__W.sharpDone, window.__W.looksWarm])); await sleep(1500);
    let most = await take('the hub open and whole');
    for (const p of tour) {
      const v = p.look.map((x, i) => x - p.cam[i]), n = Math.hypot(...v);
      await hub.page.evaluate((F) => { window.__still = F; }, { pose: { pos: p.cam, dir: v.map((x) => x / n), fov: 2 * Math.atan(20.25 / 2 / (p.lens || 24)) * 180 / Math.PI }, ev: 0 });
      await stood(p.name); await sleep(300);
      if (inputs.each === 'yes') most = Math.max(most, await take('at ' + p.name));
    }
    if (tour.length) { await hub.page.evaluate(() => { window.__still = null; }); await sleep(1500); most = Math.max(most, await take('back at the hub, after ' + tour.length + ' places')); }
    const shown = inputs.each === 'yes' ? rows : [rows[0], ...(rows.length > 1 ? [rows.at(-1)] : [])], said = [...new Set(shown)].map((r) => text(r, top)).join('\n\n');
    fs.writeFileSync(path.join(out, 'memory.txt'), said + '\n'); log(said);
    late.forEach((l) => log('FAULT ' + l)); const errors = [...new Set(hub.errors.filter((e) => !/^warn/.test(e)))]; errors.slice(0, 5).forEach((e) => log('FAULT ' + e));
    const over = bar && most / MB > bar; if (over) log(`OVER THE BAR: ${mb(most).trim()} MB, over ${bar}`);
    return errors.length || late.length || over ? 1 : 0;
  } finally { await hub.close(); }
}
module.exports = { run, text, leftIn: () => [] };
