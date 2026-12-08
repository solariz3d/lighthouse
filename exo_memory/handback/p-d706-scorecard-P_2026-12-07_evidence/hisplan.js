'use strict';
// hisplan.js (scratch): his lap A read two ways, the body-frame course rate (his envelope's) and the plan heading of the positions
// (what car21's record allows), each against G13's gear-free bound, by TH section. Tells whether the plan reading flags his own lap.
const fs = require('fs'), path = require('path'); const E = require('../envelope/envelope.js'), S = require('./score21b.js');
const [ana, prof, rep, envOut] = process.argv.slice(2); const { series } = require(path.resolve(ana));
const P = fs.readFileSync(prof, 'utf8').trim().split(/\r?\n/); const hd = P[0].split(','); const ci = (k) => hd.indexOf(k);
const pr = P.slice(1).map((l) => { const c = l.split(','); return { x: +c[ci('x')], z: +c[ci('z')] }; });
const SEC = [9150, 200, 1650, 2000, 2200, 2700, 3100, 3450, 3700, 4050, 4450, 4750, 4980, 5200, 5502, 5700, 6250, 6800, 7230, 7700, 8100, 8400];
const secOf = (r) => { if (r >= 9150 || r < 200) return 1; for (let k = SEC.length - 1; k >= 1; k--) if (r >= SEC[k]) return k + 1; return 1; };
const S0 = series(rep, 0); const lap = S0.laps.reduce((m, l) => (Math.abs(l.time - 88534) < Math.abs(m.time - 88534) ? l : m));
const mk = () => { const fr = []; let tt = 0, pt = null; for (let i = 1; i < S0.n - 1; i++) { const o = S0.rows[i]; if (!o) continue; const d = pt === null ? 0 : o.t - pt; tt += pt === null ? 0 : (d > 0 && d < 10 * S0.dt ? d : S0.dt); pt = o.t;
  fr.push({ i, tt, x: o.x, y: o.y, z: o.z, v: o.v, air: o.air, gear: o.gear, beta: o.beta, gas: o.gas, brake: o.brake, cr: Number.isFinite(o.courseRate) ? o.courseRate : NaN }); } return fr; };
const body = mk(), plan = mk().map((q) => { delete q.cr; return q; }); E.kinematics(body, S0.dt); E.kinematics(plan, S0.dt);
const ENV = (() => { const opts = JSON.parse(fs.readFileSync(path.join(envOut, 'envelope_opts.json'), 'utf8')), cells = new Map(), slide = new Map(); const rows = (f) => fs.readFileSync(path.join(envOut, f), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split('\t'));
  for (const c of rows('envelope_cells.tsv')) cells.set(`${c[0]}|${c[1]}|${c[2]}`, { n: +c[3], thin: c[4] === '1', accel: Number(c[5]), brake: Number(c[6]), course: +c[7], latg: +c[8] });
  for (const c of rows('envelope_slide.tsv')) slide.set(`${c[0]}|${c[1]}|${c[2]}`, { n: +c[3], thin: c[4] === '1', keep: +c[5] }); return { opts, cells, slide }; })();
const near = (q) => { let b = Infinity, bi = -1; for (let i = 0; i < pr.length; i++) { const d = (pr[i].x - q.x) ** 2 + (pr[i].z - q.z) ** 2; if (d < b) { b = d; bi = i; } } return bi + 1; };
const T = {}; let n = 0;
for (let j = 0; j < body.length; j++) { const q = body[j]; if (q.i < lap.from || q.i >= lap.to) continue; n++; const s = secOf(near(q)); T[s] = T[s] || { n: 0, b: 0, p: 0, ratio: [] }; T[s].n++;
  const wb = S.checkAnyGear({ ...q, gearing: 'G13' }, ENV, E).filter((w) => w === 'course' || w === 'latg'), wp = S.checkAnyGear({ ...plan[j], gearing: 'G13' }, ENV, E).filter((w) => w === 'course' || w === 'latg');
  if (wb.length) T[s].b++; if (wp.length) T[s].p++; if (Math.abs(q.course) > 20 && Number.isFinite(plan[j].course)) T[s].ratio.push(Math.abs(plan[j].course) / Math.abs(q.course)); }
console.log(`his lap A, ${n} frames; frames out on course or latg (G13, gear-free): body-frame reading / plan reading; median |plan| / |body| course rate where |body| > 20 deg/s`);
for (const s of Object.keys(T).sort((a, b) => a - b)) { const t = T[s]; const r = t.ratio.sort((a, b) => a - b); console.log(`  sec ${s}: ${t.n} frames, out ${t.b} / ${t.p}; plan/body ${r.length ? r[r.length >> 1].toFixed(2) : '-'}`); }
