// slipr (scratch): per 10 rows, median slip ratio per wheel (sr0-3) and gear, car 1, in a time window
const fs = require('fs'), path = require('path'); const [dir, t0, t1, r0, r1] = process.argv.slice(2); let ix = null; const B = new Map();
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) { const c = l.split('\t');
  if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]]; const t = g('t'), r = g('p205'); if (t < +t0 || t > +t1 || r < +r0 || r >= +r1) continue;
  const k = Math.floor(r / 10) * 10; if (!B.has(k)) B.set(k, []); B.get(k).push([0, 1, 2, 3].map((i) => g('sr' + i)).concat([g('gear'), g('gas'), g('brake')])); }
const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
for (const k of [...B.keys()].sort((a, b) => a - b)) { const a = B.get(k); console.log(`${k}-${k + 9}: sr F ${med(a.map((x) => x[0])).toFixed(3)} ${med(a.map((x) => x[1])).toFixed(3)} R ${med(a.map((x) => x[2])).toFixed(3)} ${med(a.map((x) => x[3])).toFixed(3)}; gear ${med(a.map((x) => x[4]))}; gas ${med(a.map((x) => x[5])).toFixed(2)} brake ${med(a.map((x) => x[6])).toFixed(2)}`); }
