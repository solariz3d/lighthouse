'use strict';
// node whose_sheet.cjs <checkout> <laid map with its meshes in the models> <model.kn5>
// For each paint of the model whose name other models use too: the colours its triangles take from its own sheet, and from the sheet of the first and the last model (load order) that has that name.
const fs = require('node:fs'), path = require('node:path');
const [, , checkout, dir, file] = process.argv, { unpack } = require(path.join(checkout, 'src/export/bc7.js')), { openModel } = require(path.join(checkout, 'src/export/worldcarry.js'));
const ini = fs.readdirSync(dir).filter((f) => /^models.*\.ini$/.test(f)).map((f) => fs.readFileSync(path.join(dir, f), 'latin1')).join('\n');
const order = [...new Set([...ini.matchAll(/^\s*FILE\s*=\s*(\S+\.kn5)/gm)].map((m) => m[1]))].filter((f) => fs.existsSync(path.join(dir, f)));
const picsOf = new Map();
function head(f) {   // the materials of a model and where its pictures lie, without reading its points
  if (picsOf.has(f)) return picsOf.get(f); const fd = fs.openSync(path.join(dir, f), 'r'); let o = 6;
  const take = (n) => { const b = Buffer.alloc(n); let got = 0; while (got < n) { const r = fs.readSync(fd, b, got, n - got, o + got); if (!r) throw new Error(f + ' ends early'); got += r; } o += n; return b; }, i32 = () => take(4).readInt32LE(0), str = () => take(i32()).toString('utf8');
  if (i32() > 5) i32(); const at = new Map(); for (let k = i32(); k > 0; k--) { i32(); const n = str(), size = i32(); at.set(n, [o, size]); o += size; }
  const mats = new Map(); for (let k = i32(); k > 0; k--) { const name = str(); str(); take(6); for (let p = i32(); p > 0; p--) { str(); take(40); } let t = null; for (let s = i32(); s > 0; s--) { const slot = str(); i32(); const n = str(); if (slot === 'txDiffuse') t = n; } mats.set(name, t); }
  fs.closeSync(fd); const got = { at, mats, open: new Map() }; picsOf.set(f, got); return got;
}
function sheet(f, name) {
  const h = head(f), t = h.mats.get(name); if (!t || !h.at.has(t)) return null; if (h.open.has(t)) return h.open.get(t);
  const [o, size] = h.at.get(t), b = Buffer.alloc(size), fd = fs.openSync(path.join(dir, f), 'r'); fs.readSync(fd, b, 0, size, o); fs.closeSync(fd);
  const H = b.readUInt32LE(12), W = b.readUInt32LE(16), dx10 = b.toString('latin1', 84, 88) === 'DX10', fmt = dx10 ? b.readUInt32LE(128) : 0, T = new Uint8Array(64); let s = null;
  if (fmt === 98) { const memo = new Map(); s = (u, v) => { const x = Math.min(W - 1, Math.floor((u - Math.floor(u)) * W)), y = Math.min(H - 1, Math.floor((v - Math.floor(v)) * H)), q = (y >> 2) * (W >> 2) + (x >> 2); if (!memo.has(q)) memo.set(q, Array.from(unpack(b, 148 + 16 * q, T))); const p = 4 * ((y & 3) * 4 + (x & 3)); return memo.get(q).slice(p, p + 3); }; }
  h.open.set(t, s); return s;
}
const b = fs.readFileSync(path.join(dir, file)), model = openModel(b), mine = new Map();
for (const m of model.meshes) { if (!m.shown || !m.drawn) continue; const n = model.materials[m.material]; if (!mine.has(n)) mine.set(n, []); mine.get(n).push(m); }
const users = (n) => order.filter((f) => head(f).mats.has(n));
function colours(meshes, s) {
  const sum = new Map(); let all = 0;
  for (const m of meshes) for (let k = 0; k + 2 < m.corners; k += 3) {
    const c = [0, 1, 2].map((q) => m.pointsAt + 44 * b.readUInt16LE(m.cornersAt + 2 * (k + q))), P = c.map((o) => [0, 4, 8].map((d) => b.readFloatLE(o + d))), a = P[1].map((v, i) => v - P[0][i]), d = P[2].map((v, i) => v - P[0][i]), area = Math.hypot(a[1] * d[2] - a[2] * d[1], a[2] * d[0] - a[0] * d[2], a[0] * d[1] - a[1] * d[0]) / 2;
    const u = c.reduce((t, o) => t + b.readFloatLE(o + 24), 0) / 3, v = c.reduce((t, o) => t + b.readFloatLE(o + 28), 0) / 3, key = s(u, v).map((x) => Math.round(x / 8) * 8).join(','); sum.set(key, (sum.get(key) || 0) + area); all += area; }
  return [...sum].sort((p, q) => q[1] - p[1]).slice(0, 4).map(([k, v]) => `${k} (${Math.round(100 * v / all)}%)`).join('  ');
}
console.log(`== ${file}; ${order.length} models in load order`);
for (const [n, meshes] of mine) {
  const with_ = users(n); if (with_.length < 2) continue; const own = sheet(file, n), first = with_[0], last = with_[with_.length - 1]; if (!own) { console.log(`${n}: its sheet is no BC7, left out`); continue; }
  console.log(`${n}: ${meshes.length} meshes, ${with_.length} models have the name`); console.log(`   own            ${colours(meshes, own)}`);
  for (const [w, f] of [['first', first], ['last', last]]) { const s = f === file ? null : sheet(f, n); console.log(`   ${w.padEnd(5)} ${f}: ${f === file ? 'itself' : s ? colours(meshes, s) : 'no BC7 sheet'}`); }
}
