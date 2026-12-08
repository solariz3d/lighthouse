'use strict';
// score21b.js (pane P, D706): car21b's run, lap by lap and arm by arm, and every frame of its timed laps against his envelope.
// - Laps: the record's E lap events for car 1 (lap=N;ms=T); a lap runs from t1 - T to t1.
// - Arms: O's armsplit (module), cut at the record's jumps, the log's tows and the laps; a lap's arm is the one pass that covers it.
// - O's falsifier (readcar0-O section 69): for each clean lap, the car's "pass end, arm X" log line at that lap's end names armsplit's
//   label for that lap, and there is one such line at that lap end, not more.
// - Departures: a tow or a put-back inside a lap (B section 10.4's F).
// - The envelope: every frame of the timed laps, resampled to his replays' 0.015 s, by envelope.js's kinematics, gearing class and
//   check(). A second reading, for frames check() calls unseen: the loosest of his limits over every gear he has in that gearing and band
//   (anyGearBound), so a frame out of it is out whatever gear it ran.
// Prints counts, times, rows, km/h and shares; never a position, never his limit values.
// usage: node score21b.js <rec dir> <the car's t180_arms.txt> <the run's CSP log> <armsplit.js> <envelope dir (envelope.js)> <envelope out dir>
const fs = require('fs'), path = require('path');

const wrap = (d) => ((d + 540) % 360) - 180;

// the lap's arm: the passes overlapping [t0, t1] by more than tol s; one pass is the lap's arm, more is a lap cut in two
function lapArm(lap, passes, tol = 0.05) {
  const ov = passes.filter((p) => Math.min(p.t1, lap.t1) - Math.max(p.t0, lap.t0) > tol);
  return ov.length === 1 ? { arm: ov[0].arm, pass: ov[0].pass, n: 1 } : { arm: null, pass: null, n: ov.length };
}
// the pass-end lines at a lap's end: those within tol s of t1
function endLines(lap, lines, tol = 0.5) { return lines.filter((l) => Math.abs(l.t - lap.t1) <= tol); }
// O's falsifier on one clean lap: true when exactly one pass-end line sits at its end and it names the lap's arm
function falsifierHolds(lap, arm, lines) { const e = endLines(lap, lines); return e.length === 1 && e[0].arm === arm; }
// the loosest limits over every gear of his in that gearing and band (cells not thin, limits known)
function anyGearBound(env, gearing, b) {
  let accel = -Infinity, brake = Infinity, course = -Infinity, latg = -Infinity, n = 0;
  for (const [k, c] of env.cells) { const [g, bb] = k.split('|'); if (g !== gearing || +bb !== b || c.thin) continue; n++;
    if (Number.isFinite(c.accel)) accel = Math.max(accel, c.accel); if (Number.isFinite(c.brake)) brake = Math.min(brake, c.brake);
    course = Math.max(course, c.course); latg = Math.max(latg, c.latg); }
  return n ? { accel: accel === -Infinity ? NaN : accel, brake: brake === Infinity ? NaN : brake, course, latg } : null;
}
function checkAnyGear(f, env, E) {
  const b = E.band(f.v, env.opts.width); const B = b === null ? null : anyGearBound(env, f.gearing, b);
  if (!B) return ['unseen']; if (!Number.isFinite(f.acc)) return ['unread'];
  const out = [];
  if (f.acc > 0 && !Number.isFinite(B.accel)) out.push('unseen'); else if (f.acc > B.accel) out.push('accel');
  if (f.acc < 0 && !Number.isFinite(B.brake)) out.push('unseen'); else if (f.acc < B.brake) out.push('brake');
  if (Math.abs(f.course) > B.course) out.push('course');
  if (Math.abs(f.latg) > B.latg) out.push('latg');
  if (Math.abs(f.beta) >= env.opts.slideMin) { const s = env.slide.get(`${f.gearing}|${b}|${E.band(Math.abs(f.beta), env.opts.betaW)}`);
    if (!s || s.thin) out.push('unseen'); else if (f.acc > s.keep) out.push('slide'); }
  return [...new Set(out)];
}
// the first frame at or after each tick of dt
function resample(F, dt) { const out = []; let next = -Infinity; for (const q of F) if (q.tt >= next) { out.push(q); next = (out.length === 1 ? q.tt : next) + dt; } return out; }
function loadEnv(dir) {
  const opts = JSON.parse(fs.readFileSync(path.join(dir, 'envelope_opts.json'), 'utf8')), cells = new Map(), slide = new Map();
  const rows = (f) => fs.readFileSync(path.join(dir, f), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split('\t'));
  for (const c of rows('envelope_cells.tsv')) cells.set(`${c[0]}|${c[1]}|${c[2]}`, { n: +c[3], thin: c[4] === '1', accel: Number(c[5]), brake: Number(c[6]), course: +c[7], latg: +c[8] });
  for (const c of rows('envelope_slide.tsv')) slide.set(`${c[0]}|${c[1]}|${c[2]}`, { n: +c[3], thin: c[4] === '1', keep: +c[5] });
  const sigs = rows('gearing.tsv').map((c) => ({ replay: c[0], gearing: c[2], sig: JSON.parse(c[3]) }));
  return { opts, cells, slide, sigs };
}
module.exports = { lapArm, endLines, falsifierHolds, anyGearBound, checkAnyGear, resample };

if (require.main === module) {
  const [recDir, armsF, logF, armsplitF, envDir, outDir] = process.argv.slice(2);
  if (!outDir) { console.error('usage: node score21b.js <rec dir> <t180_arms.txt> <CSP log> <armsplit.js> <envelope dir> <envelope out dir>'); process.exit(2); }
  const AS = require(path.resolve(armsplitF)), E = require(path.resolve(envDir, 'envelope.js'));
  const logText = fs.readFileSync(logF, 'utf8'), log = AS.readLog(logText), laps0 = AS.readLaps(recDir, 1);
  const rows = AS.parseTable(fs.readFileSync(armsF, 'utf8')), samples = AS.readCar(recDir, 1);
  const passes = AS.label(samples, AS.split(samples, [...log.tows, ...laps0]), rows, 1);
  // the car's pass-end lines, on the record's clock (armsplit's zero)
  const LOG_T = /^\s*([0-9a-f]+)\s+\S+\s/, PE = /\(car21b\): pass end, arm (\S+?):/;
  const lines = []; for (const l of logText.split(/\r?\n/)) { const m = l.match(LOG_T), p = l.match(PE); if (m && p) lines.push({ t: parseInt(m[1], 16) / 1000 - log.zero, arm: p[1] }); }
  // the record: lap events and frames of car 1
  let ix = null, ixE = null; const F = [], LE = [];
  for (const f of fs.readdirSync(recDir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort()) for (const l of fs.readFileSync(path.join(recDir, f), 'utf8').split(/\r?\n/)) {
    const c = l.split('\t');
    if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
    if (c[0] === 'H' && c[1] === 'cols_E') { ixE = {}; c[2].split(',').forEach((k, j) => { ixE[k] = j + 1; }); continue; }
    if (c[0] === 'E' && ixE && c[ixE.car] === '1' && c[ixE.kind] === 'lap') { const m = /lap=(\d+);ms=(\d+)/.exec(c[ixE.info]); if (m) LE.push({ lap: +m[1], ms: +m[2], t1: +c[ixE.t], t0: +c[ixE.t] - +m[2] / 1000 }); continue; }
    if (c[0] !== 'A' || !ix || c[ix.car] !== '1') continue; const g = (k) => +c[ix[k]];
    const air = [0, 1, 2, 3].filter((k) => g('lk' + k) <= 0.001 && g('st' + k) <= 0.012).length;
    F.push({ tt: g('t'), x: g('x'), y: g('y'), z: g('z'), v: g('kmh'), gear: g('gear'), rpm: g('rpm'), gas: g('gas'), brake: g('brake'), air, row: g('p205'),
      beta: wrap(g('vdir') - g('hdg')), srMax: Math.max(...[0, 1, 2, 3].map((k) => Math.abs(g('sr' + k)))) });
  }
  F.sort((a, b) => a.tt - b.tt);
  const say = (s) => console.log(s);
  say(`record: car 1, ${F.length} frames, ${LE.length} lap events; armsplit: ${passes.length} passes; log: ${log.tows.length} tows, ${log.putbacks.length} put-backs, ${lines.length} pass-end lines`);
  // 1. the laps
  say('\n| lap | time s | arm (armsplit) | passes over it | tows / put-backs in it | pass-end lines at its end | O\'s falsifier |');
  const L = LE.map((l) => { const a = lapArm(l, passes), tw = log.tows.filter((t) => t > l.t0 && t < l.t1).length, pb = log.putbacks.filter((t) => t > l.t0 && t < l.t1).length;
    const e = endLines(l, lines), clean = tw === 0 && pb === 0 && a.n === 1;
    const fz = clean ? (falsifierHolds(l, a.arm, lines) ? 'holds' : 'BROKEN') : 'not a clean lap';
    say(`| ${l.lap} | ${(l.ms / 1000).toFixed(3)} | ${a.arm || '-'} | ${a.n} | ${tw} / ${pb} | ${e.map((x) => x.arm).join(', ') || 'none'} | ${fz} |`);
    return { ...l, arm: a.arm, clean, tows: tw, putbacks: pb, fz }; });
  const lone = lines.filter((x) => !LE.some((l) => Math.abs(x.t - l.t1) <= 0.5));
  say(`pass-end lines at no lap end: ${lone.length}${lone.length ? ' (' + lone.map((x) => `${x.arm} at ${x.t.toFixed(1)} s`).join('; ') + ')' : ''}`);
  // 2. per arm
  const arms = [...new Set(rows.map((r) => r.id))];
  say('\n| arm | timed laps (lap: s) | mean s | against lap A 88.534 | against the ideal 87.861 | departures |');
  for (const a of arms) { const ls = L.filter((l) => l.arm === a && l.lap >= 2), cl = ls.filter((l) => l.clean); const m = cl.length ? cl.reduce((s, l) => s + l.ms, 0) / 1000 / cl.length : NaN;
    say(`| ${a} | ${ls.map((l) => `${l.lap}: ${(l.ms / 1000).toFixed(3)}${l.clean ? '' : ' (not clean)'}`).join(', ') || '-'} | ${Number.isFinite(m) ? m.toFixed(3) : '-'} | ${Number.isFinite(m) ? (m - 88.534 >= 0 ? '+' : '') + (m - 88.534).toFixed(3) : '-'} | ${Number.isFinite(m) ? (m - 87.861 >= 0 ? '+' : '') + (m - 87.861).toFixed(3) : '-'} | ${ls.filter((l) => !l.clean).length} |`); }
  say(`LAPS lines for sec37b: ${arms.map((a) => `${a}=${L.filter((l) => l.arm === a && l.lap >= 2 && l.clean).map((l) => l.lap).join(',')}`).join(' ')}`);
  // 3. the envelope
  const ENV = loadEnv(outDir); const env = { opts: ENV.opts, cells: ENV.cells, slide: ENV.slide };
  const R = resample(F, 0.015); E.kinematics(R, 0.015);
  const inLap = (q) => L.find((l) => l.lap >= 2 && q.tt >= l.t0 && q.tt < l.t1);
  const sigOf = (fr) => E.gearSignature(fr);
  const classOf = (sig) => [...new Set(ENV.sigs.filter((s) => E.sameGearing(sig, s.sig, 0.02)).map((s) => s.gearing))];
  const g13 = ENV.sigs.filter((s) => s.gearing === 'G13').map((s) => s.sig);
  const scale = (sig) => { const r = []; for (const g of Object.keys(sig)) { const v = g13.map((s) => s[g]).filter(Number.isFinite).sort((a, b) => a - b); if (v.length) r.push(`${g}: ${Math.abs(sig[g] / v[v.length >> 1] - 1) <= 0.02 ? "within 2%" : "differs by more than 2%"}`); } return r.join(', '); };
  const sigAll = sigOf(R.filter((q) => inLap(q)));
  say(`\ngearing: the car's signature over its timed laps has ${Object.keys(sigAll).length} gears (${Object.keys(sigAll).join(',') || 'none'}); classes it matches: ${classOf(sigAll).join(', ') || 'none'}; its rpm per km/h against G13 (lap A), by gear: ${scale(sigAll) || '-'}`);
  for (const a of arms) { const s = sigOf(R.filter((q) => { const l = inLap(q); return l && l.arm === a; })); say(`  arm ${a}: ${Object.keys(s).length} gears (${Object.keys(s).join(',') || 'none'}); classes ${classOf(s).join(', ') || 'none'}; against G13 ${scale(s) || '-'}`); }
  const G = classOf(sigAll); const gearing = G.length === 1 ? G[0] : null;
  say(`judged as: ${gearing || 'no class of his (every frame unseen under check)'}; the second reading uses G13, his TH gearing, gear-free`);
  const tally = (by, k, why) => { by[k] = by[k] || { n: 0, out: 0, r: {} }; by[k].n++; if (why.length) by[k].out++; for (const w of why) by[k].r[w] = (by[k].r[w] || 0) + 1; };
  const T1 = {}, T2 = {}, secOut = {};
  const SEC = [9150, 200, 1650, 2000, 2200, 2700, 3100, 3450, 3700, 4050, 4450, 4750, 4980, 5200, 5502, 5700, 6250, 6800, 7230, 7700, 8100, 8400];
  const secOf = (r) => { if (r >= 9150 || r < 200) return 1; for (let k = SEC.length - 1; k >= 1; k--) if (r >= SEC[k]) return k + 1; return 1; };
  for (const q of R) { const l = inLap(q); if (!l || !l.clean) continue;
    const w1 = E.check({ ...q, gearing }, env); tally(T1, l.arm, w1);
    const w2 = checkAnyGear({ ...q, gearing: 'G13' }, env, E); tally(T2, l.arm, w2);
    const hard = w2.filter((w) => w !== 'unseen' && w !== 'unread'); if (hard.length) { const k = `${l.arm}|${secOf(q.row)}`; secOut[k] = secOut[k] || {}; for (const w of hard) secOut[k][w] = (secOut[k][w] || 0) + 1; } }
  const pc = (a, b) => (b ? (100 * a / b).toFixed(2) + '%' : '-');
  const show = (T, lab) => { say(`\n${lab}\n| arm | frames | flagged | by reason |`); for (const a of arms) { const t = T[a]; if (!t) { say(`| ${a} | 0 | - | - |`); continue; }
    say(`| ${a} | ${t.n} | ${t.out} (${pc(t.out, t.n)}) | ${Object.entries(t.r).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v} (${pc(v, t.n)})`).join(', ')} |`); } };
  show(T1, `check() against the car's own gearing class (${gearing || 'none'}), clean timed laps, frames at 0.015 s`);
  show(T2, 'the second reading: G13, the loosest of his gears in the band (a frame out here is out in any gear)');
  say('\nthe second reading, frames out by section (accel, brake, course, latg, slide; unseen and unread left out)\n| arm | sections with frames out (section: count by reason) |');
  for (const a of arms) { const ks = Object.keys(secOut).filter((k) => k.startsWith(a + '|')).sort((x, y) => +x.split('|')[1] - +y.split('|')[1]);
    say(`| ${a} | ${ks.map((k) => `${k.split('|')[1]}: ${Object.entries(secOut[k]).map(([w, v]) => `${w} ${v}`).join(' ')}`).join('; ') || 'none'} |`); }
}
