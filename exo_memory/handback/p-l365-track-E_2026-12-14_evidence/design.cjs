// L365 7b E: the TECHNICAL track's design, as a spec of corners and straights, turned into builder words.
//   node design.cjs plan    -> the plan by my own fast integration (same curvature law as resolve: ease in, hold, ease out), an SVG and its numbers
// The spec is the one place the track is written; build.cjs reads it through words().
'use strict';
const fs = require('fs'), path = require('path');
const DEG = Math.PI / 180, G = 9.81, EASE = 0.3, EASE_TIGHT = 0.15;   // a tight word eases over 15 % each end (L365 v2: more of it at its tightest)

// ---- the bank rule (S3, mine): a curved word banks INTO its turn by 11° + 20°·√(n/16), n = v²/(g·R) its side load at its own design
// speed, capped at 42° (the corpus's p90 for turn and tight). It gives the corpus's medians: tight ~29-31° at 12-16 g, turn ~23°, sweep ~20°.
// A straight leans 11° (the corpus straight's median) toward the corner it leads into; the start straight is level (the grid needs it).
const bankOf = (kmh, R) => { const v = kmh / 3.6, n = (v * v) / (G * R); return Math.min(42, 11 + 20 * Math.sqrt(n / 16)); };
// design speeds by class (km/h): a technical lap, slower than the pooled median through the tights
const SPEED = { straight: 540, sweep: 520, turn: 460, tight: 380, jump: 520 };
const RAD = { sweep: 760, turn: 250 };   // the steps' radii; the tight's is the corner's own
// the stepped corner: sweep, turn, TIGHT, turn, sweep (the corpus's 'whole corner that reaches tight')
const STEP = { sweep: 1, turn: 5 };   // L365 v2: smaller steps (inside the corpus's sweep and turn word bands), so more of each corner is tight     // degrees each step turns

// ---- the spec. S: straight [len, pitchEndDeg]; C: corner [dir, totalDeg, tightR, pitchEndDeg]; J: jump [gap, drop]
// pitch: the road's pitch at the END of the item (deg); every word moves the pitch from where the last ended
// FREE: the solver (solve()) sets these so the lap ends ${END_GAP} m short of the start, level, at heading 360°; the connector closes the rest
const END_GAP = 60;
// THE PITCH (the warning's vertical, and the lap proof's leaves-surface): a CREST only in a tight word, where the car is slowest, and a SAG
// on every straight, which presses the car into the road. Each corner C carries its swing a (deg): the straight before it ends at +a + bias
// and the corner leaves at -a + bias, so its tight word crests by 2a and the straight after sags back up. 'B' items set the bias (deg): the
// east side climbs, the west side's bias is FREE (Z), which closes the height. Straights marked 0 are level (the grid; the jump's run-up).
// v2, from search.cjs's best layout (L365, after test 6): {"rs":1.6,"kink":-50,"topS":45,"westS":0,"f4":0,"f5":1,"trav":60,"bias":2.2}
const SPEC = [
  ['S',180,0],
  ['BIAS',2.2],
  ['C','L',90,136,7],
  ['S',70],
  ['C','L',50,144,5],
  ['S',50],
  ['C','R',50,144,5],
  ['S',60],
  ['C','L',90,136,7],
  ['S',60],
  ['C','R',180,120,8],
  ['S',60],
  ['C','L',90,136,7],
  ['S',80],
  ['BIAS',0],
  ['C','L',90,152,6],
  ['S',60],
  ['S',140,0],
  ['J',81,12],
  ['S',160],
  ['C','R',45,152,4],
  ['S',60],
  ['C','L',45,152,4],
  ['S',60],
  ['BIAS','Z'],
  ['C','L',90,144,7],
  ['S',40],
  ['C','L',90,136,7],
  ['S',60],
  ['C','R',180,120,8],
  ['S',60],
  ['C','L',90,136,7],
  ['S',40],
  ['C','L',90,136,7],
  ['S',60],
  ['C','R',180,120,8],
  ['S',60],
  ['C','L',90,136,6],
  ['S','B'],
  ['BIAS',0],
  ['C','L','H',144,6],
  ['S','A'],
  ['C','L',90,136,6],
  ['S',60],
  ['C','R',180,120,7],
  ['S',60],
  ['C','L',90,136,4],
  ['S',60,0,'level'],
];

/** the spec as builder words: [{ word, dir, R, turnDeg, length, climbDeg, roll1Deg, kmh, (gap, drop) }] */
function words(spec = SPEC, free = FREE) {
  spec = spec.map((it) => it.map((v) => (typeof v === 'string' && free[v] !== undefined ? free[v] : v)));
  const out = []; let pitch = 0, bias = 0;
  const nextC = (i) => { for (let j = i + 1; j < spec.length; j++) if (spec[j][0] === 'C') return spec[j]; return null; };
  const biasAt = (i) => { let bb = bias; for (let j = i + 1; j < spec.length && spec[j][0] !== 'C'; j++) if (spec[j][0] === 'BIAS') bb = spec[j][1]; return bb; };
  const H = 360 - spec.filter((it) => it[0] === 'C' && typeof it[2] === 'number').reduce((a, it) => a + (it[1] === 'L' ? 1 : -1) * it[2], 0);
  spec = spec.map((it) => it.map((v) => (v === 'H' ? H : v)));
  const nextCornerDir = (i) => { for (let j = i + 1; j < spec.length; j++) if (spec[j][0] === 'C') return spec[j][1]; return 'L'; };
  spec.forEach((it, i) => {
    if (it[0] === 'BIAS') { bias = it[1]; return; }
    if (it[0] === 'S') { const [, len, pe0, lv] = it, nc = nextC(i), pe = pe0 !== undefined ? pe0 : (nc ? nc[4] + biasAt(i) : 0), lean = i === 0 || lv === 'level' ? 0 : (nextCornerDir(i) === 'L' ? -11 : 11);
      out.push({ word: 'straight', dir: 'L', length: len, turnDeg: 0, climbDeg: pe - pitch, roll1Deg: lean, kmh: SPEED.straight, R: Infinity }); pitch = pe; }
    else if (it[0] === 'J') { out.push({ word: 'jump', gap: it[1], drop: it[2], kmh: SPEED.jump }); pitch = -2; }
    else { const [, dir, total, Rt, amp] = it, pe = -amp + bias, s = dir === 'L' ? 1 : -1, tightDeg = total - 2 * (STEP.sweep + STEP.turn);
      if (tightDeg < 20) throw new Error(`corner ${i}: ${total}° leaves the tight ${tightDeg}°`);
      const parts = [['sweep', STEP.sweep, RAD.sweep], ['turn', STEP.turn, RAD.turn], ['tight', tightDeg, Rt], ['turn', STEP.turn, RAD.turn], ['sweep', STEP.sweep, RAD.sweep]];
      const easeOf = (w) => (w === 'tight' ? EASE_TIGHT : EASE), lens = parts.map(([w, deg, R]) => (deg * DEG * R) / (1 - easeOf(w))), Lc = lens.reduce((x, y) => x + y, 0);
      parts.forEach(([w, deg, R], q) => { const kmh = SPEED[w];
        out.push({ word: w, dir, R, ease: easeOf(w), turnDeg: s * deg, length: lens[q], climbDeg: w === 'tight' ? pe - pitch : 0, roll1Deg: -s * bankOf(kmh, R), kmh }); });
      pitch = pe; }
  });
  return out;
}

/** my plan integration: heading and pitch turning by resolve's law (curvature eased in over EASE·L, held, eased out), 1 m steps */
function plan(ws) {
  let x = 0, y = 0, z = 0, th = 0, ph = 0, s = 0; const pts = [{ x, y, z, s, i: -1 }];
  ws.forEach((w, i) => {
    if (w.word === 'jump') { const dx = w.gap; x += Math.cos(th) * dx; y += Math.sin(th) * dx; z -= w.drop; s += dx; ph = -2 * DEG; pts.push({ x, y, z, s, i, air: true }); return; }
    const L = w.length, n = Math.max(1, Math.round(L)), ds = L / n, tt = w.turnDeg * DEG, tp = w.climbDeg * DEG, E = w.ease || EASE;
    const shape = (u) => (u < E ? u / E : u > 1 - E ? (1 - u) / E : 1), area = 1 - E;   // the curvature's shape and its mean
    for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, f = shape(u) / area; th += (tt / L) * f * ds; ph += (tp / L) * f * ds;
      x += Math.cos(th) * Math.cos(ph) * ds; y += Math.sin(th) * Math.cos(ph) * ds; z += Math.sin(ph) * ds; s += ds; pts.push({ x, y, z, s, i }); }
  });
  return { pts, heading: th / DEG, pitch: ph / DEG, end: { x, y, z }, length: s };
}

/** the nearest approach of road parts more than `apart` m apart along the lap, in plan, with their height difference */
function crossings(pts, apart = 400, near = 60) {
  const hits = [];
  for (let a = 0; a < pts.length; a += 4) for (let b = a + 4; b < pts.length; b += 4) {
    if (pts[b].s - pts[a].s < apart) continue;
    const d = Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y); if (d < near) hits.push({ sa: Math.round(pts[a].s), sb: Math.round(pts[b].s), d: +d.toFixed(1), dz: +(pts[a].z - pts[b].z).toFixed(1) });
  }
  return hits;
}

function svg(pts, file) {
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), x0 = Math.min(...xs) - 100, y0 = Math.min(...ys) - 100, w = Math.max(...xs) - x0 + 100, h = Math.max(...ys) - y0 + 100;
  const zs = pts.map((p) => p.z), zl = Math.min(...zs), zh = Math.max(...zs);
  let segs = ''; for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k], t = (b.z - zl) / Math.max(1, zh - zl);
    segs += `<line x1="${(a.x - x0).toFixed(1)}" y1="${(h - (a.y - y0)).toFixed(1)}" x2="${(b.x - x0).toFixed(1)}" y2="${(h - (b.y - y0)).toFixed(1)}" stroke="rgb(${Math.round(40 + 215 * t)},${Math.round(90 + 60 * (1 - t))},${Math.round(230 - 200 * t)})" stroke-width="${b.air ? 4 : 31}" stroke-dasharray="${b.air ? '12 8' : ''}" stroke-linecap="round"/>`; }
  let marks = ''; for (const p of pts) if (p.s % 500 < 1.01 && p.s > 1) marks += `<text x="${(p.x - x0 + 20).toFixed(0)}" y="${(h - (p.y - y0)).toFixed(0)}" font-size="60" fill="#000">${Math.round(p.s / 100) / 10}k</text>`;
  fs.writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w / 4)}" height="${Math.round(h / 4)}" viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}"><rect width="100%" height="100%" fill="#f4f1ea"/>${segs}<circle cx="${(-x0).toFixed(0)}" cy="${(h + y0).toFixed(0)}" r="40" fill="#d22"/>${marks}</svg>`);
}

let FREE = { A: 192, B: 87, Z: -1 };
/** Newton on (A, B, Z): the plan's end at (-END_GAP, 0, 0) */
function solve() {
  const keys = ['A', 'B', 'Z'], f = (F) => { const P = plan(words(SPEC, F)); return [P.end.x + END_GAP, P.end.y, P.end.z]; };
  let F = { ...FREE };
  for (let it = 0; it < 30; it++) { const r = f(F); if (Math.hypot(...r) < 0.05) break;
    const J = keys.map((k) => { const h = k === 'Z' ? 0.05 : 1, G = { ...F, [k]: F[k] + h }, rr = f(G); return rr.map((v, i) => (v - r[i]) / h); });
    const M = [0, 1, 2].map((i) => keys.map((_, j) => J[j][i])), d = solve3(M, r.map((v) => -v)); keys.forEach((k, j) => { F[k] += d[j]; }); }
  FREE = F; return F;
}
function solve3(A, b) { const m = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < 3; c++) { let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r; [m[c], m[p]] = [m[p], m[c]];
  for (let r = c + 1; r < 3; r++) { const f = m[r][c] / m[c][c]; for (let k = c; k < 4; k++) m[r][k] -= f * m[c][k]; } } const x = [0, 0, 0]; for (let r = 2; r >= 0; r--) { let s = m[r][3]; for (let k = r + 1; k < 3; k++) s -= m[r][k] * x[k]; x[r] = s / m[r][r]; } return x; }

/** the warning's four figures from the plan, the reader's way: a station every 4 m, classed by its plan radius (straight > 1500, sweep > 500,
 * turn > 180, else tight), runs under 12 m merged; plus straight length in runs over 224 m, the height range and the mean vertical curvature */
function metrics(pts) {
  const st = []; let k = 0;
  for (let s0 = 0; s0 < pts[pts.length - 1].s - 8; s0 += 4) { while (k < pts.length - 1 && pts[k].s < s0) k++; st.push(k); }
  const head = (i) => Math.atan2(pts[Math.min(i + 1, pts.length - 1)].y - pts[i].y, pts[Math.min(i + 1, pts.length - 1)].x - pts[i].x);
  const cls = st.map((i, n) => { if (pts[i].air) return 'jump'; const j = st[Math.min(n + 1, st.length - 1)], a = head(i), b = head(j), ds = Math.max(1e-6, pts[j].s - pts[i].s);
    let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); const R = Math.abs(d) < 1e-9 ? Infinity : ds / Math.abs(d); return R > 1500 ? 'straight' : R > 500 ? 'sweep' : R > 180 ? 'turn' : 'tight'; });
  // runs, with runs under 12 m (3 stations) merged into the one before
  const runs = []; for (const c of cls) { const r = runs[runs.length - 1]; if (r && r.c === c) r.n++; else runs.push({ c, n: 1 }); }
  for (let i = 1; i < runs.length; i++) if (runs[i].n < 3) { runs[i - 1].n += runs[i].n; runs.splice(i, 1); i--; }
  const merged = []; for (const r of runs) { const m = merged[merged.length - 1]; if (m && m.c === r.c) m.n += r.n; else merged.push({ ...r }); }
  const tot = merged.reduce((a, r) => a + r.n, 0), share = {}; for (const r of merged) share[r.c] = (share[r.c] || 0) + r.n / tot;
  const longStraight = merged.filter((r) => r.c === 'straight' && r.n * 4 > 224).reduce((a, r) => a + r.n * 4, 0);
  const zs = pts.map((p) => p.z); let kv = 0, L = 0;
  for (let i = 2; i < pts.length; i++) { if (pts[i].air || pts[i - 1].air) continue; const ds = pts[i].s - pts[i - 1].s, p1 = Math.atan2(pts[i].z - pts[i - 1].z, ds), p0 = Math.atan2(pts[i - 1].z - pts[i - 2].z, pts[i - 1].s - pts[i - 2].s);
    kv += Math.abs(p1 - p0); L += ds; }
  const climbS = pts.reduce((a, p, i) => (i && !p.air && (p.z - pts[i - 1].z) / Math.max(1e-6, p.s - pts[i - 1].s) > 0.06 ? a + p.s - pts[i - 1].s : a), 0);
  const dropS = pts.reduce((a, p, i) => (i && !p.air && (p.z - pts[i - 1].z) / Math.max(1e-6, p.s - pts[i - 1].s) < -0.06 ? a + p.s - pts[i - 1].s : a), 0);
  return { share: Object.fromEntries(Object.entries(share).map(([c, v]) => [c, +(100 * v).toFixed(1)])), straightRunsOver224m: longStraight, longestStraightRun: Math.max(0, ...merged.filter((r) => r.c === 'straight').map((r) => r.n * 4)),
    heightRange: +(Math.max(...zs) - Math.min(...zs)).toFixed(1), vertCurv: +(kv / L).toExponential(2), climbing: +(100 * climbS / L).toFixed(1), dropping: +(100 * dropS / L).toFixed(1), runs: merged.length };
}

if (require.main === module) {
  const F = solve(); console.log('free', JSON.stringify(Object.fromEntries(Object.entries(F).map(([k, v]) => [k, +v.toFixed(2)]))));
  const ws = words(), P = plan(ws);
  svg(P.pts, path.join(__dirname, 'plan.svg'));
  const zs = P.pts.map((p) => p.z);
  console.log(JSON.stringify({ words: ws.length, length: Math.round(P.length), heading: +P.heading.toFixed(1), pitch: +P.pitch.toFixed(1), gap: +Math.hypot(P.end.x, P.end.y).toFixed(0), end: { x: Math.round(P.end.x), y: Math.round(P.end.y), z: Math.round(P.end.z) }, zRange: [Math.round(Math.min(...zs)), Math.round(Math.max(...zs))], crossings: crossings(P.pts).slice(0, 12) }));
  console.log('METRICS', JSON.stringify(metrics(P.pts)));
}
module.exports = { solve3, metrics, SPEC, solve, END_GAP, words, plan, crossings, svg, bankOf, SPEED, DEG };
