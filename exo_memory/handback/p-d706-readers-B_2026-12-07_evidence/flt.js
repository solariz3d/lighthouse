// flt.js (pane B, D706; rewritten on D from p-l296-landing-B section 19.7 rows 1-3, L's flt.js 36dbda8b8186b93c not being on D).
// Per jump pass (a forward crossing of the top row, rec706.js passes()):
//   row 1  touchdown: the first frame with a wheel loaded (any lk over 0) after the jump's flight; its place along the line (the
//          fractional row, rec706.js placeAll), and metres past the top (s_m at that place minus s_m at the top). Registered 0-12 m,
//          none before row 5500.
//   row 2  the CG over the line at the top: the car's y minus the line's y, at the moment its place crosses the top row (linear between
//          the two frames either side). Registered 0.25-0.75 m.
//   row 3  path - deck at touchdown: the path's angle, atan2(vy, horizontal speed), from the last frame in the air to the touchdown
//          frame, minus the deck's slope at the touchdown's place (rec706.js deckSlope, rows floor(row) .. +2). Registered within +-2 deg.
//          (A velocity centred on the touchdown, -/+ 0.02 s, reads up to 0.5 deg off section 19.1's figures; it spans the hit.)
//   also printed, not registered: pitch - deck at touchdown (section 19.1 gives it for run 15), and km/h at touchdown.
// No positions are printed. usage: node flt.js <rec dir> <profile csv> [top row 5502] [car 1]
'use strict';
const R = require('./rec706.js');
const [dir, prof, topA = '5502', car = '1'] = process.argv.slice(2);
if (!dir || !prof) throw new Error('usage: node flt.js <rec dir> <profile csv> [top row] [car]');
const top = +topA, P = R.readProfile(prof), F = R.placeAll(R.readRecord(dir, car), P);
const sTop = R.lineAt(P, top).pt.s, D = 180 / Math.PI;
const f = (x, d = 2, w = 8) => (Number.isFinite(x) ? x.toFixed(d) : 'na').padStart(w);
console.log(`${F.length} frames of car ${car}; top row ${top}`);
console.log('pass  t cross   t touch   td row    m past  CG over top m  path-deck  pitch-deck  km/h td');
R.passes(F, P, top).forEach((p, n) => {
  const a = F[p.cross - 1], b = F[p.cross], u = (top - a.row) / (b.row - a.row);
  const cg = a.y + u * (b.y - a.y) - R.lineAt(P, top).pt.y;
  if (p.td < 0) { console.log(`${String(n + 1).padStart(4)} ${f(b.t, 3, 9)}  no touchdown found (no flight of ${'0.3'} s within 400 rows before the top)   CG ${f(cg)}`); return; }
  const q = F[p.td], A = F[p.td - 1], L = R.lineAt(P, q.row), deck = R.deckSlope(P, q.row);
  const path = Math.atan2(q.y - A.y, Math.hypot(q.x - A.x, q.z - A.z)) * D;
  console.log(`${String(n + 1).padStart(4)} ${f(b.t, 3, 9)} ${f(q.t, 3, 9)} ${f(q.row, 1, 8)} ${f(L.pt.s - sTop, 1, 8)} ${f(cg, 2, 13)} ${f(path - deck, 2, 10)} ${f(q.pitch - deck, 2, 11)} ${f(q.kmh, 1, 8)}`);
});
