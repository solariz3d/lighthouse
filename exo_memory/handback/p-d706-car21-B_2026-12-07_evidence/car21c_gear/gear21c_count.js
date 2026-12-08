// node gear21c_count.js <rec dir> <car data dir>: car21c's gear read in counts and ratios only (no positions, no his values)
const fs = require('fs'), path = require('path');
const [dir, data] = [process.argv[2], process.argv[3]];
const files = fs.readdirSync(dir).filter(f => /^rec_\d+\.tsv$/.test(f)).sort();
let cols = null; const S = [];
for (const f of files) for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const p = line.split('\t');
  if (p[0] === 'H' && p[1] === 'cols_S') cols = p[2].split(',');
  else if (p[0] === 'S' && cols && p[2] === '1') { const o = {}; cols.forEach((c, j) => o[c] = +p[j + 1]); S.push(o); }
}
const ARM = { 1: 'v3g', 2: 'v3', 3: 'gear', 4: 'ped', 5: 'c21' };
const onGround = o => o.ground >= 0 && o.ground < 0.5;
const out = (...a) => process.stdout.write(a.join(' ') + '\n');
out('AI car S rows', S.length);
// A: requested against engaged
for (const a of [1, 3]) {
  const req = S.filter(o => o.p217 === a && o.p220 > 0);
  const match = req.filter(o => o.gear === o.p220 - 1).length;
  const rn = S.filter(o => o.p217 === a && o.gear <= 0).length;
  const byReq = {};
  for (const o of req) { const k = 'idx' + o.p220 + '->rec' + o.gear; byReq[k] = (byReq[k] || 0) + 1; }
  out(`A ${ARM[a]}: rows with a requested gear ${req.length}; engaged = requested-1 (record) ${match}; record gear <= 0 (reverse/neutral) ${rn};`, JSON.stringify(byReq));
}
for (const a of [2, 4, 5]) out(`A ${ARM[a]}: record gear values`, JSON.stringify(S.filter(o => o.p217 === a).reduce((m, o) => (m[o.gear] = (m[o.gear] || 0) + 1, m), {})));
// D: edit d's factor (219) by the car's speed on rows with a requested gear, ground only
for (const [lo, hi] of [[0, 60], [60, 150], [150, 1e9]]) {
  const r = S.filter(o => (o.p217 === 1 || o.p217 === 3) && o.p220 > 0 && onGround(o) && o.kmh >= lo && o.kmh < hi).map(o => o.p219).sort((x, y) => x - y);
  if (r.length) out(`D factor 219, ground, ${lo}-${hi === 1e9 ? 'up' : hi} km/h: n ${r.length}, median ${r[r.length >> 1].toFixed(2)}, min ${r[0].toFixed(2)}, max ${r[r.length - 1].toFixed(2)}`);
}
// B: rpm over the wheels' own speed on ped and c21 (ground, wheels over 5 rad/s): one overall ratio on every row = one gear
for (const a of [4, 5, 1]) {
  const q = S.filter(o => o.p217 === a && onGround(o)).map(o => ({ w: (o.wv0 + o.wv1 + o.wv2 + o.wv3) / 4, rpm: o.rpm, g: o.gear }))
    .filter(x => x.w > 5 && x.rpm > 0).map(x => x.rpm / (x.w * 60 / (2 * Math.PI)));
  q.sort((x, y) => x - y);
  if (!q.length) { out(`B ${ARM[a]}: no rows`); continue; }
  const med = q[q.length >> 1], pct = v => (100 * v / med).toFixed(2) + '%';
  out(`B ${ARM[a]}: rpm/(wheel rpm) over ${q.length} ground rows: p1 ${pct(q[Math.floor(q.length * 0.01)])}, p99 ${pct(q[Math.floor(q.length * 0.99)])} of its median`);
}
// C: his gear by row, from his table in the car's data (shares only)
const COLS_LINE = fs.readFileSync(path.join(data, 't180_tech_ref.txt'), 'utf8').split(/\r?\n/);
let header = false; const g = {}; let n = 0;
for (const line of COLS_LINE) {
  if (!header) { if (/^#?\s*cols?\b/i.test(line) || /^i\b|^row\b/.test(line)) header = true; continue; }
  const c = line.trim().split(/[\s,]+/).map(Number);
  if (c.length >= 6 && c[4] >= 1 && c[4] <= 6) { g[c[4]] = (g[c[4]] || 0) + 1; n++; }
}
out('C his gear by row (share of', n, 'rows):', Object.keys(g).map(k => k + ': ' + (100 * g[k] / n).toFixed(1) + '%').join(', '));
