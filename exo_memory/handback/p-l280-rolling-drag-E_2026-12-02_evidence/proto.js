// proto.js <copy dir>: the lazy WILD check in the copy's bankPlan (each anchor once or exit 1). A window's wild check is read only where it can change what is kept:
// at a window under the bar (to stop the search) and, once the search stops, back from its last try to the first that is not wild (the one kept).
const fs = require('fs'), path = require('path');
const f = path.join(process.argv[2], 'src/core/adapter.js');
let s = fs.readFileSync(f, 'utf8').split(String.fromCharCode(13)).join('');
const R = [
  [`      // WILD: it leaves the range of the bank it replaces by more than 0.1° (an overshoot, never a rounding); such a window is never used
      let lo = Infinity, hi = -Infinity, qlo = Infinity, qhi = -Infinity;
      for (let k = 0; k <= 100; k++) { const x = a + (W * k) / 100, v = val(x), q = quinticAt(c, k / 100); lo = Math.min(lo, v); hi = Math.max(hi, v); qlo = Math.min(qlo, q); qhi = Math.max(qhi, q); }
      const wild = qlo < lo - BANK_WILD || qhi > hi + BANK_WILD;
`, `      // WILD: it leaves the range of the bank it replaces by more than 0.1° (an overshoot, never a rounding); such a window is never used. Read when asked, once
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
`, `      return { a, b, c, held: td > BANK_TURN_KEEP, get wild() { return isWild(); }, under: () => peak <= BANK_BAR && !isWild() };
    };
    const tame = (tried) => { for (let k = tried.length - 1; k >= 0; k--) if (!tried[k].wild) return tried[k]; return null; };   // the last try that is not wild
`],
  [`          let W = 2 * H0, w, ok = null;
          for (;;) { const a = side < 0 ? Math.max(lo, j - W) : j, b = side < 0 ? j : Math.min(hi, j + W); w = build(a, b); if (w.held) break; if (!w.wild) ok = w; if (w.peak <= BANK_BAR || W >= 2 * CORNER_MAX || (side < 0 ? a <= lo : b >= hi)) break; W = Math.min(2 * CORNER_MAX, W * 1.15); }
          if (ok) windows.push(ok);`, `          let W = 2 * H0, w;
          const tried = [];
          for (;;) { const a = side < 0 ? Math.max(lo, j - W) : j, b = side < 0 ? j : Math.min(hi, j + W); w = build(a, b); if (w.held) break; tried.push(w); if (w.under() || W >= 2 * CORNER_MAX || (side < 0 ? a <= lo : b >= hi)) break; W = Math.min(2 * CORNER_MAX, W * 1.15); }
          const ok = tame(tried);
          if (ok) windows.push(ok);`],
  [`      let H = Math.max(H0, mid - S[k0] + BANK_DS, S[k1] - mid + BANK_DS), w, ok = null;
      for (;;) { const a = Math.max(lo, mid - H), b = Math.min(hi, mid + H); w = build(a, b); if (w.held) break; if (!w.wild) ok = w; if (w.peak <= BANK_BAR || H >= CORNER_MAX || (a <= lo && b >= hi)) break; H = Math.min(CORNER_MAX, H * 1.15); }
      if (ok) windows.push(ok);`, `      let H = Math.max(H0, mid - S[k0] + BANK_DS, S[k1] - mid + BANK_DS), w;
      const tried = [];
      for (;;) { const a = Math.max(lo, mid - H), b = Math.min(hi, mid + H); w = build(a, b); if (w.held) break; tried.push(w); if (w.under() || H >= CORNER_MAX || (a <= lo && b >= hi)) break; H = Math.min(CORNER_MAX, H * 1.15); }
      const ok = tame(tried);
      if (ok) windows.push(ok);`],
  [`for (let g = 0; !m.held && m.peak > BANK_BAR && g < 12`, `for (let g = 0; !m.held && !m.under() && g < 12`],
];
for (const [a, b] of R) { const n = s.split(a).length - 1; if (n !== 1) { console.error(`anchor found ${n} times: ${a.slice(0, 70)}`); process.exit(1); } s = s.replace(a, () => b); }
fs.writeFileSync(f, s); console.log('lazy wild in', f);
