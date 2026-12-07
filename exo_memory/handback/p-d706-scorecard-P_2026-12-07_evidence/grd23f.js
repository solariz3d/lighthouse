// grd23f.js (pane P, D706): car 1's ground and contact columns by row (A-B), medians and counts over traversals; numbers only.
'use strict';
const fs = require('fs'), path = require('path'); const [dir] = process.argv.slice(2), A = +(process.env.A || 195), B = +(process.env.B || 216);
let ix = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] === 'E' && /car=1|\t1\t/.test(l) && /coll/i.test(l)) F.push({ ev: l.slice(0, 120) });
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => c[ix[k]];
  F.push({ t: +g('t'), r: +g('p205'), ground: g('ground'), coll: g('coll'), wout: g('wout'), lk: [0, 1, 2, 3].map((k) => g('lk' + k)).join('/'), st: [0, 1, 2, 3].map((k) => (+g('st' + k)).toFixed(2)).join('/') });
}
const ev = F.filter((q) => q.ev); console.log(`E lines with coll for car 1: ${ev.length}`);
const by = new Map(); for (const q of F) if (!q.ev && q.r >= A && q.r <= B + 0.5) { const R = Math.round(q.r); if (!by.has(R)) by.set(R, []); by.get(R).push(q); }
for (const [R, qs] of [...by.entries()].sort((a, b) => a[0] - b[0])) { const cnt = (k) => { const m = new Map(); qs.forEach((q) => m.set(q[k], (m.get(q[k]) || 0) + 1)); return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([v, n]) => v + 'x' + n).join(' '); };
  console.log(`${R}: frames ${qs.length}; ground ${cnt('ground')}; coll ${cnt('coll')}; wout ${cnt('wout')}; lk ${cnt('lk')}; st (FL/FR/RL/RR) ${cnt('st')}`); }
