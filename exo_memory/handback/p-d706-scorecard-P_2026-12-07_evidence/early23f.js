// early23f.js (pane P, D706): the approach, rows A-B (default 100-215), of car 1 in E's record, by traversal: a traversal is a run of
// frames whose row rises from below A to B with no jump back over 50 and no gap over 0.1 s. Per row (every STEP), medians over the
// traversals on the road there (|206| <= 8): 206, mode (209, 212), beta (vdir - hdg, deg), beta* (p215 x 180/pi, mode-2 frames dropped;
// O section 54), beta - beta*, arm b's asked rate |G| x 211 x m (rad/s; m from his item 20, read in memory, never printed), km/h, psi.
// Numbers and rows only. usage: [A=100 B=215 STEP=5] node early23f.js <rec dir> <csp log> [label]
'use strict';
const fs = require('fs'), path = require('path');
const [dir, LOG, lab] = process.argv.slice(2), A = +(process.env.A || 100), B = +(process.env.B || 215), STEP = +(process.env.STEP || 5);
const vl = fs.readFileSync(LOG, 'utf8').split(/\r?\n/).find((l) => /\(car23\): his steer items \(his values/.test(l));
if (!vl) throw new Error('no line of his steer item values'); const i20 = /(?:^|[^0-9])20=([-0-9.eE+]+)/.exec(vl); if (!i20) throw new Error('item 20');
const M = 90 * +i20[1] / 180, D = Math.PI / 180;
const GK = [50, 115, 200, 285], GV = [2.42, 3.93, 5.03, 7.31];
const G = (k) => { if (k <= GK[0]) return GV[0]; for (let n = 1; n < GK.length; n++) if (k <= GK[n]) return GV[n - 1] + (GV[n] - GV[n - 1]) * (k - GK[n - 1]) / (GK[n] - GK[n - 1]); return GV[3]; };
let ix = null, hdr = null; const F = [];
for (const f of fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); if (!hdr) hdr = c[2].split(',').length + ' names, last ' + c[2].split(',').slice(-1)[0]; continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => (ix[k] ? +c[ix[k]] : NaN);
  F.push({ t: g('t'), m: g('p209'), z: g('p212'), r: g('p205'), o: g('p206'), kmh: g('kmh'), gas: g('gas'), brk: g('brake'), d: g('p211'), u: g('p203'), ff: g('p213'), s: g('p215'), hdg: g('hdg'), vdir: g('vdir') });
}
F.sort((a, b) => a.t - b.t);
const wrap = (a) => ((a + 540) % 360) - 180;
for (let i = 0; i < F.length; i++) { const q = F[i]; let a = i; while (a > 0 && q.t - F[a - 1].t <= 0.05) a--; let b = i; while (b < F.length - 1 && F[b + 1].t - q.t <= 0.05) b++;
  const dt = F[b].t - F[a].t; q.psi = dt > 0 && q.kmh > 20 ? Math.asin(Math.max(-1, Math.min(1, (F[b].o - F[a].o) / dt / (q.kmh / 3.6)))) / D : NaN;
  q.beta = wrap(q.vdir - q.hdg); q.bs = q.z !== 2 && Number.isFinite(q.s) ? q.s / D : NaN; q.rate = G(q.kmh) * q.d * M; const gg = G(q.kmh); q.lp = -gg * (q.u - q.d * M) + gg * q.ff; q.ffa = -gg * q.ff; q.bnd = 9.81 / Math.max(q.kmh / 3.6, 1); q.bind = Math.abs(q.lp) >= 0.95 * q.bnd ? 1 : 0; }
const T = []; let cur = null;
for (let i = 0; i < F.length; i++) { const q = F[i], p = F[i - 1];
  const brk = !p || q.t - p.t > 0.1 || q.r < p.r - 50;
  if (brk) { if (cur && cur.top >= A + STEP) T.push(cur); cur = q.r < A ? { at: new Map(), top: q.r, ok: true } : null; continue; }
  if (!cur) { if (q.r < A) cur = { at: new Map(), top: q.r }; continue; }
  if (q.r > B + 5) { T.push(cur); cur = null; continue; }
  cur.top = Math.max(cur.top, q.r);
  if (Math.abs(q.o) <= 8) for (let R = A; R <= B; R += STEP) if (Math.abs(q.r - R) <= 2) { const b = cur.at.get(R); if (!b || Math.abs(q.r - R) < Math.abs(b.r - R)) cur.at.set(R, q); }
}
const med = (a) => { const s = a.filter((x) => Number.isFinite(x)).sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
const f = (x, n = 2) => (Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(n) : '-');
console.log(`${lab || dir}: header ${hdr}; ${T.length} traversals reaching row ${A + STEP} from below row ${A}`);
console.log('row | n | km/h | gas | brake | 206 | 209 | 212 | beta | beta* | beta-beta* | rate (b) | psi | ff ask | line part | bound | at bound');
for (let R = A; R <= B; R += STEP) { const qs = T.map((t) => t.at.get(R)).filter(Boolean); const md = (k) => med(qs.map((q) => q[k]));
  console.log(`${R} | ${qs.length} | ${md('kmh').toFixed(0)} | ${md('gas').toFixed(2)} | ${md('brk').toFixed(2)} | ${f(md('o'))} | ${f(md('m'), 0)} | ${f(md('z'), 0)} | ${f(md('beta'), 1)} | ${f(md('bs'), 1)} | ${f(med(qs.map((q) => q.beta - q.bs)), 1)} | ${f(md('rate'), 3)} | ${f(md('psi'), 1)} | ${f(md('ffa'), 3)} | ${f(md('lp'), 3)} | ${md('bnd').toFixed(3)} | ${qs.filter((q) => q.bind).length}/${qs.length}`); }
