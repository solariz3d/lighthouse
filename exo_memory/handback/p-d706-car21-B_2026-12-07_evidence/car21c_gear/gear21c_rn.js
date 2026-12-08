// node gear21c_rn.js <rec dir>: the AI car's rows in record gear <= 0 or engaged != requested-1, grouped into spells (no positions)
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const files = fs.readdirSync(dir).filter(f => /^rec_\d+\.tsv$/.test(f)).sort();
let cols = null; const S = [];
for (const f of files) for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const p = line.split('\t');
  if (p[0] === 'H' && p[1] === 'cols_S') cols = p[2].split(',');
  else if (p[0] === 'S' && cols && p[2] === '1') { const o = {}; cols.forEach((c, j) => o[c] = +p[j + 1]); S.push(o); }
}
const tag = o => o.gear <= 0 ? 'gear' + o.gear + ' req' + o.p220 : (o.p220 > 0 && o.gear !== o.p220 - 1 ? 'rec' + o.gear + '!=req' + o.p220 : null);
let cur = null;
const flush = () => cur && process.stdout.write(`${cur.k}: t ${cur.t0.toFixed(2)}-${cur.t1.toFixed(2)} (${cur.n} rows) arm ${cur.arm} rows ${cur.r0}-${cur.r1} kmh ${cur.v0.toFixed(1)}-${cur.v1.toFixed(1)} gas ${cur.g0.toFixed(2)}-${cur.g1.toFixed(2)} ground ${cur.gr}\n`);
for (const o of S) {
  const k = tag(o);
  if (k && cur && cur.k === k && o.t - cur.t1 < 0.5) { cur.t1 = o.t; cur.n++; cur.r1 = o.p205; cur.v1 = o.kmh; cur.g1 = o.gas; continue; }
  flush(); cur = k ? { k, t0: o.t, t1: o.t, n: 1, arm: o.p217, r0: o.p205, r1: o.p205, v0: o.kmh, v1: o.kmh, g0: o.gas, g1: o.gas, gr: o.ground } : null;
}
flush();
process.stdout.write('last AI row t ' + S[S.length - 1].t + '\n');
