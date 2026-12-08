'use strict';
// maprows.js (pane B, D706, the technique spec's step 0 read; p-d706-technique-B section 1): does his lap A (night_optimized 130926,
// 1:28.534) lie on TH's profile rows? Each frame of a lap maps to the nearest profile row (3D) searched in a window after the
// previous row (C's read.js method), global on the first frame and after a miss. Lap B (no_dogbowls 270826-042552, the lap the
// profile was built from) is the control: it must map at well under a metre. Prints counts, metres, rows and seconds only; no
// position. Run from the replay folder: node maprows.js <analyze.js> <TH profile csv> <replay A> <replay B> <sections json>
const fs = require('fs');
const [anaF, profF, repA, repB, secF] = process.argv.slice(2);
const { series } = require(anaF);
const lines = fs.readFileSync(profF, 'utf8').trim().split(/\r?\n/);
const hdr = lines[0].split(',');
const ix = (k) => { const i = hdr.indexOf(k); if (i < 0) throw new Error('profile column missing: ' + k); return i; };
const iS = ix('s_m'), iX = ix('x'), iY = ix('y'), iZ = ix('z'), iA = ix('air');
const P = lines.slice(1).map((l) => l.split(',').map(Number));
const N = P.length;
const sec = JSON.parse(fs.readFileSync(secF, 'utf8')).sections;
const secOf = (r) => { for (const s of sec) { const inS = s[1] <= s[2] ? (r >= s[1] && r < s[2]) : (r >= s[1] || r < s[2]); if (inS) return s[0]; } return '?'; };
const GATE = 5;
function map(file) {
  const S = series(file), L = S.laps[0];
  const out = [];
  let j = -1;
  for (let i = L.from; i < L.to; i++) {
    const o = S.rows[i];
    let best = Infinity, bj = -1;
    const cand = j < 0 ? [...Array(N).keys()] : Array.from({ length: 601 }, (_, k) => ((j - 100 + k) % N + N) % N);
    for (const k of cand) { const r = P[k]; const d = (r[iX] - o.x) ** 2 + (r[iY] - o.y) ** 2 + (r[iZ] - o.z) ** 2; if (d < best) { best = d; bj = k; } }
    const d = Math.sqrt(best);
    if (d > GATE) { out.push({ row: bj, d, ok: false, t: o.t, v: o.v }); j = -1; continue; }
    j = bj;
    out.push({ row: bj, d, ok: true, t: o.t, v: o.v });
  }
  return { out, time: L.time, dt: S.dt };
}
const med = (a) => { if (!a.length) return NaN; const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
const p95 = (a) => { if (!a.length) return NaN; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(0.95 * (b.length - 1))]; };
for (const [name, file] of [['B (no_dogbowls 270826, the profile\'s own lap; control)', repB], ['A (night_optimized 130926, 1:28.534)', repA]]) {
  const { out, time, dt } = map(file);
  const ok = out.filter((f) => f.ok);
  // rows covered and monotone steps
  let back = 0; for (let k = 1; k < ok.length; k++) { const st = ((ok[k].row - ok[k - 1].row) % N + N) % N; if (st > N / 2) back++; }
  const covered = new Set(ok.map((f) => f.row)).size;
  console.log(`lap ${name}: ${time} ms, dt ${dt}, frames ${out.length}, within ${GATE} m ${ok.length} (${(100 * ok.length / out.length).toFixed(1)}%), median ${med(ok.map((f) => f.d)).toFixed(2)} m, p95 ${p95(ok.map((f) => f.d)).toFixed(2)} m; distinct rows ${covered} of ${N}; backward steps ${back}`);
  const by = {};
  for (const f of out) { const s = secOf(f.row); (by[s] = by[s] || { n: 0, ok: 0, d: [], dv: [] }); by[s].n++; if (f.ok) { by[s].ok++; by[s].d.push(f.d); } }
  for (const s of sec) { const b = by[s[0]]; if (!b) { console.log(`   ${s[0].padEnd(18)} no frames`); continue; }
    console.log(`   ${s[0].padEnd(18)} frames ${String(b.n).padStart(5)}, within ${GATE} m ${(100 * b.ok / b.n).toFixed(0).padStart(3)}%, median ${med(b.d).toFixed(2)} m, p95 ${p95(b.d).toFixed(2)} m`); }
}
