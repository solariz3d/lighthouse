// proto2.js <copy dir>: EXPERIMENT (unbounded, not for the branch): frozen pieces with the same knots share one knot vector, and channelValue keeps each basis it built
// by (knot vector, s). An upper bound on what a basis memo saves; each anchor once or exit 1
const fs = require('fs'), path = require('path');
const f = path.join(process.argv[2], 'src/core/document.js');
let s = fs.readFileSync(f, 'utf8').split(String.fromCharCode(13)).join('');
const R = [
  [`  let k = KV.get(P); if (!k) KV.set(P, k = Object.freeze(knotVector(P)));
  return k;
}`, `  let k = KV.get(P);
  if (!k) { const key = P.length + '|' + P.knots.join(','); k = KVI.get(key); if (!k) KVI.set(key, k = Object.freeze(knotVector(P))); KV.set(P, k); }
  return k;
}
const KVI = new Map(), BM = new WeakMap();
function basisAt(U, s) { if (!Object.isFrozen(U)) return basisN(U, s); let m = BM.get(U); if (!m) BM.set(U, m = new Map()); let b = m.get(s); if (!b) m.set(s, b = basisN(U, s)); return b; }`],
  [`  const b = basisN(knotVectorOf(P), Math.min(Math.max(s, 0), P.length));
  let v = 0;
  for (let a = 0; a < 4; a++) v += c[b.first + a] * b.N[a];
  return v;`, `  const b = basisAt(knotVectorOf(P), Math.min(Math.max(s, 0), P.length));
  let v = 0;
  for (let a = 0; a < 4; a++) v += c[b.first + a] * b.N[a];
  return v;`],
];
for (const [a, b] of R) { const n = s.split(a).length - 1; if (n !== 1) { console.error(`anchor found ${n} times: ${a.slice(0, 70)}`); process.exit(1); } s = s.replace(a, () => b); }
fs.writeFileSync(f, s); console.log('basis memo in', f);
