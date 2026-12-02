// proto3.js <copy dir>: EXPERIMENT: a basis memo for the PROBE's road only. document.js: shareBasis(P) gives a frozen piece the knot vector of any earlier shared
// piece with the same length and knots, and channelValue keeps the bases it builds for such a vector by s (bounded); extend.js probePeak shares its piece and the
// piece after. Each anchor once or exit 1
const fs = require('fs'), path = require('path');
const edit = (rel, R) => {
  const f = path.join(process.argv[2], rel);
  let s = fs.readFileSync(f, 'utf8').split(String.fromCharCode(13)).join('');
  for (const [a, b] of R) { const n = s.split(a).length - 1; if (n !== 1) { console.error(`${rel}: anchor found ${n} times: ${a.slice(0, 70)}`); process.exit(1); } s = s.replace(a, () => b); }
  fs.writeFileSync(f, s);
};
edit('src/core/document.js', [
  [`/** Evenly spaced interior knots,`, `const SHARED = new Map(), BASES = new WeakMap();
function shareBasis(P) {
  if (!Object.isFrozen(P) || !Object.isFrozen(P.knots) || KV.has(P)) return;
  const key = P.length + '|' + P.knots.join(','); let U = SHARED.get(key);
  if (!U) { if (SHARED.size >= 16) SHARED.delete(SHARED.keys().next().value); SHARED.set(key, (U = Object.freeze(knotVector(P)))); BASES.set(U, new Map()); }
  KV.set(P, U);
}
function basisAt(U, s) { const m = BASES.get(U); if (!m) return basisN(U, s); let b = m.get(s); if (!b) { if (m.size < 16384) m.set(s, (b = basisN(U, s))); else b = basisN(U, s); } return b; }
/** Evenly spaced interior knots,`],
  [`  const b = basisN(knotVectorOf(P), Math.min(Math.max(s, 0), P.length));
  let v = 0;
  for (let a = 0; a < 4; a++) v += c[b.first + a] * b.N[a];
  return v;`, `  const b = basisAt(knotVectorOf(P), Math.min(Math.max(s, 0), P.length));
  let v = 0;
  for (let a = 0; a < 4; a++) v += c[b.first + a] * b.N[a];
  return v;`],
  [`module.exports = {`, `module.exports = { shareBasis,`],
]);
edit('src/core/extend.js', [
  [`    d = extend(d, { length: AFTER });\n`, `    d = extend(d, { length: AFTER });\n    D.shareBasis(d.pieces[1]); D.shareBasis(d.pieces[2]);\n`],
]);
console.log('probe-only basis memo in', process.argv[2]);
