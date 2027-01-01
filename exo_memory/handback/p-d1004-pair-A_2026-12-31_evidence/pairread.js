'use strict';
// pairread.js <run folder> [every s]: two cars of a drive by time: row on the line, m left of it, km/h, foot; how far apart along and across; the touches; the falls
const fs = require('fs'), path = require('path'), run = process.argv[2], every = +(process.argv[3] || 5);
const L = fs.readFileSync('Z:/consonance/e-d1003/five/fast2/line/t180_profile_thunderhead_raceway__no_dogbowls.csv', 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(',').map(Number)), U = [];
for (const l of fs.readFileSync('Z:/consonance/e-d1003/five/fast2/line/t180_up_thunderhead_raceway__no_dogbowls.csv', 'utf8').split(/\r?\n/)) { const c = l.split(',').map(Number); if (c.length === 4) U[c[0] - 1] = c.slice(1); }
const n = L.length, last = {};
const place = (car, p) => { let b = 1e9, at = 0; const look = (i) => { i = (i + n) % n; const d = Math.hypot(L[i][1] - p[0], L[i][2] - p[1], L[i][3] - p[2]); if (d < b) { b = d; at = i; } };
  if (last[car] !== undefined) for (let k = -30; k < 90; k++) look(last[car] + k); if (b > 40) { b = 1e9; for (let i = 0; i < n; i++) look(i); } last[car] = at;
  const a = L[(at - 1 + n) % n], c = L[(at + 1) % n], t = [1, 2, 3].map((i) => c[i] - a[i]), h = Math.hypot(...t), u = U[at] || [0, 1, 0]; const f = t.map((x) => x / h), s = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], w = [0, 1, 2].map((i) => p[i] - L[at][i + 1]);
  return { row: at + w.reduce((x, v, i) => x + v * f[i], 0), off: w.reduce((x, v, i) => x + v * s[i], 0) }; };
let cs, ce; const S = {}, E = []; const rec = path.join(run, 'rec');
for (const f of fs.readdirSync(rec).sort()) for (const l of fs.readFileSync(path.join(rec, f), 'utf8').split('\n')) { const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') cs = c[2].trim().split(','); else if (c[0] === 'H' && c[1] === 'cols_E') ce = c[2].trim().split(',');
  else if ((c[0] === 'S' || c[0] === 'A') && cs) { const o = {}; for (const k of ['t', 'car', 'x', 'y', 'z', 'kmh', 'gas', 'brake']) o[k] = +c[1 + cs.indexOf(k)]; if (o.car > 0) (S[o.car] = S[o.car] || []).push(o); }
  else if (c[0] === 'E' && ce) { const o = {}; ce.forEach((k, i) => { o[k] = c[1 + i]; }); E.push(o); } }
for (const k of Object.keys(S)) { S[k].sort((a, b) => a.t - b.t); console.log(`car ${k}: ${S[k].length} looks, ${S[k][0].t.toFixed(1)} to ${S[k].at(-1).t.toFixed(1)} s`); }
const at = (car, t) => { const a = S[car]; let lo = 0, hi = a.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m].t >= t) hi = m; else lo = m + 1; } return a[lo]; };
if (!S[1] || !S[2]) { console.log('no two cars in this record'); process.exit(1); }
const go = Math.min(...Object.values(S).map((a) => (a.find((x) => x.kmh > 10) || a[0]).t)), end = Math.min(...Object.values(S).map((a) => a.at(-1).t)); let on = 0, near = 0, next = go; const least = [];
console.log('t | row1 off1 kmh1 gas brake | row2 off2 kmh2 gas brake | 2 is ahead by, left by');
for (let t = go; t < end; t += 0.05) { const a = at(1, t), b = at(2, t), p = place(1, [a.x, a.y, a.z]), q = place(2, [b.x, b.y, b.z]); let ds = q.row - p.row; if (ds > n / 2) ds -= n; if (ds < -n / 2) ds += n; const left = q.off - p.off;
  if (Math.abs(ds) < 9) { near += 0.05; least.push(Math.abs(left)); } if (t >= next) { next += every; const g = (o, r) => `${r.row.toFixed(0)} ${r.off.toFixed(1)} ${o.kmh.toFixed(0)} ${o.gas.toFixed(1)} ${o.brake.toFixed(1)}`; console.log(`${(t - go).toFixed(1)} | ${g(a, p)} | ${g(b, q)} | ${ds.toFixed(1)} ${left.toFixed(1)}`); } }
least.sort((a, b) => a - b); console.log(`within 9 m of each other ${near.toFixed(1)} s; side to side then, middle ${(least[least.length >> 1] || 0).toFixed(1)} m`);
const hits = E.filter((e) => /coll/i.test(e.kind)); const by = {}; for (const h of hits) { const k = `car ${h.car} ${String(h.info || '').replace(/[-\d.]+/g, '#').slice(0, 60)}`; (by[k] = by[k] || []).push(+h.t - go); }
for (const [k, t] of Object.entries(by)) console.log(`${k}: ${t.length}, at ${t.slice(0, 25).map((x) => x.toFixed(1)).join(' ')}`);
for (const e of E.filter((x) => !/coll/i.test(x.kind)).slice(0, 40)) console.log(`${(+e.t - go).toFixed(1)} car ${e.car} ${e.kind} ${String(e.info || '').trim().slice(0, 110)}`);
if (hits[0]) console.log('a touch as written: ' + JSON.stringify(hits[0]).slice(0, 300));
