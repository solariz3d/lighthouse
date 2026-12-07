// rec706.js (pane B, D706): the shared half of section 19.7's four readers (p-l296-landing-B section 19.7, :2015-2052), rewritten on D
// from that section's definitions; L's originals are not on D. Read only. It prints nothing itself.
//   readRecord(dir, car): the harness's rec_*.tsv, columns read BY NAME from the H cols_S line, so L's 57-column record and E's
//     81-column one (p-d706-runs-E) read the same. Car '1' by default. A field that is not a number reads NaN.
//   readProfile(csv): the s_m,x,y,z,... profile; one row per line, row = line index.
//   placeAll(frames, prof): each frame's fractional row on the line, the nearest point of the polyline in x,z, searched near the last
//     frame's place, and found in 3D over the whole line when the car is far from it (a put-back, a record's start).
//   passes(frames, prof, top): one entry per crossing of the top row moving forward. Touchdown is the first frame with a wheel loaded
//     (any lk over 0) after the jump's flight; the flight is the run of frames with all four lk at 0 under way at the crossing, or, if
//     the car is loaded at the crossing, the last one before it that started within LIP_BACK rows of the top and lasted MIN_FLIGHT_S.
'use strict';
const fs = require('fs'), path = require('path');
const NEED = ['t', 'car', 'x', 'y', 'z', 'kmh', 'steer', 'coll', 'lk0', 'lk1', 'lk2', 'lk3', 'hdg', 'pitch', 'roll'];
const LIP_BACK = 400, MIN_FLIGHT_S = 0.3, FAR_M = 25, NEAR_ROWS = 60;

function readRecord(dir, car = '1') {
  const files = fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort();
  if (!files.length) throw new Error('no rec_*.tsv in ' + dir);
  let ix = null; const F = [];
  for (const f of files) for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
    const c = line.split('\t');
    if (c[0] === 'H' && c[1] === 'cols_S') {
      ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; });
      const miss = NEED.filter((k) => !(k in ix));
      if (miss.length) throw new Error(`${f}: the record has no column ${miss.join(', ')}`);
      continue;
    }
    if (c[0] !== 'A' || !ix || c[ix.car] !== car) continue;
    const g = (k) => { const v = c[ix[k]]; return v === undefined || v === '' || v === 'na' ? NaN : +v; };
    F.push({ t: g('t'), x: g('x'), y: g('y'), z: g('z'), kmh: g('kmh'), steer: g('steer'), coll: g('coll'),
      lk: [g('lk0'), g('lk1'), g('lk2'), g('lk3')], hdg: g('hdg'), pitch: g('pitch'), roll: g('roll') });
  }
  if (!F.length) throw new Error(`no A lines for car ${car} in ${dir}`);
  F.sort((a, b) => a.t - b.t);
  return F;
}

function readProfile(csv) {
  const lines = fs.readFileSync(csv, 'utf8').split(/\r?\n/);
  const head = lines[0].split(',');
  const ci = (k) => { const j = head.indexOf(k); if (j < 0) throw new Error(`profile has no ${k} column`); return j; };
  const [js, jx, jy, jz] = ['s_m', 'x', 'y', 'z'].map(ci), ja = head.indexOf('air');
  const P = lines.slice(1).filter((l) => /^-?\d/.test(l)).map((l) => { const c = l.split(',').map(Number);
    return { s: c[js], x: c[jx], y: c[jy], z: c[jz], air: ja >= 0 ? c[ja] : NaN }; });
  if (P.length < 100) throw new Error(`profile has ${P.length} rows: ${csv}`);
  return P;
}

// the nearest point of segment i..i+1 to q: [fraction, squared distance]
function segNear(P, i, q) {
  const a = P[i], b = P[i + 1], d = [b.x - a.x, b.y - a.y, b.z - a.z], w = [q.x - a.x, q.y - a.y, q.z - a.z];
  const L2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  const f = L2 > 0 ? Math.min(1, Math.max(0, (w[0] * d[0] + w[1] * d[1] + w[2] * d[2]) / L2)) : 0;
  const e = [w[0] - f * d[0], w[1] - f * d[1], w[2] - f * d[2]];
  return [f, e[0] * e[0] + e[1] * e[1] + e[2] * e[2]];
}
function nearest(P, q, lo, hi) {
  let best = [0, 0, Infinity];
  for (let i = Math.max(0, lo); i < Math.min(P.length - 1, hi); i++) { const [f, d2] = segNear(P, i, q); if (d2 < best[2]) best = [i, f, d2]; }
  return best;
}
// the nearest point in x,z only (the place along the line as the car's ground track gives it; a car 5 m over a 10 deg deck would
// otherwise read about 0.9 m further on). Checked against section 19.1's touchdown rows: 5566.7, 5553.7, 5524.8, 5525.3 (test706.js).
function nearestH(P, q, lo, hi) {
  let best = [0, 0, Infinity];
  for (let i = Math.max(0, lo); i < Math.min(P.length - 1, hi); i++) {
    const a = P[i], b = P[i + 1], d = [b.x - a.x, b.z - a.z], w = [q.x - a.x, q.z - a.z], L2 = d[0] * d[0] + d[1] * d[1];
    const f = L2 > 0 ? Math.min(1, Math.max(0, (w[0] * d[0] + w[1] * d[1]) / L2)) : 0;
    const e = (w[0] - f * d[0]) ** 2 + (w[1] - f * d[1]) ** 2;
    if (e < best[2]) best = [i, f, e];
  }
  return best;
}
// the row is found in 3D over the whole line where the car has no recent place or is far from the line (so a road that passes over
// another picks the right level), then followed in x,z within NEAR_ROWS of the last place
function placeAll(F, P) {
  let last = null;
  for (const q of F) {
    if (!(Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.z))) { q.row = NaN; q.off = NaN; continue; }
    let b = last === null ? null : nearestH(P, q, Math.floor(last) - NEAR_ROWS, Math.floor(last) + NEAR_ROWS);
    if (!b || Math.sqrt(b[2]) > FAR_M) { const g = nearest(P, q, 0, P.length); b = nearestH(P, q, g[0] - 2, g[0] + 3); }
    q.row = b[0] + b[1]; q.off = Math.sqrt(b[2]); last = q.row;
  }
  return F;
}

// the deck's slope at a touchdown: over rows floor(row) .. floor(row) + 2, in deg (test706.js: within 0.09 deg of section 19.1's
// path - deck on all four known touchdowns; the windows row-1 .. row+2 and the one segment read up to 0.13 and 0.16 off)
function deckSlope(P, row) {
  const i = Math.min(P.length - 3, Math.max(0, Math.floor(row))), A = P[i], B = P[i + 2];
  return Math.atan2(B.y - A.y, Math.hypot(B.x - A.x, B.z - A.z)) * 180 / Math.PI;
}

// the line at a fractional row: the point, and its direction (heading deg, slope deg) over row-1 .. row+1
function lineAt(P, row) {
  const i = Math.min(P.length - 2, Math.max(0, Math.floor(row))), f = row - i, a = P[i], b = P[i + 1];
  const pt = { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y), z: a.z + f * (b.z - a.z), s: a.s + f * (b.s - a.s) };
  const i0 = Math.max(0, i - 1), i1 = Math.min(P.length - 1, i + 2), A = P[i0], B = P[i1];
  const dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, h = Math.hypot(dx, dz);
  return { pt, hdg: Math.atan2(dx, dz) * 180 / Math.PI, slope: Math.atan2(dy, h) * 180 / Math.PI };
}

const loaded = (q) => q.lk.some((v) => v > 0);
const allOff = (q) => q.lk.every((v) => v === 0);
const at = (F, t) => { let lo = 0, hi = F.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (F[m].t < t) lo = m + 1; else hi = m; }
  return lo > 0 && Math.abs(F[lo - 1].t - t) <= Math.abs(F[lo].t - t) ? lo - 1 : lo; };

function passes(F, P, top) {
  const out = [];
  for (let k = 1; k < F.length; k++) {
    const a = F[k - 1], b = F[k];
    if (!(a.row < top && b.row >= top && b.row - a.row < 5)) continue;   // a forward crossing, not a jump of the place
    // walk back from the crossing, flight by flight (a flight is a run of all-four-off frames, followed forward to its end), to the
    // latest one that lasted MIN_FLIGHT_S; a short hop after the car meets the face is skipped, so a touch before the top is found
    let td = -1, toff = -1, j = k;
    while (j > 0) {
      while (j > 0 && !allOff(F[j])) j--;
      if (!allOff(F[j])) break;
      let s = j; while (s > 0 && allOff(F[s - 1])) s--;
      let e = j; while (e + 1 < F.length && allOff(F[e + 1])) e++;
      if (F[s].row < top - LIP_BACK) break;
      if (F[e].t - F[s].t >= MIN_FLIGHT_S) { toff = s - 1; td = e + 1 < F.length ? e + 1 : -1; break; }
      j = s - 1;
    }
    out.push({ cross: k, takeoff: toff, td, t: td >= 0 ? F[td].t : NaN });
  }
  return out;
}

module.exports = { readRecord, readProfile, placeAll, lineAt, deckSlope, passes, loaded, allOff, at };
