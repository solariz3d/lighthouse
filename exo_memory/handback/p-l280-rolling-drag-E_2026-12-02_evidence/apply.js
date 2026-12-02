// apply.js <tree>: steps A and B into a tree's src/core (CRLF kept as found); each anchor exactly once or exit 1, nothing written then
const fs = require('fs'), path = require('path');
const T = process.argv[2], plan = [];
const edit = (rel, R) => {
  const f = path.join(T, rel), raw = fs.readFileSync(f, 'utf8'), crlf = raw.includes('\r\n');
  let s = raw.split('\r\n').join('\n');
  for (const [a, b] of R) { const n = s.split(a).length - 1; if (n !== 1) { console.error(`${rel}: anchor found ${n} times: ${a.slice(0, 80)}`); process.exit(1); } s = s.replace(a, () => b); }
  plan.push([f, crlf ? s.split('\n').join('\r\n') : s]);
};
// A: adapter.js bankPlan
edit('src/core/adapter.js', [
  [`      // WILD: it leaves the range of the bank it replaces by more than 0.1° (an overshoot, never a rounding); such a window is never used
      let lo = Infinity, hi = -Infinity, qlo = Infinity, qhi = -Infinity;
      for (let k = 0; k <= 100; k++) { const x = a + (W * k) / 100, v = val(x), q = quinticAt(c, k / 100); lo = Math.min(lo, v); hi = Math.max(hi, v); qlo = Math.min(qlo, q); qhi = Math.max(qhi, q); }
      const wild = qlo < lo - BANK_WILD || qhi > hi + BANK_WILD;
`, `      // WILD: it leaves the range of the bank it replaces by more than 0.1° (an overshoot, never a rounding); such a window is never used. Read only where it can
      // change what is kept (the searches below: at a try under the bar, and back from the last try to the first that is not wild), and at most once a window: a
      // search tried about eleven windows a corner and read each one's 101 stations here though it keeps one (on the bank probe's roads, extend.js probePeak,
      // 1,404 stations a road; 473 read this way, the same windows kept)
      let wild;
      const isWild = () => {
        if (wild !== undefined) return wild;
        let lo = Infinity, hi = -Infinity, qlo = Infinity, qhi = -Infinity;
        for (let k = 0; k <= 100; k++) { const x = a + (W * k) / 100, v = val(x), q = quinticAt(c, k / 100); lo = Math.min(lo, v); hi = Math.max(hi, v); qlo = Math.min(qlo, q); qhi = Math.max(qhi, q); }
        return (wild = qlo < lo - BANK_WILD || qhi > hi + BANK_WILD);
      };
`],
  [`      return { a, b, c, peak: wild ? Infinity : peak, wild, held: td > BANK_TURN_KEEP };
    };
`, `      // under(): at most the bar and not wild (the peak a wild window had was Infinity)
      return { a, b, c, wild: isWild, under: () => peak <= BANK_BAR && !isWild(), held: td > BANK_TURN_KEEP };
    };
    // the window a search keeps: its last try that is not wild (a held try ends the search and is never kept), as when each try was read as it was made
    const tame = (tried) => { for (let k = tried.length - 1; k >= 0; k--) if (!tried[k].wild()) return tried[k]; return null; };
`],
  [`          let W = 2 * H0, w, ok = null;
          for (;;) { const a = side < 0 ? Math.max(lo, j - W) : j, b = side < 0 ? j : Math.min(hi, j + W); w = build(a, b); if (w.held) break; if (!w.wild) ok = w; if (w.peak <= BANK_BAR || W >= 2 * CORNER_MAX || (side < 0 ? a <= lo : b >= hi)) break; W = Math.min(2 * CORNER_MAX, W * 1.15); }
          if (ok) windows.push(ok);`, `          let W = 2 * H0, w, ok = null;
          const tried = [];
          for (;;) { const a = side < 0 ? Math.max(lo, j - W) : j, b = side < 0 ? j : Math.min(hi, j + W); w = build(a, b); if (w.held) break; tried.push(w); if (w.under() || W >= 2 * CORNER_MAX || (side < 0 ? a <= lo : b >= hi)) break; W = Math.min(2 * CORNER_MAX, W * 1.15); }
          ok = tame(tried);
          if (ok) windows.push(ok);`],
  [`      let H = Math.max(H0, mid - S[k0] + BANK_DS, S[k1] - mid + BANK_DS), w, ok = null;
      for (;;) { const a = Math.max(lo, mid - H), b = Math.min(hi, mid + H); w = build(a, b); if (w.held) break; if (!w.wild) ok = w; if (w.peak <= BANK_BAR || H >= CORNER_MAX || (a <= lo && b >= hi)) break; H = Math.min(CORNER_MAX, H * 1.15); }
      if (ok) windows.push(ok);`, `      let H = Math.max(H0, mid - S[k0] + BANK_DS, S[k1] - mid + BANK_DS), w, ok = null;
      const tried = [];
      for (;;) { const a = Math.max(lo, mid - H), b = Math.min(hi, mid + H); w = build(a, b); if (w.held) break; tried.push(w); if (w.under() || H >= CORNER_MAX || (a <= lo && b >= hi)) break; H = Math.min(CORNER_MAX, H * 1.15); }
      ok = tame(tried);
      if (ok) windows.push(ok);`],
  [`for (let g = 0; !m.held && m.peak > BANK_BAR && g < 12`, `for (let g = 0; !m.held && !m.under() && g < 12`],
  [`        if (m.wild || m.held) windows.splice(k - 1, 2);`, `        if (m.wild() || m.held) windows.splice(k - 1, 2);`],
]);
// B: document.js shareBasis, channelValue on kept bases
edit('src/core/document.js', [
  [`/** Evenly spaced interior knots,`, `/**
 * THE BASES OF A SHARED KNOT VECTOR. A road laid again and again with the same knots reads its channels at the same stations each time: the bank probe's roads
 * (extend.js probePeak), where every probe of one drag has the same mark and span, so the same knots, and only the change's size differs; building each basis again
 * was most of a probe's reading. shareBasis(P) gives a frozen piece the knot vector of an earlier shared piece of the same length and knots (a piece already read
 * keeps its own), and channelValue keeps the bases it builds on a shared vector, by s. A basis depends on the knots and s alone, so a kept one is the very one
 * basisN builds. Bounded: SHARE_MAX vectors (the oldest let go first), BASES_MAX bases each (past that, built and not kept).
 */
const SHARE_MAX = 16, BASES_MAX = 16384, SHARED = new Map(), BASES = new WeakMap();
function shareBasis(P) {
  if (!Object.isFrozen(P) || !Object.isFrozen(P.knots) || KV.has(P)) return;
  const key = \`\${P.length}|\${P.knots.join(',')}\`;
  let U = SHARED.get(key);
  if (!U) { if (SHARED.size >= SHARE_MAX) SHARED.delete(SHARED.keys().next().value); SHARED.set(key, (U = Object.freeze(knotVector(P)))); BASES.set(U, new Map()); }
  KV.set(P, U);
}
function basisAt(U, s) {
  const kept = BASES.get(U);
  if (!kept) return basisN(U, s);
  let b = kept.get(s);
  if (!b) { b = basisN(U, s); if (kept.size < BASES_MAX) kept.set(s, b); }
  return b;
}
/** Evenly spaced interior knots,`],
  [`  const b = basisN(knotVectorOf(P), Math.min(Math.max(s, 0), P.length));
  let v = 0;
  for (let a = 0; a < 4; a++) v += c[b.first + a] * b.N[a];
  return v;`, `  const b = basisAt(knotVectorOf(P), Math.min(Math.max(s, 0), P.length));
  let v = 0;
  for (let a = 0; a < 4; a++) v += c[b.first + a] * b.N[a];
  return v;`],
  [`  channelValue, createDoc,`, `  channelValue, shareBasis, createDoc,`],
]);
// B: extend.js probePeak shares its piece and the piece after
edit('src/core/extend.js', [
  [`    let d = D.appendPiece(pb.hold, secondRamp(copy, { phi: { g: (x) => (x > F ? f(x - F) : 0), from: F, step: b - a, turns } }));
    d = extend(d, { length: AFTER });
`, `    let d = D.appendPiece(pb.hold, secondRamp(copy, { phi: { g: (x) => (x > F ? f(x - F) : 0), from: F, step: b - a, turns } }));
    D.shareBasis(d.pieces[1]);   // every probe of a drag has this piece's knots (its mark and span decide them), so its bases are built once (document.js shareBasis)
    d = extend(d, { length: AFTER });
    D.shareBasis(d.pieces[2]);
`],
]);
for (const [f, s] of plan) fs.writeFileSync(f, s);
console.log('applied A and B to', T);
