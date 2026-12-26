'use strict';
/* same-shapes: IS THE WORLD THE SAME, CORNER BY CORNER, AT THE NEXT OPENING? The hub is opened again and again in one browser folder at one address, so a later opening finds what an earlier one
 * kept. Each time every place and its close version is waited for, and every mesh is told by name with a digest of its corners, its list of triangles and its copies. compare.js sets them side by side. */
const fs = require('fs');
const path = require('path');
const { openHub, isHub } = require('../../lib/hubworld.js');
const T = require('../../lib/tree.js');
const { compare } = require('./compare.js');

// in the page: every mesh under the scene -> [path of names, corners, digest]; and what the browser holds in the store
function told(skip) {
  const words = (a) => (a.byteOffset % 4 || a.byteLength % 4 ? new Uint8Array(a.buffer, a.byteOffset, a.byteLength) : new Uint32Array(a.buffer, a.byteOffset, a.byteLength / 4)), hash = (h, a) => { const w = words(a); h = Math.imul(h ^ w.length, 16777619); for (let i = 0; i < w.length; i++) { h = Math.imul(h ^ w[i], 16777619); h ^= h >>> 13; } return h; };
  const out = [], no = new RegExp(skip || '^$'), arr = (a) => (a.isInterleavedBufferAttribute ? a.data.array : a.array);
  window.__W.scene.traverse((o) => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; const names = []; for (let p = o; p; p = p.parent) if (p.name) names.unshift(p.name); const at = names.join('/'); if (no.test(at)) return;
    const g = o.geometry; let h = 0, gone = false; for (const k of Object.keys(g.attributes).sort()) { const a = arr(g.attributes[k]); if (!a || !a.length) { gone = true; continue; } for (const c of k) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = hash(h, a); } if (g.index && g.index.array) h = hash(h, g.index.array); if (o.isInstancedMesh) h = hash(h, o.instanceMatrix.array);
    out.push([at, g.attributes.position.count, (h >>> 0).toString(36) + (gone ? ' (let go)' : '')]); });
  return out;
}
const kept = async () => { try { const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('kept-world'); const out = []; for await (const [n, h] of d.entries()) out.push([n, (await h.getFile()).size]); return out; } catch (e) { return []; } };

async function run({ inputs, out, log }) {
  const roots = String(inputs.checkouts).split(',').map((s) => path.resolve(s.trim())); for (const r of roots) if (!isHub(r)) throw T.refuse(r + ' is not a T-180 checkout');
  const order = roots.length > 1 ? roots : Array(Math.max(2, Number(inputs.times))).fill(roots[0]), px = inputs.window.split('x').map(Number), folder = path.join(out, 'browser'), all = [], lines = [], say = (s) => { lines.push(s); log(s); }; let port = 0, bad = false;
  fs.rmSync(folder, { recursive: true, force: true });
  try { for (const [i, root] of order.entries()) {
    const hub = await openHub({ root, port, cars: 1, px, date: inputs.clock, still: false, flags: ['--user-data-dir=' + folder] });
    try { port = hub.port;
      const near = await hub.page.evaluate(async (limit) => { const D = window.__desert.areas, end = performance.now() + limit, nap = (ms) => new Promise((r) => setTimeout(r, ms)); await D.settled(); const names = [...Object.keys(D.info().areas), ...Object.keys((D.stops && D.stops() || { areas: {} }).areas)]; let left = names;
        while (left.length && performance.now() < end) { left = left.filter((n) => D.near(n, true) === false); await nap(300); } await D.settled(); await nap(3000); return { names: names.length, left, failed: D.info().failed }; }, Number(inputs.limit) * 1000);
      const size = await hub.page.evaluate(`window.__told = JSON.stringify((${told})(${JSON.stringify(inputs.skip)})); window.__told.length`); let s = ''; for (let k = 0; k < size; k += 8e6) s += await hub.page.evaluate((a, b) => window.__told.slice(a, b), k, k + 8e6);
      const shapes = JSON.parse(s), store = await hub.page.evaluate(kept), errors = hub.errors.filter((e) => !/^warn|403|not a file of the cars/.test(e)); all.push({ name: `${path.basename(root)} opening ${i + 1}`, shapes });
      say(`${path.basename(root)}, opening ${i + 1}: ${near.names} places, ${shapes.length} meshes, ${(shapes.reduce((q, x) => q + x[1], 0) / 1e6).toFixed(1)} million corners; the store ${(store.reduce((q, x) => q + x[1], 0) / 1e6).toFixed(0)} MB in ${store.length} files`);
      if (near.left.length) say(`  no close version in time: ${near.left.join(', ')}`); for (const [n, w] of Object.entries(near.failed)) { bad = true; say(`  LEFT OUT ${n}: ${w}`); } for (const e of errors.slice(0, 5)) { bad = true; say('  FAULT ' + e.slice(0, 300)); }
      if (i === order.length - 1) for (const [n, b] of store.sort((a, b) => b[1] - a[1]).slice(0, 12)) say(`  ${(b / 1e6).toFixed(1).padStart(7)} MB  ${n}`);
    } finally { await hub.close(); } }
  } finally { fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); }
  for (let i = 1; i < all.length; i++) { const c = compare(all[0].shapes, all[i].shapes); say(`${all[i].name} against ${all[0].name}: ${c.same} meshes the same, ${c.other.length} differ, ${c.only.length} in one of them alone`); for (const x of [...c.other, ...c.only].slice(0, Number(inputs.top))) say('  ' + x); if (c.other.length || c.only.length) bad = true; }
  fs.writeFileSync(path.join(out, 'shapes.txt'), lines.join('\n') + '\n'); return bad ? 1 : 0;
}
const leftIn = () => [];   // the checkouts are only read, the station is not written
module.exports = { run, leftIn };
