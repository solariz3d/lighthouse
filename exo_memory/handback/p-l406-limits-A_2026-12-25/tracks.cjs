'use strict';
// tracks.cjs: the builder's own track check over saved documents, one car beside another, READ ONLY.
//
// It asks one question: with this car instead of that one, which places on which saved track change colour?
// The check is the page's (app/validate-ui/checkjob.js, line for line), with a car handed to it; a document is only read.
//
//   node tracks.cjs --checkout <builder checkout> [--tracks <folder>] [--only <part of a name>] [--cars old,new,gas]
//                   [--gas-share 0.5] [--out <file.json>] [--quiet]
//
//   --checkout   the builder tree whose check is run (its own MACH6 is the car called "new")
//   --tracks     the folder of .t180track files; default the app's own tracks folder
//   --only       run only the tracks whose file name holds this text
//   --cars       which cars, in order; the first is what the others are compared with. Known:
//                  own   the checkout's own car, nothing handed in (use it on a base checkout as the control for "old")
//                  old   the car up to v0.12.0 as the checker held it: 200 N per m/s on 850 kg, no share
//                  new   the checkout's own car (the same as own)
//                  gas   the checkout's own car with its acceleration table times --gas-share (on gas alone, a model)
//   --out        write every finding of every car as JSON
//   --at         <from>-<to> in metres, with --only naming one track: the centreline there, every --every metres (default 100): how far the road
//                faces the ground, the radius it curves on (toward the car or away), the lap's speed, and the hold in g with each downforce
//
// Nothing of a track is written, moved or copied: the JSON holds findings and distances only.
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
const opt = (name, dflt = null) => { const i = args.indexOf(`--${name}`); return i < 0 ? dflt : args[i + 1]; };
const has = (name) => args.includes(`--${name}`);
if (!opt('checkout')) { console.error('tracks.cjs: --checkout <builder checkout> is needed'); process.exit(2); }
const R = path.resolve(opt('checkout')).replace(/\\/g, '/') + '/';
const DIR = opt('tracks', path.join(os.homedir(), 'AppData', 'Roaming', 'com.solariz3d.t180-track-builder', 'tracks'));
const ONLY = opt('only'), CARS = opt('cars', 'old,new').split(','), GAS = Number(opt('gas-share', '0.5')), QUIET = has('quiet');
if (!(GAS > 0 && GAS <= 1)) { console.error('tracks.cjs: --gas-share is over 0 and at most 1'); process.exit(2); }
const AT = opt('at') ? opt('at').split('-').map(Number) : null, EVERY = Number(opt('every', '100'));
if (AT && !(AT.length === 2 && AT[0] <= AT[1])) { console.error('tracks.cjs: --at is <from>-<to> in metres'); process.exit(2); }

const D = require(R + 'src/core/document.js');
const AD = require(R + 'src/core/adapter.js');
const { MACH6 } = require(R + 'src/validate/limits.js');
const { createTrackModel } = require(R + 'app/preview/trackmodel.js');
const { createValidationController } = require(R + 'app/validate-ui/panel.js');
const { PATH_ONLY } = require(R + 'app/validate-ui/checkjob.js');

const carOf = (name) => {
  if (name === 'own' || name === 'new') return undefined;
  if (name === 'old') return { downforce: { nPerMps: 200, massKg: 850 } };
  if (name === 'gas') return { accel: MACH6.accel.map(([k, a]) => [k, a * GAS]) };
  throw new Error(`tracks.cjs: no car called "${name}" (own, old, new, gas)`);
};

/** The page's check of one document with one car: app/validate-ui/checkjob.js run(), with `car` handed to the controller's validate options. */
function check(doc, car) {
  const offsetPath = typeof AD.offsetPath === 'function' ? AD.offsetPath : null;
  const segments = doc.pieces.length ? AD.toSegments(doc, { cache: new WeakMap() }) : [];
  const resolved = Object.freeze({ segments, closed: !!doc.closed, start: { pos: doc.start.pos.slice(), theta: doc.start.heading, p: doc.start.pitch }, lift: offsetPath && segments.length ? (p) => offsetPath(doc, segments, p) : undefined });
  const model = createTrackModel({ geom: PATH_ONLY });
  let track = null; try { track = model.update(resolved); } catch (e) { track = null; }
  const state = { resolved, resolveError: null, history: { dragBase: null } };
  const shell = { getState: () => state, subscribe() { return () => {}; } };
  const ctl = createValidationController(shell, { csp: true, sharedPath: () => track, colours: false, validate: car ? { leanLines: true, car } : { leanLines: true } });
  const st = ctl.state, r = st.result;
  if (!r) return { error: st.error || 'no result' };
  const speeds = (r.speed || []).map((x) => x.v).filter(Number.isFinite);
  if (AT && st.path) {
    const S = st.path.samples, G = 9.81, d = (n) => n / 850;
    console.log(`  the centreline from ${AT[0]} to ${AT[1]} m (U_y under 0: the road faces the ground; R under 0: it curves AWAY from the car):`);
    console.log('       s m    U_y    R m   km/h   road alone g   +200   +150   +115 N per m/s');
    let next = AT[0];
    S.forEach((p, i) => {
      if (p.s < next || p.s > AT[1]) return; next = p.s + EVERY;
      const kn = p.kvec[0] * p.U[0] + p.kvec[1] * p.U[1] + p.kvec[2] * p.U[2], v = r.speed[i] ? r.speed[i].v : NaN, road = (kn * v * v + G * p.U[1]) / G;
      console.log(`  ${p.s.toFixed(0).padStart(8)} ${p.U[1].toFixed(2).padStart(6)} ${(Math.abs(kn) < 1e-7 ? 'flat' : (1 / kn).toFixed(0)).padStart(6)} ${(v * 3.6).toFixed(0).padStart(6)} ${road.toFixed(2).padStart(14)} ${(road + d(200) * v / G).toFixed(2).padStart(6)} ${(road + d(150) * v / G).toFixed(2).padStart(6)} ${(road + d(115) * v / G).toFixed(2).padStart(6)}`);
    });
  }
  return { lengthM: st.path ? st.path.lengthM : null, closed: !!doc.closed, speedFrom: r.speedFrom, minKmh: speeds.length ? Math.min(...speeds) * 3.6 : null,
    red: r.red, amber: r.amber, info: r.info, lap: r.lap ? { ok: r.lap.ok, reason: r.lap.reason, where: r.lap.where || [] } : null };
}

const place = (x) => (x.s1 != null && x.s1 - x.s0 > 0.5 ? `${x.s0.toFixed(0)}-${x.s1.toFixed(0)}` : `${x.s0.toFixed(0)}`);
/** Lap-proof failures as ranges: consecutive stations with the same reason, within 6 m of each other. */
function lapRanges(lap) {
  const out = [];
  for (const w of (lap && lap.where ? lap.where : []).slice().sort((a, b) => (a.reason < b.reason ? -1 : a.reason > b.reason ? 1 : a.s - b.s))) {
    const last = out[out.length - 1];
    if (last && last.reason === w.reason && w.s - last.s1 <= 6) last.s1 = w.s; else out.push({ reason: `lap:${w.reason}`, s0: w.s, s1: w.s });
  }
  return out;
}
const HOLD = new Set(['leaves-surface', 'no-speed-holds', 'hold-on-full-downforce', 'lap:leaves-surface', 'lap:stall']);
/** The findings of `b` that no finding of `a` with the same reason overlaps (within 6 m): what is new with car b. */
const gained = (a, b) => b.filter((y) => !a.some((x) => x.reason === y.reason && x.s0 <= y.s1 + 6 && y.s0 <= x.s1 + 6));
const byReason = (list) => { const m = new Map(); for (const x of list) { if (!m.has(x.reason)) m.set(x.reason, []); m.get(x.reason).push(x); } return m; };
const metres = (list) => list.reduce((a, x) => a + Math.max(0, (x.s1 == null ? x.s0 : x.s1) - x.s0), 0);
const say = (label, list) => { for (const [reason, xs] of byReason(list)) console.log(`    ${label} ${reason}: ${xs.length} place${xs.length > 1 ? 's' : ''}, ${metres(xs).toFixed(0)} m in all, at ${xs.slice(0, 12).map(place).join(', ')}${xs.length > 12 ? ', ...' : ''} m`); };

const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.t180track') && (!ONLY || f.includes(ONLY))).sort();
const all = [];
console.log(`checkout ${R}  car of its own: ${MACH6.downforce.nPerMps} N per m/s${MACH6.downforce.share == null ? '' : `, share ${MACH6.downforce.share}`}  cars: ${CARS.join(', ')}  tracks: ${files.length}`);
for (const f of files) {
  const name = f.replace(/\.t180track$/, '');
  let doc;
  try { doc = D.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); } catch (e) { console.log(`\n${name}: not opened by this checkout (${String(e.message).slice(0, 90)})`); all.push({ name, skipped: String(e.message) }); continue; }
  const runs = {};
  for (const c of CARS) { const t0 = Date.now(); try { runs[c] = check(doc, carOf(c)); } catch (e) { runs[c] = { error: String(e.message) }; } runs[c].ms = Date.now() - t0; }
  all.push({ name, runs });
  const base = runs[CARS[0]];
  if (base.error) { console.log(`\n${name}: ${CARS[0]} gave no result (${base.error})`); continue; }
  const lapWord = (r) => (r.lap ? (r.lap.ok === true ? 'proved' : r.lap.ok === false ? 'FAILS' : r.lap.reason) : '-');
  console.log(`\n${name}: ${base.closed ? 'closed' : 'open'}, ${base.lengthM == null ? '?' : (base.lengthM / 1000).toFixed(2)} km, speed from ${base.speedFrom}, slowest ${base.minKmh == null ? '-' : base.minKmh.toFixed(0)} km/h`);
  console.log(`  ${CARS[0]}: ${base.red.length} red, ${base.amber.length} amber, lap ${lapWord(base)}  (${base.ms} ms)`);
  for (const c of CARS.slice(1)) {
    const r = runs[c];
    if (r.error) { console.log(`  ${c}: no result (${r.error})`); continue; }
    console.log(`  ${c}: ${r.red.length} red, ${r.amber.length} amber, lap ${lapWord(r)}, slowest ${r.minKmh == null ? '-' : r.minKmh.toFixed(0)} km/h  (${r.ms} ms)`);
    const newRed = gained([...base.red, ...lapRanges(base.lap)], [...r.red, ...lapRanges(r.lap)]);
    const goneRed = gained([...r.red, ...lapRanges(r.lap)], [...base.red, ...lapRanges(base.lap)]);
    const newAmber = gained(base.amber, r.amber), goneAmber = gained(r.amber, base.amber);
    if (!newRed.length && !goneRed.length && !newAmber.length && !goneAmber.length) console.log('    no place changes colour');
    say('RED now,', newRed); say('red no longer,', goneRed); say('AMBER now,', newAmber); say('amber no longer,', goneAmber);
    // a red that was there with the first car and is wider or narrower now (the lists above name only places no finding of that reason touched before)
    const redA = [...base.red, ...lapRanges(base.lap)], redB = [...r.red, ...lapRanges(r.lap)];
    for (const reason of new Set(redA.map((x) => x.reason))) {
      const a = redA.filter((x) => x.reason === reason), b = redB.filter((x) => x.reason === reason);
      if (b.length && Math.abs(metres(a) - metres(b)) > 0.5) console.log(`    red ${reason}: ${metres(a).toFixed(0)} m -> ${metres(b).toFixed(0)} m; at ${a.map(place).join(', ')} -> ${b.map(place).join(', ')} m`);
    }
    const other = [...newRed, ...newAmber, ...goneRed, ...goneAmber].filter((x) => !HOLD.has(x.reason));
    if (other.length && !QUIET) console.log(`    (of these, not a hold finding: ${[...new Set(other.map((x) => x.reason))].join(', ')})`);
    const hb = base.info.filter((x) => x.reason === 'holds-above' && Number.isFinite(x.worst)), hr = r.info.filter((x) => x.reason === 'holds-above' && Number.isFinite(x.worst));
    if (hb.length || hr.length) console.log(`    faces the ground and holds only above a speed: ${hb.length} places, highest ${hb.length ? Math.max(...hb.map((x) => x.worst)).toFixed(0) : '-'} km/h -> ${hr.length} places, highest ${hr.length ? Math.max(...hr.map((x) => x.worst)).toFixed(0) : '-'} km/h`);
  }
}
if (opt('out')) { fs.writeFileSync(opt('out'), JSON.stringify({ checkout: R, cars: CARS, gasShare: GAS, tracks: all }, null, 1)); console.log(`\nwritten: ${opt('out')}`); }
