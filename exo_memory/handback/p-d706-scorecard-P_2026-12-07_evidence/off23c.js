// off23c.js (pane P, D706): where car23c leaves the road, per traversal of rows 150-300 on the line (209 = 1), and car23b's on the same rows.
// Per pass: the first frame from row 150 with fewer than four tyres loaded (its row, 206, slip, km/h); the first with none; the
// largest speed drop over 0.1 s in the next 1 s; and the frames with four tyres again in the 3 s after. Numbers and rows only.
// usage: CAR=1 node off23c.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], CAR = process.env.CAR || '1';
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== CAR) continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), m: g('p209'), r: g('p205'), o: g('p206'), kmh: g('kmh'), slip: Math.abs((((g('hdg') - g('vdir')) + 540) % 360) - 180), ld: [0, 1, 2, 3].filter((k) => g('st' + k) > 0.012).length });
}
const f2 = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
let i = 0, n = 0; const rows = [];
while (i < F.length) {
  if (!(F[i].m === 1 && F[i].r >= 150 && F[i].r < 160 && F[i].ld === 4)) { i++; continue; }
  const t0 = F[i].t; let j = i; while (j < F.length && F[j].t - t0 < 4 && !(F[j].ld < 4 && F[j].r >= 160)) j++;
  if (j >= F.length || F[j].t - t0 >= 4) { i = j; continue; }
  const a = F[j]; let k = j; while (k < F.length && F[k].ld !== 0 && F[k].t - a.t < 1) k++; const z = F[k];
  let drop = 0, dr = null; for (let p = j; p < F.length && F[p].t - a.t < 1.5; p++) { let q = p; while (q < F.length && F[q].t - F[p].t < 0.1) q++; if (q < F.length && F[p].kmh - F[q].kmh > drop) { drop = F[p].kmh - F[q].kmh; dr = F[p]; } }
  let back = 0; for (let p = k; p < F.length && F[p].t - z.t < 3; p++) if (F[p].ld === 4) back++;
  n++; rows.push(a.r);
  console.log(`pass ${n} (t ${t0.toFixed(1)}): first under four tyres at row ${a.r.toFixed(0)}, 206 ${f2(a.o)} m, slip ${a.slip.toFixed(1)} deg, ${a.kmh.toFixed(0)} km/h, ${a.ld} tyres; none at row ${z.r.toFixed(0)} (206 ${f2(z.o)}, slip ${z.slip.toFixed(1)}); largest drop in 0.1 s ${drop.toFixed(0)} km/h at row ${dr ? dr.r.toFixed(0) : '-'}; frames with four tyres in the next 3 s: ${back}`);
  i = k + 1; while (i < F.length && F[i].t - t0 < 8) i++;
}
console.log(`${n} passes; first under four tyres at rows ${Math.min(...rows).toFixed(0)}-${Math.max(...rows).toFixed(0)}`);
