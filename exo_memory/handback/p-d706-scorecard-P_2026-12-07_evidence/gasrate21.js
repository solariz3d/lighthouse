// gasrate21.js (pane P, D706): how the gas the car gets (the record's gas, AC's car.gas) follows the gas car21 asks (201), on the
// timed laps (car 1, mode 1): the median rate of change of the gas got (per second, over +-0.05 s) while it is rising toward an ask of
// 0.95 or more from under 0.9, and while it is falling toward an ask of 0.05 or less from over 0.1. Numbers only.
// usage: node gasrate21.js <rec dir>
'use strict';
const fs = require('fs'), path = require('path');
const [dir] = process.argv.slice(2);
let ix = null, ixE = null; const F = [], L = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
  if (c[0] === 'E' && ixE && c[ixE.car] === '1' && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); if (m) L.push({ lap: +m[1], ms: +m[2], t1: +c[ixE.t] }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
  F.push({ t: g('t'), m: g('p209'), ga: g('p201'), gas: g('gas') });
}
F.sort((a, b) => a.t - b.t);
const timed = L.filter((p) => p.lap >= 2).map((p) => [p.t1 - p.ms / 1000, p.t1]);
const inLap = (t) => timed.some(([a, b]) => t >= a && t < b);
const up = [], dn = [], rise = [];
for (let i = 1; i < F.length - 1; i++) { const q = F[i]; if (!inLap(q.t) || q.m !== 1) continue;
  let a = i; while (a > 0 && q.t - F[a - 1].t <= 0.05) a--; let b = i; while (b < F.length - 1 && F[b + 1].t - q.t <= 0.05) b++;
  const dt = F[b].t - F[a].t; if (!(dt > 0.05)) continue; const r = (F[b].gas - F[a].gas) / dt;
  if (q.ga >= 0.95 && q.gas < 0.9) up.push(r); if (q.ga <= 0.05 && q.gas > 0.1) dn.push(r);
 }
const med = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
console.log(`rising (asked 0.95+, got under 0.9): ${up.length} frames; the gas got rises at a median ${med(up).toFixed(2)} /s (10th-90th ${pct(up, 0.1).toFixed(2)} to ${pct(up, 0.9).toFixed(2)})`);
console.log(`falling (asked 0.05 or less, got over 0.1): ${dn.length} frames; it falls at a median ${med(dn).toFixed(2)} /s (10th-90th ${pct(dn, 0.1).toFixed(2)} to ${pct(dn, 0.9).toFixed(2)})`);
