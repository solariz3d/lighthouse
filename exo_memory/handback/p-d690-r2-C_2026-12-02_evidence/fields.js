// D690 R2: what the extra fields of real fast_lane.ai files hold, per group (Kunos ks_*, the builder's own t180b_* exports, other).
// Read-only. Prints counts and ranges only, never a track name or a position. Layout per t180 src/export/ailine.js:7-13 (version 7);
// a grid after hasGrid is allowed and skipped. Run: node fields.js <content/tracks>
'use strict';
const fs = require('fs');
const path = require('path');
const EXTRA = ['speed', 'gas', 'brake', 'latG', 'radius', 'sideLeft', 'sideRight', 'camber', 'direction', 'nx', 'ny', 'nz', 'length', 'fx', 'fy', 'fz', 'tag', 'grade'];
const root = process.argv[2];
const files = [];
(function walk(d, depth) {
  if (depth > 5) return;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, depth + 1); else if (e.name.toLowerCase() === 'fast_lane.ai') files.push(p);
  }
})(root, 0);
const groupOf = (f) => { const t = path.relative(root, f).split(path.sep)[0].toLowerCase(); return t.startsWith('ks_') ? 'kunos' : t.startsWith('t180b') ? 'builder' : 'other'; };
const G = {};
const q = (a, p) => a.length ? a[Math.min(a.length - 1, Math.floor(p * (a.length - 1)))] : NaN;
for (const f of files) {
  const g = G[groupOf(f)] || (G[groupOf(f)] = { files: 0, unread: 0, versions: {}, lapTimeNonZero: 0, sampleNonZero: 0, grid: 0, pts: 0, vals: Object.fromEntries(EXTRA.map((k) => [k, []])), constantGas: 0, zeroBrake: 0, constSpeed: 0 });
  g.files++;
  const b = fs.readFileSync(f);
  if (b.length < 16) { g.unread++; continue; }
  const version = b.readInt32LE(0), n = b.readInt32LE(4), lapTime = b.readInt32LE(8), sample = b.readInt32LE(12);
  g.versions[version] = (g.versions[version] || 0) + 1;
  if (version !== 7 || !(n > 0) || b.length < 16 + n * 20 + 4 + n * 72 + 4) { g.unread++; continue; }
  if (lapTime) g.lapTimeNonZero++;
  if (sample) g.sampleNonZero++;
  let o = 16 + n * 20;
  if (b.readInt32LE(o) !== n) { g.unread++; continue; }
  o += 4;
  const sp = [], ga = [], br = [];
  for (let k = 0; k < n; k++) {
    for (let j = 0; j < 18; j++) { const v = b.readFloatLE(o); o += 4; if (k % 4 === 0) g.vals[EXTRA[j]].push(v); if (j === 0) sp.push(v); if (j === 1) ga.push(v); if (j === 2) br.push(v); }
  }
  if (b.readInt32LE(o) !== 0) g.grid++;
  g.pts += n;
  if (ga.every((v) => v === ga[0])) g.constantGas++;
  if (br.every((v) => v === 0)) g.zeroBrake++;
  if (sp.every((v) => v === sp[0])) g.constSpeed++;
}
for (const [name, g] of Object.entries(G)) {
  console.log(`\n== ${name}: ${g.files} files (${g.unread} not read as version 7), versions ${JSON.stringify(g.versions)}, ${g.pts} points`);
  console.log(`   lapTime != 0 in ${g.lapTimeNonZero}; sampleCount != 0 in ${g.sampleNonZero}; a grid follows in ${g.grid}`);
  console.log(`   one constant speed in ${g.constSpeed} files; one constant gas in ${g.constantGas}; brake all 0 in ${g.zeroBrake}`);
  for (const k of EXTRA) {
    const a = g.vals[k].filter(Number.isFinite).sort((x, y) => x - y);
    if (!a.length) continue;
    const distinct = new Set(a.map((v) => v.toFixed(3))).size;
    console.log(`   ${k.padEnd(10)} min ${q(a, 0).toFixed(3).padStart(10)}  p50 ${q(a, 0.5).toFixed(3).padStart(10)}  max ${q(a, 1).toFixed(3).padStart(12)}  distinct(3dp) ${distinct}`);
  }
}
