// protoC.js <copy dir>: EXPERIMENT (step C, measured before it is built): while the bank probe lays its road (`probing`), fitWithHold keeps its band
// elimination by (the samples it fits at, the free points) and replays it on the next right-hand side: the same multipliers and swaps in the same order, so
// the same control points. Each anchor exactly once or exit 1.
const fs = require('fs'), path = require('path');
const f = path.join(process.argv[2], 'src/core/extend.js'), raw = fs.readFileSync(f, 'utf8'), crlf = raw.includes('\r\n');
let s = raw.split('\r\n').join('\n');
const R = [
  [`  const { S, first, N } = samplesOf(piece, U, L);
  const held = C.map((v, k) => (pinned.has(k) ? v : 0)), col = new Int32Array(n).fill(-1); free.forEach((i, a) => { col[i] = a; });
  // row r of the band holds columns r − BAND .. r + 2·BAND at slot j − r + BAND
  const m = free.length, W = 3 * BAND + 1, A = Array.from({ length: m }, () => new Float64Array(W)), rhs = new Float64Array(m), at = (r, j) => j - r + BAND;
  for (let q = 0; q < S.length; q++) {`, `  const smp = samplesOf(piece, U, L), { S, first, N } = smp;
  const held = C.map((v, k) => (pinned.has(k) ? v : 0)), col = new Int32Array(n).fill(-1); free.forEach((i, a) => { col[i] = a; });
  // row r of the band holds columns r − BAND .. r + 2·BAND at slot j − r + BAND
  const m = free.length, W = 3 * BAND + 1, rhs = new Float64Array(m), at = (r, j) => j - r + BAND;
  let byFree = null, fk = null;
  if (probing) { byFree = FACTORS.get(smp); if (!byFree) FACTORS.set(smp, (byFree = new Map())); fk = free.join(','); const kept = byFree.get(fk);
    if (kept) {
      for (let q = 0; q < S.length; q++) { const f0 = first[q], o = 4 * q; let v = 0; for (let k = 0; k < 4; k++) v += held[f0 + k] * N[o + k]; const rest = f(S[q]) - v; for (let k = 0; k < 4; k++) { const a = col[f0 + k]; if (a < 0) continue; rhs[a] += N[o + k] * rest; } }
      if (kept.singular) return;
      for (const op of kept.ops) { if (op.p !== op.c) [rhs[op.c], rhs[op.p]] = [rhs[op.p], rhs[op.c]]; for (let r = op.c + 1, j = 0; j < op.ks.length; r++, j++) { const k = op.ks[j]; if (k) rhs[r] -= k * rhs[op.c]; } }
      const A = kept.A, x = new Float64Array(m);
      for (let c = m - 1; c >= 0; c--) { let v = rhs[c]; for (let j = c + 1; j <= Math.min(m - 1, c + 2 * BAND); j++) v -= A[c][at(c, j)] * x[j]; x[c] = v / A[c][at(c, c)]; }
      free.forEach((i, a) => { C[i] = Number(x[a].toFixed(dec)) + 0; });
      return;
    } }
  const A = Array.from({ length: m }, () => new Float64Array(W)), ops = byFree ? [] : null;
  for (let q = 0; q < S.length; q++) {`],
  [`    if (p !== c) {   // swap rows c and p, re-slotted: both are zero left of column c and right of c + 2·BAND
      const x = new Float64Array(W), y = new Float64Array(W);
      for (let j = c; j <= right; j++) { x[at(c, j)] = A[p][at(p, j)]; y[at(p, j)] = A[c][at(c, j)]; }
      A[c] = x; A[p] = y; [rhs[c], rhs[p]] = [rhs[p], rhs[c]];
    }
    const piv = A[c][at(c, c)];
    if (!(Math.abs(piv) > 1e-12)) return;   // a singular system: the fit as it was
    for (let r = c + 1; r <= last; r++) { const k = A[r][at(r, c)] / piv; if (k) { for (let j = c; j <= right; j++) A[r][at(r, j)] -= k * A[c][at(c, j)]; rhs[r] -= k * rhs[c]; } }
  }`, `    if (p !== c) {   // swap rows c and p, re-slotted: both are zero left of column c and right of c + 2·BAND
      const x = new Float64Array(W), y = new Float64Array(W);
      for (let j = c; j <= right; j++) { x[at(c, j)] = A[p][at(p, j)]; y[at(p, j)] = A[c][at(c, j)]; }
      A[c] = x; A[p] = y; [rhs[c], rhs[p]] = [rhs[p], rhs[c]];
    }
    const piv = A[c][at(c, c)];
    if (!(Math.abs(piv) > 1e-12)) { if (byFree) byFree.set(fk, { singular: true }); return; }   // a singular system: the fit as it was
    const ks = ops ? new Float64Array(last - c) : null;
    for (let r = c + 1; r <= last; r++) { const k = A[r][at(r, c)] / piv; if (ks) ks[r - c - 1] = k; if (k) { for (let j = c; j <= right; j++) A[r][at(r, j)] -= k * A[c][at(c, j)]; rhs[r] -= k * rhs[c]; } }
    if (ops) ops.push({ c, p, ks });
  }
  if (byFree) byFree.set(fk, { ops, A });`],
  [`function fitWithHold(piece, ch, f, Lt, target, keep = null) {`, `const FACTORS = new WeakMap();
function fitWithHold(piece, ch, f, Lt, target, keep = null) {`],
];
for (const [a, b] of R) { const n = s.split(a).length - 1; if (n !== 1) { console.error(`anchor found ${n} times: ${a.slice(0, 80)}`); process.exit(1); } s = s.replace(a, () => b); }
fs.writeFileSync(f, crlf ? s.split('\n').join('\r\n') : s); console.log('probe fit kept in', f);
