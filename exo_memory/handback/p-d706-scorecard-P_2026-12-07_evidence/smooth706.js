// smooth706.js (pane P, D706): the steer's smoothness and the ride, the same pipeline on an AI record and on his recorder files.
//   usage: node smooth706.js ai <rec dir> <profile csv> [ground st|lk|none]   (car 1's every-frame A lines)
//          node smooth706.js his <folder of jump_practice tsv> <profile csv>   (each file's F lines)
//   Env KMH=<lo>-<hi> keeps only blocks whose median km/h is in that range; DUMP=<file> writes each block's middle row.
//   Env ROWS=<lo>-<hi>[,<lo>-<hi>...] keeps only blocks whose middle row lies in those profile rows (the shared stretches).
// Frames: on the road (AI: every st over 0.012 m, by default; his: the recorder's air flag 0), over 100 km/h, no gap over 0.05 s.
// Each such stretch is resampled to 100 Hz and cut into whole 1 s blocks from its start, as B's band.js (p-l293-jack-B §3): "1 s
// blocks of continuous ground frames over 100 km/h. Each signal has a 0.4 s centred moving mean removed, then a 0.07 s one applied".
// Per block:
//   nose p2p: that band of the heading (AI only; his recorder has no heading)           -> run 11's measure, median and p90
//   steer, in wheel degrees (AI: AC's steer x STEER_LOCK 180 and the written 203 x 180; his: the recorder's steer, degrees):
//     reversals per s: direction changes of the 100 Hz steer, each after a move of 1.0 deg or more (hysteresis);
//     band power: the mean square of the band.js band (deg^2); its p2p.
//   heave: vertical acceleration from y (central differences over +-0.03 s, twice); its sd (m/s2, the block mean removed), its
//     power in 1-5 Hz (m2/s4: the 1..5 Hz bins of the block's DFT after a linear detrend), and the dominant frequency (the peak bin,
//     1-20 Hz, of the power spectra summed over all blocks; 1 Hz bins).
//   height over the road (AI only: the record's ground ray; his recorder has none): sd after a linear detrend, and its 1-5 Hz power
//     (m2), in blocks whose median is over 150 km/h (B's ground6.js windows).
//   pitch and roll: sd after a linear detrend (deg).
// Medians and p90 over blocks. No positions are printed.
'use strict';
const fs = require('fs'), path = require('path');
const R = require(process.env.B706 || path.join(__dirname, '..', 'p-d706-readers-B_2026-12-07_evidence', 'rec706.js'));
const [mode, src, prof, gmode = 'st'] = process.argv.slice(2);
if (!['ai', 'his'].includes(mode) || !src || !prof) throw new Error('usage: node smooth706.js ai|his <src> <profile csv> [st|lk|none]');
const P = R.readProfile(prof), HZ = 100, LOCK = 180;
const rows = (process.env.ROWS || '').split(',').filter(Boolean).map((s) => s.split('-').map(Number));
const KMH = process.env.KMH ? process.env.KMH.split('-').map(Number) : null;   // keep only blocks whose median km/h is in lo-hi
const inRows = (r) => !rows.length || rows.some(([a, b]) => r >= a && r <= b);

// segments: arrays of frames {t, kmh, steer, w, x, y, z, hdg, ground, pitch, roll, on}
function readAI(dir) {
  let ix = null; const F = [];
  for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
    const c = l.split('\t');
    if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
    if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue;
    const g = (k) => (ix[k] === undefined ? NaN : +c[ix[k]]);
    const st = [0, 1, 2, 3].map((k) => g('st' + k)), lk = [0, 1, 2, 3].map((k) => g('lk' + k));
    const on = gmode === 'none' ? true : gmode === 'lk' ? lk.every((v) => v > 0) : gmode === 'lkst' ? lk.every((v) => v > 0) && st.every((v) => v > 0.012) : gmode === 'gr' ? g('ground') > -0.99 && st.every((v) => v > 0.012) : st.every((v) => v > 0.012);
    F.push({ t: g('t'), kmh: g('kmh'), steer: g('steer') * LOCK, w: g('p203') * LOCK, x: g('x'), y: g('y'), z: g('z'), hdg: g('hdg'),
      ground: g('ground'), pitch: g('pitch'), roll: g('roll'), on });
  }
  F.sort((a, b) => a.t - b.t);
  return [F];
}
function readHis(dir) {
  const out = [];
  for (const f of fs.readdirSync(dir).filter((n) => /\.tsv$/.test(n)).sort()) {
    let ix = null; const F = [];
    for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
      const c = l.split('\t');
      if (c[0] === 'H' && c[1] === 'cols_F') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
      if (c[0] !== 'F' || !ix) continue;
      const g = (k) => +c[ix[k]];
      F.push({ t: g('t'), kmh: g('kmh'), steer: g('steer'), w: NaN, x: g('x'), y: g('y'), z: g('z'), hdg: NaN, ground: NaN,
        pitch: g('pitch'), roll: g('roll'), on: g('air') === 0 });
    }
    F.sort((a, b) => a.t - b.t); if (F.length) out.push(F);
  }
  return out;
}

const unwrap = (a) => { const o = [a[0]]; for (let i = 1; i < a.length; i++) { let d = a[i] - a[i - 1]; d = ((d + 540) % 360) - 180; o.push(o[i - 1] + d); } return o; };
const mov = (a, n) => { const h = n >> 1, o = new Array(a.length); for (let i = 0; i < a.length; i++) { let s = 0, k = 0;
  for (let j = Math.max(0, i - h); j <= Math.min(a.length - 1, i + h); j++) { s += a[j]; k++; } o[i] = s / k; } return o; };
const band = (a) => { const lo = mov(a, Math.round(0.4 * HZ)); return mov(a.map((v, i) => v - lo[i]), Math.round(0.07 * HZ)); };
const p2p = (a) => Math.max(...a) - Math.min(...a);
const detr = (a) => { const n = a.length, mx = (n - 1) / 2; let sy = 0, sxy = 0, sxx = 0; a.forEach((v, i) => { sy += v; sxy += (i - mx) * v; sxx += (i - mx) ** 2; });
  const b = sxy / sxx, m = sy / n; return a.map((v, i) => v - m - b * (i - mx)); };
const sd = (a) => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
const spec = (a) => { const n = a.length, P = []; for (let k = 0; k <= 20; k++) { let re = 0, im = 0; for (let i = 0; i < n; i++) { const w = 2 * Math.PI * k * i / n; re += a[i] * Math.cos(w); im -= a[i] * Math.sin(w); }
  P.push(k === 0 ? 0 : 2 * (re * re + im * im) / (n * n)); } return P; };   // bin k = k Hz for a 1 s block; mean-square per bin
const revs = (a) => { let n = 0, dir = 0, ext = a[0]; for (const v of a) { if (dir >= 0) { if (v > ext) ext = v; else if (ext - v >= 1.0) { if (dir > 0) n++; dir = -1; ext = v; } }
  if (dir <= 0) { if (v < ext) ext = v; else if (v - ext >= 1.0) { if (dir < 0) n++; dir = 1; ext = v; } } } return n; };

const DUMP = process.env.DUMP;
const segs = mode === 'ai' ? readAI(src) : readHis(src);
const B = []; const sumSpec = new Array(21).fill(0); let nSpec = 0;
for (const F of segs) {
  R.placeAll(F, P);
  let s = 0;
  const ok = (q) => q.on && q.kmh > 100 && Number.isFinite(q.y);
  while (s < F.length) {
    if (!ok(F[s])) { s++; continue; }
    let e = s; while (e + 1 < F.length && ok(F[e + 1]) && F[e + 1].t - F[e].t <= 0.05) e++;
    const T0 = F[s].t, T1 = F[e].t, n = Math.floor((T1 - T0) * HZ) + 1;
    if (T1 - T0 >= 1.0) {
      const G = []; let k = s;
      for (let i = 0; i < n; i++) { const t = T0 + i / HZ; while (k < e && F[k + 1].t < t) k++; const a = F[k], b = F[Math.min(e, k + 1)], u = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 0;
        const L = (f) => a[f] + u * (b[f] - a[f]); G.push({ kmh: L('kmh'), steer: L('steer'), w: L('w'), y: L('y'), pitch: L('pitch'), roll: L('roll'), ground: L('ground'), row: L('row'), hdgA: a.hdg, hdgB: b.hdg, u }); }
      const hdg = unwrap(G.map((g) => (Number.isFinite(g.hdgA) ? g.hdgA + g.u * (((g.hdgB - g.hdgA + 540) % 360) - 180) : NaN)));
      const nose = band(hdg), stb = band(G.map((g) => g.steer)), wb = band(G.map((g) => g.w));
      const y = G.map((g) => g.y), d = 3, vy = y.map((_, i) => (y[Math.min(n - 1, i + d)] - y[Math.max(0, i - d)]) / ((Math.min(n - 1, i + d) - Math.max(0, i - d)) / HZ));
      const ay = vy.map((_, i) => (vy[Math.min(n - 1, i + d)] - vy[Math.max(0, i - d)]) / ((Math.min(n - 1, i + d) - Math.max(0, i - d)) / HZ));
      for (let b0 = 0; b0 + HZ <= n; b0 += HZ) {
        const sl = (a) => a.slice(b0, b0 + HZ), mid = G[b0 + HZ / 2].row;
        if (!inRows(mid)) continue;
        const kmhB = [...sl(G.map((g) => g.kmh))].sort((p, q) => p - q)[HZ >> 1]; if (KMH && (kmhB < KMH[0] || kmhB > KMH[1])) continue;
        const ayb = sl(ay), aym = ayb.reduce((p, v) => p + v, 0) / HZ, spA = spec(detr(ayb));
        const gr = sl(G.map((g) => g.ground)), kmhMed = [...sl(G.map((g) => g.kmh))].sort((p, q) => p - q)[HZ >> 1];
        const grOK = kmhMed > 150 && gr.every(Number.isFinite) && gr.every((v) => v > -0.99);
        const spG = grOK ? spec(detr(gr)) : null;
        B.push({ mid, kmh: kmhMed, nose: p2p(sl(nose)), st: sl(stb), stRaw: sl(G.map((g) => g.steer)), w: sl(wb), wRaw: sl(G.map((g) => g.w)),
          aySd: sd(ayb.map((v) => v - aym)), ay15: spA.slice(1, 6).reduce((p, v) => p + v, 0),
          gSd: grOK ? sd(detr(gr)) : NaN, g15: grOK ? spG.slice(1, 6).reduce((p, v) => p + v, 0) : NaN,
          pSd: sd(detr(sl(G.map((g) => g.pitch)))), rSd: sd(detr(sl(G.map((g) => g.roll)))) });
        spA.forEach((v, i) => { sumSpec[i] += v; }); nSpec++;
      }
    }
    s = e + 1;
  }
}
const q = (a, p) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : 'na');
const row = (name, a, d = 2) => console.log(`${name.padEnd(44)} ${f(q(a, 0.5), d).padStart(9)} ${f(q(a, 0.9), d).padStart(9)}   (${a.filter(Number.isFinite).length} blocks)`);
const ms = (a) => { const m = a.reduce((p, v) => p + v, 0) / a.length; return a.reduce((p, v) => p + (v - m) ** 2, 0) / a.length; };
console.log(`# smooth706 ${mode} ${path.basename(path.resolve(src, mode === 'ai' ? '..' : '.'))}; ground rule ${mode === 'ai' ? gmode : 'air flag 0'}; rows ${process.env.ROWS || 'all'}; km/h ${process.env.KMH || 'all'}; ${B.length} blocks of 1 s`);
console.log(`${'measure'.padEnd(44)} ${'p50'.padStart(9)} ${'p90'.padStart(9)}`);
if (DUMP) fs.writeFileSync(DUMP, B.map((b) => b.mid.toFixed(1)).join(String.fromCharCode(10)));
if (B.length) {
  const mids = B.map((b) => b.mid); console.log(`block middles, rows ${f(Math.min(...mids), 0)}-${f(Math.max(...mids), 0)}`);
  row('km/h, block median', B.map((b) => b.kmh), 0);
  if (mode === 'ai') row('nose p2p, 2.5-7 Hz band (deg)', B.map((b) => b.nose));
  row('steer reversals per s (AC steer, wheel deg)', B.map((b) => revs(b.stRaw)), 1);
  row('steer band power (deg^2)', B.map((b) => ms(b.st)), 1);
  row('steer band p2p (wheel deg)', B.map((b) => p2p(b.st)), 1);
  if (mode === 'ai') { row('written 203 reversals per s (wheel deg)', B.map((b) => revs(b.wRaw)), 1); row('written 203 band power (deg^2)', B.map((b) => ms(b.w)), 1); }
  row('heave: vertical accel sd (m/s2)', B.map((b) => b.aySd));
  row('heave: vertical accel power 1-5 Hz (m2/s4)', B.map((b) => b.ay15));
  const pk = sumSpec.slice(1).reduce((m, v, i, a) => (v > a[m] ? i : m), 0) + 1;
  console.log(`${'heave: dominant frequency (summed spectra)'.padEnd(44)} ${String(pk).padStart(7)} Hz  (1 Hz bins, 1-20 Hz; ${nSpec} blocks)`);
  if (mode === 'ai') { row('height over road sd, >150 km/h blocks (m)', B.map((b) => b.gSd), 3); row('height over road power 1-5 Hz (m2 x 1e6)', B.map((b) => b.g15 * 1e6), 1); }
  row('pitch sd, detrended (deg)', B.map((b) => b.pSd));
  row('roll sd, detrended (deg)', B.map((b) => b.rSd));
}
