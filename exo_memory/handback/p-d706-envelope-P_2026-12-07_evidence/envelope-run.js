'use strict';
// envelope-run.js (pane P, D706): his replays -> the envelope (keyed by gearing, speed band, gear) and his ideal TH lap, by envelope.js's
// rules. Every output stays in scratch: his lap data and his car's values never go into git. Replays, cars, drivers and tracks are named
// by a 6-hex sha256 label of the file name (or id), never by name.
// usage: node envelope-run.js <analyze.js> <TH profile csv> <replay dir> <out dir> <lap A's replay file name>
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const E = require('./envelope.js');
const [anaF, profF, repDir, outDir, refName] = process.argv.slice(2);
if (!refName) { console.error('usage: node envelope-run.js <analyze.js> <TH profile csv> <replay dir> <out dir> <lap A replay name>'); process.exit(2); }
const { series } = require(path.resolve(anaF));
if (!process.env.TH_FILE_RE) throw new Error("set TH_FILE_RE: the pattern of the TH replay file names (kept out of this file)");
const TH_RE = new RegExp(process.env.TH_FILE_RE, "i");
// PLAN=1: the course rate from the plan heading of the positions, for a record that carries no body-frame rate (a record read the same way)
if (process.env.PLAN === "1") console.error("PLAN=1: course rate from the plan heading of the positions");
const h6 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, 6);
const SEC = [9150, 200, 1650, 2000, 2200, 2700, 3100, 3450, 3700, 4050, 4450, 4750, 4980, 5200, 5502, 5700, 6250, 6800, 7230, 7700, 8100, 8400];
// sector k runs from gate SEC[k] to SEC[k+1]; k = 0 is C's section 1 (9150 -> 200), as in P §35-37
const LAB = { c94d96: ['A', 0], '10063b': ['B', 0], ab476e: ['C', 0], c81fd3: ['D', 0], '52e281': ['E', 1] }; // F is 52e281 lap index 2

// the TH profile: points, gates, and a grid for the distance to the layout
const P = fs.readFileSync(profF, 'utf8').trim().split(/\r?\n/); const hd = P[0].split(','); const ci = (k) => { const i = hd.indexOf(k); if (i < 0) throw new Error('profile: no ' + k); return i; };
const prof = P.slice(1).map((l) => { const c = l.split(','); return { x: +c[ci('x')], y: +c[ci('y')], z: +c[ci('z')] }; });
if (prof.length !== 9629) throw new Error('profile: expected 9629 rows, got ' + prof.length);
const gates = SEC.map((r) => { const a = prof[r - 1], b = prof[r + 1], p = prof[r]; return { x: p.x, y: p.y, z: p.z, dx: b.x - a.x, dz: b.z - a.z }; });
const CELL = 20, grid = new Map(); prof.forEach((p, i) => { const k = `${Math.floor(p.x / CELL)},${Math.floor(p.z / CELL)}`; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); });
function off(q) { const gx = Math.floor(q.x / CELL), gz = Math.floor(q.z / CELL); let best = Infinity;
  for (let r = 1; r <= 3 && best > (r - 1) * CELL; r++) { best = Infinity; for (let a = gx - r; a <= gx + r; a++) for (let b = gz - r; b <= gz + r; b++) for (const i of grid.get(`${a},${b}`) || []) { const p = prof[i]; const d = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z); if (d < best) best = d; } }
  return best; }

const files = fs.readdirSync(repDir).filter((n) => n.endsWith('.acreplay')).sort();
if (!files.includes(refName)) throw new Error('lap A replay not in the folder');
const ref = series(path.join(repDir, refName), 0); const CAR = h6(ref.car.carId), DRV = h6(ref.car.driver);
fs.mkdirSync(outDir, { recursive: true });
const log = []; const say = (s) => { log.push(s); console.log(s); };
say(`his car ${CAR}, driver ${DRV} (lap A's car 0); ${files.length} replays in the folder`);

const reps = [], seenSha = new Map();
for (const f of files) {
  const sha = crypto.createHash('sha256').update(fs.readFileSync(path.join(repDir, f))).digest('hex');
  if (seenSha.has(sha)) { reps.push({ id: h6(f), skip: `the same bytes as ${seenSha.get(sha)}` }); continue; } seenSha.set(sha, h6(f));
  let S; try { S = series(path.join(repDir, f), 0); } catch (e) { say(`${h6(f)} unreadable: ${e.message.slice(0, 60)}`); continue; }
  const car = h6(S.car.carId), drv = h6(S.car.driver);
  if (car !== CAR || drv !== DRV) { reps.push({ id: h6(f), skip: `car ${car} driver ${drv}` }); continue; }
  // time: the replay's own lap clock (AC's lap timer, ms), continued across its resets. The header's interval x frames agrees with it
  // (lap A: 5902 frames x 0.015 s = 88.530 s against AC's 88.534), so either base would do; the lap clock is the one used
  const fr = []; let tt = 0, pt = null; for (let i = 1; i < S.n - 1; i++) { const o = S.rows[i]; if (!o) continue;
    const d = pt === null ? 0 : o.t - pt; tt += pt === null ? 0 : (d > 0 && d < 10 * S.dt ? d : S.dt); pt = o.t;
    fr.push({ i, tt, x: o.x, y: o.y, z: o.z, v: o.v, air: o.air, gear: o.gear, rpm: o.rpm, srMax: Math.max(...['FL', 'FR', 'RL', 'RR'].map((k) => Math.abs(o['sr' + k]))), beta: o.beta, gas: o.gas, brake: o.brake, ...(process.env.PLAN === "1" ? {} : { cr: Number.isFinite(o.courseRate) ? o.courseRate : NaN }) }); }
  const sig = E.gearSignature(fr);
  E.kinematics(fr, S.dt);
  const th = TH_RE.test(f); // the TH label's file pattern comes from the environment, so no track name is written here
  reps.push({ id: h6(f), track: h6(S.H.track + '|' + S.H.config), th, dt: S.dt, n: fr.length, sig, laps: S.laps,
    fr: fr.map((q) => ({ v: q.v, gear: q.gear, acc: q.acc, course: q.course, latg: q.latg, beta: q.beta, gas: q.gas, brake: q.brake })),
    thFr: th ? fr.map((q) => ({ i: q.i, tt: q.tt, x: q.x, y: q.y, z: q.z, v: q.v, air: q.air })) : null });
}
const used = reps.filter((r) => !r.skip);
const cls = E.classify(used.map((r) => r.sig), 0.02); used.forEach((r, i) => { r.gearing = cls[i]; });
// the signatures are his car's gearing: scratch only
fs.writeFileSync(path.join(outDir, 'gearing.tsv'), 'replay\ttrack\tgearing\tsignature (rpm per km/h by gear)\n' + used.map((r) => `${r.id}\t${r.track}\t${r.gearing}\t${JSON.stringify(r.sig)}`).join('\n') + '\n');
const G = [...new Set(cls.filter(Boolean))];
say(`replays of his car: ${used.length} (skipped as another car or driver: ${reps.filter((r) => r.skip).length}); gearing classes: ${G.length}; replays with no readable gearing: ${used.filter((r) => !r.gearing).length}`);
for (const g of G) { const rs = used.filter((r) => r.gearing === g); say(`  ${g}: ${rs.length} replays, ${new Set(rs.map((r) => r.track)).size} tracks, ${rs.reduce((s, r) => s + r.fr.filter((q) => Number.isFinite(q.acc)).length, 0)} frames read; TH replays ${rs.filter((r) => r.th).length}`); }

// the envelope
const all = []; for (const r of used) if (r.gearing) for (const q of r.fr) all.push({ ...q, gearing: r.gearing });
const env = E.buildEnvelope(all, {});
const ord = (a, b) => { const [ga, ba, xa] = a.split('|'), [gb, bb, xb] = b.split('|'); return ga.localeCompare(gb) || +ba - +bb || +xa - +xb; };
fs.writeFileSync(path.join(outDir, 'envelope_cells.tsv'), 'gearing\tband_kmh\tgear\tn\tthin\taccel_p99\tbrake_p01\tcourse_p99_dps\tlatg_p99\taccel_max\tbrake_min\n' +
  [...env.cells.keys()].sort(ord).map((k) => { const c = env.cells.get(k); return `${k.split('|').join('\t')}\t${c.n}\t${c.thin ? 1 : 0}\t${c.accel.toFixed(2)}\t${c.brake.toFixed(2)}\t${c.course.toFixed(1)}\t${c.latg.toFixed(3)}\t${c.accMax.toFixed(2)}\t${c.brakeMax.toFixed(2)}`; }).join('\n') + '\n');
fs.writeFileSync(path.join(outDir, 'envelope_slide.tsv'), 'gearing\tband_kmh\tbeta_band_deg\tn\tthin\tkeep_p99\n' +
  [...env.slide.keys()].sort(ord).map((k) => { const s = env.slide.get(k); return `${k.split('|').join('\t')}\t${s.n}\t${s.thin ? 1 : 0}\t${s.keep.toFixed(2)}`; }).join('\n') + '\n');
fs.writeFileSync(path.join(outDir, 'envelope_opts.json'), JSON.stringify(env.opts, null, 1) + '\n');
say(`envelope: ${env.cells.size} cells (${[...env.cells.values()].filter((c) => !c.thin).length} of at least ${env.opts.minN} frames), ${env.slide.size} slide cells (${[...env.slide.values()].filter((c) => !c.thin).length} not thin); options ${JSON.stringify(env.opts)}`);

// the ideal TH lap
const T = [];
for (const r of used.filter((x) => x.th)) {
  const tr = E.traverses(r.thFr, gates, off, { W: 25, H: 8, maxD: 12, p95: 8, maxS: 60 });
  for (const t of tr) { const q0 = r.thFr.find((q) => q.tt >= t.t1); const i0 = q0 ? q0.i : -1; /* a traverse belongs to the lap it ends in (sector 1 crosses the line) */ const li = r.laps.findIndex((l) => i0 >= l.from && i0 < l.to);
    let lab = `${r.id}:L${li}`; const m = LAB[r.id]; if (m && li === m[1]) lab = m[0]; if (r.id === '52e281' && li === 2) lab = 'F';
    T.push({ ...t, lap: lab, gearing: r.gearing, replay: r.id }); }
}
fs.writeFileSync(path.join(outDir, 'traverses.tsv'), 'sector\tlap\tgearing\ttime_s\tvalid\tmax_off_m\tp95_off_m\n' + T.map((t) => `${t.k + 1}\t${t.lap}\t${t.gearing}\t${t.time.toFixed(3)}\t${t.valid ? 1 : 0}\t${t.maxOff.toFixed(1)}\t${t.p95Off.toFixed(1)}`).join('\n') + '\n');
const N = SEC.length;
say(`\nTH traverses: ${T.length} (valid ${T.filter((t) => t.valid).length}) from ${used.filter((x) => x.th).length} TH replays of his car`);
for (const L of ['A', 'B', 'C', 'D', 'E', 'F']) { const ts = T.filter((t) => t.lap === L); const ks = new Set(ts.map((t) => t.k));
  say(`  lap ${L}: sectors read ${ks.size} of ${N}, valid ${ts.filter((t) => t.valid).length}; ${ks.size === N ? `sum of its sectors ${ts.reduce((s, t) => s + t.time, 0).toFixed(3)} s` : ''}; invalid: ${ts.filter((t) => !t.valid).map((t) => t.k + 1).join(',') || 'none'}`); }
function ideal(lab, filt) { try { const I = E.idealLap(T.filter(filt), N);
  say(`\nideal lap, ${lab}: ${I.time.toFixed(3)} s`); say('| sector (rows) | best s | from | lap A s |');
  const A = T.filter((t) => t.lap === 'A');
  I.sectors.forEach((s) => { const a = A.find((t) => t.k === s.k); say(`| ${s.k + 1} (${SEC[s.k]}-${SEC[(s.k + 1) % N]}) | ${s.time.toFixed(3)} | ${s.lap} | ${a ? a.time.toFixed(3) + (a.valid ? '' : ' (invalid)') : '-'} |`); });
  return I; } catch (e) { say(`\nideal lap, ${lab}: none (${e.message})`); return null; } }
const CUR = new Set(used.filter((r) => r.id === 'c94d96' || r.id === '10063b').map((r) => r.track));
say(`
the current layout: the configs of laps A and B (${[...CUR].join(', ')}); TH replays of his car on it: ${used.filter((r) => r.th && CUR.has(r.track)).length}, on other configs: ${used.filter((r) => r.th && !CUR.has(r.track)).length}`);
const trackOf = new Map(used.map((r) => [r.id, r.track]));
const I0 = ideal('THE IDEAL LAP: every valid traverse of his car on the current layout', (t) => CUR.has(trackOf.get(t.replay)));
const I1 = ideal('every valid traverse of his car on any TH config (older configs included)', () => true);
const I2 = ideal('his six laps A-F only', (t) => 'ABCDEF'.includes(t.lap) && t.lap.length === 1);
const gA = (used.find((r) => r.id === 'c94d96') || {}).gearing;
const I3 = ideal(`lap A's gearing (${gA}) only`, (t) => t.gearing === gA);
fs.writeFileSync(path.join(outDir, 'run.out'), log.join('\n') + '\n');
// self-check: his own frames against the envelope built from them (a p99/p1 limit flags about 1% of a cell's frames by construction)
{ const cnt = {}; let n = 0, out = 0; const thCnt = {}; let thn = 0, thout = 0;
  for (const r of used) { if (!r.gearing) continue; const cur = r.th && CUR.has(r.track);
    for (const q of r.fr) { if (!Number.isFinite(q.acc) || !Number.isFinite(q.course)) continue; const why = E.check({ ...q, gearing: r.gearing }, env);
      n++; if (why.length) out++; for (const w of why) cnt[w] = (cnt[w] || 0) + 1;
      if (cur) { thn++; if (why.length) thout++; for (const w of why) thCnt[w] = (thCnt[w] || 0) + 1; } } }
  const pc = (a, b) => (100 * a / b).toFixed(2) + '%';
  say(`\nself-check, his own frames against his envelope: ${n} frames read, ${out} flagged (${pc(out, n)}); by reason ${Object.entries(cnt).map(([k, v]) => `${k} ${pc(v, n)}`).join(', ')}`);
  say(`  his TH frames on the current layout: ${thn} read, ${thout} flagged (${pc(thout, thn)}); by reason ${Object.entries(thCnt).map(([k, v]) => `${k} ${pc(v, thn)}`).join(', ')}`); }
fs.writeFileSync(path.join(outDir, 'run.out'), log.join('\n') + '\n');
