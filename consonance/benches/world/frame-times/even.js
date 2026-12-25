'use strict';
/* even.js: does the hub move evenly? The idle cameras' glide, or the car turning on its table, watched frame by frame: how far the world moved in each
 * frame, set beside how long the frame before it stood on the screen. A hub can make every frame in time and still be seen to hitch, when the world
 * moves by another time than the one its frames are shown at. Paced by the browser's own rate, never uncapped: this is what is felt.
 *
 *   node even.js --hub <checkout> --out <folder> [--name before] [--cars-from <game folder>] [--view idle|table] [--from settled|first]
 *                [--seconds 60] [--settle 150] [--stall 0] [--seed 7] [--clock now|<date>] [--window 1600x900] [--hz <the screen's own rate>]
 *
 *   view    idle: the idle cameras, from the seed, so two checkouts show the same shots. table: the hub's own camera, the chosen car turning
 *   from    settled: every place, picture and look is in first, or `settle` seconds have gone by (then it says NOT ALL IN). first: from the moment
 *           the hub is shown, while the places come in
 *   stall   a stop this many ms long planted every 5 s: what the frames after a stop do
 *   clock   now: the PC's clock, running, so the sun steps every 10 s as in the app; or a date and time, standing still
 *
 *   node even.js --replay <a run's json> [--clocks gap,stops,mean:150,mean:25]
 *       no browser: what another clock would have made of the same frames (the frames came as they came; only the world's steps are made new)
 *
 * One run is one checkout: run it for each and set the lines side by side. Through heavy-run.js, from the checkout's own folder; it ends itself.
 * WHAT IS TIMED: the page cannot see the screen. A frame is taken as shown when the page begins the next one, by the page's clock: the hub's own
 * frame record (walk/record.js) times a wait the same way. Cars are said by number; no name, path or picture of one is written down. */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const N = 9, STOP = 50, BIN = 250, HIS = ['acs.exe', 't180-track-builder.exe', 't-180 hub preview.exe'], LIMIT_S = 330;   // numbers a row; ms, a stop; ms, a slice of the run for the pulse
const VIEWS = ['idle', 'table'], FROMS = ['settled', 'first'], TURN = 0.36;   // rad/s: the slow turn (turn.js)

// ---- the arithmetic: no browser. even.test.js holds it ----
const sum = (a) => a.reduce((s, x) => s + x, 0), sorted = (a) => [...a].sort((x, y) => x - y);
const at = (a, q) => (a.length ? sorted(a)[Math.min(a.length - 1, Math.floor(q * a.length))] : null);
const r = (x, d = 2) => (x === null || !Number.isFinite(x) ? null : +x.toFixed(d));
/** the screen's own step from the gaps between the browser's stamps: the shortest that comes often; halved or cut in three where gaps of one and a half or one and a third of it come too */
function stepOf(gaps) {
  const bins = new Map(), n = (k) => (bins.get(k - 1) || 0) + (bins.get(k) || 0) + (bins.get(k + 1) || 0); let all = 0;
  for (const g of gaps) if (g >= 1 && g < 60) { const k = Math.round(g * 10); bins.set(k, (bins.get(k) || 0) + 1); all++; }
  const first = [...bins.keys()].sort((a, b) => a - b).find((k) => n(k) >= all * 0.03); if (first === undefined) return null;
  let best = first; for (let j = first + 1; j <= first + 4; j++) if ((bins.get(j) || 0) > (bins.get(best) || 0)) best = j;
  const mine = gaps.filter((g) => Math.abs(g - best / 10) <= 0.15), s = sum(mine) / mine.length;
  const near = (x) => gaps.filter((g) => Math.abs(g - x) < 0.08 * s).length >= all * 0.03;
  return near(1.5 * s) ? s / 2 : near(s * 4 / 3) || near(s * 5 / 3) ? s / 3 : s;
}
/** a line through (x, y) by least squares -> what is left of each y, and the slope */
function offLine(x, y) {
  const n = x.length, mx = sum(x) / n, my = sum(y) / n; let sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); }
  const k = sxx ? sxy / sxx : 0; return { slope: k, left: y.map((v, i) => v - my - k * (x[i] - mx)) };
}
/** how strongly a series comes and goes, and how often: the lag (in its own slices, from `from` on) at which it is most like itself -> { lag, like } or null */
function beatOf(series, from, to) {
  // (a series that does not move has no beat)
  const n = series.length, m = sum(series) / n, v = sum(series.map((x) => (x - m) ** 2)); if (n < 2 * from + 2 || Math.sqrt(v / n) < 1e-3) return null;
  let best = null; for (let lag = from; lag <= Math.min(to, Math.floor(n / 2)); lag++) { let c = 0; for (let i = 0; i + lag < n; i++) c += (series[i] - m) * (series[i + lag] - m); const like = c / v * n / (n - lag);
    if (!best || like > best.like) best = { lag, like }; }
  return best;
}
/** the frames of a run. flat: N numbers a row, a row for each frame the browser gave, taken as the page begins it:
 *  the browser's stamp, the page's clock, the world's count of frames, its last step (s), the eye's x y z, the car's angle, the idle shot's row (-1: none).
 *  -> a frame for each one the world drew: { at, shown (ms the picture before it stood), moved (ms the world moved), eye (m), car (rad), shot, cut } */
function framesOf(flat) {
  const out = []; for (let i = N; i + N <= flat.length; i += N) { const a = flat.slice(i - N, i), b = flat.slice(i, i + N); if (b[2] !== a[2] + 1) continue;
    out.push({ at: b[1], shown: b[1] - a[1], moved: b[3] * 1000, eye: Math.hypot(b[4] - a[4], b[5] - a[5], b[6] - a[6]), car: b[7] - a[7], shot: b[8], cut: b[8] !== a[8] }); }
  return out;
}
/** the figures of a run. o: { step: the screen's own, ms, where it is known } */
function figuresOf(flat, o = {}) {
  const stamps = []; for (let i = N; i + N <= flat.length; i += N) stamps.push(flat[i] - flat[i - N]);
  const F = framesOf(flat), step = o.step || stepOf(stamps); if (F.length < 50 || !step) return { frames: F.length, step, fault: 'too few frames, or no step of the screen found' };
  const ok = F.filter((f) => f.shown < STOP), stops = F.filter((f) => f.shown >= STOP), even = at(ok.map((f) => f.moved), 0.5), secs = (F.at(-1).at - F[0].at) / 1000;
  const steps = [0, 0, 0, 0, 0, 0]; for (const f of F) steps[Math.min(6, Math.max(1, Math.round(f.shown / step))) - 1]++;
  // step to step: how much more or less a frame moves the world than the frame before it
  const turn = []; for (let i = 1; i < F.length; i++) if (F[i].shown < STOP && F[i - 1].shown < STOP && F[i].moved + F[i - 1].moved > 0) turn.push(Math.abs(F[i].moved - F[i - 1].moved) / ((F[i].moved + F[i - 1].moved) / 2));
  // against what is shown: the world moved this much further (or less far) than the time the picture before it stood
  const off = ok.map((f) => f.moved - f.shown), abs = off.map(Math.abs);
  let swings = 0; for (let i = 0; i < F.length - 2; i++) { const u = (f) => (f.shown < STOP ? f.moved - f.shown : 0); if (u(F[i]) <= -0.75 * step && (u(F[i + 1]) >= 0.75 * step || u(F[i + 2]) >= 0.75 * step)) swings++; }
  // from an even clock, over each whole second without a stop in it: how far the world's time stands from a straight line against the clock
  const drift = [], t0 = F[0].at; let wt = 0; const cum = F.map((f) => (wt += f.moved));
  for (let s = 0; s + 1 <= secs; s++) { const idx = []; F.forEach((f, i) => { if (f.at - t0 >= s * 1000 && f.at - t0 < (s + 1) * 1000) idx.push(i); }); if (idx.length < 20 || idx.some((i) => F[i].shown >= STOP)) continue;
    drift.push(...offLine(idx.map((i) => F[i].at), idx.map((i) => cum[i])).left.map(Math.abs)); }
  // after a stop: the frames after it, against the even step
  const after = []; F.forEach((f, i) => { if (f.shown < STOP) return; const next = F.slice(i + 1, i + 11).filter((x) => x.shown < STOP).map((x) => x.moved / even); if (next.length >= 5) after.push({ ms: f.shown, most: Math.max(...next), least: Math.min(...next) }); });
  // the pulse: the roughness of each quarter second, and its frame time; how often each comes and goes (1 to 30 s)
  const rough = [], cost = []; for (let b = 0; (b + 1) * BIN <= secs * 1000; b++) { const inb = ok.filter((f) => f.at - t0 >= b * BIN && f.at - t0 < (b + 1) * BIN); if (!inb.length) { rough.push(0); cost.push(0); continue; }
    rough.push(Math.sqrt(sum(inb.map((f) => (f.moved - f.shown) ** 2)) / inb.length)); cost.push(sum(inb.map((f) => f.shown)) / inb.length); }
  const pulse = (series) => { const b = beatOf(series, 4, 120); return b && b.like >= 0.3 ? { every: r(b.lag * BIN / 1000, 2), like: r(b.like, 2) } : null; };   // (under 0.3 it is like itself at no lag: no beat)
  // does the eye, and the car, go by the world's step? each one's move for a ms of the world, against its middle value lately
  const follows = (pick, keep) => { const list = F.filter((f) => f.moved > 0 && keep(f)).map((f) => pick(f) / f.moved), dev = []; for (let i = 0; i < list.length; i++) { const mid = at(list.slice(Math.max(0, i - 20), i + 21), 0.5); if (mid) dev.push(Math.abs(list[i] / mid - 1)); }
    return dev.length >= 50 ? { frames: dev.length, p95: r(at(dev, 0.95) * 100, 1), most: r(Math.max(...dev) * 100, 1) } : null; };
  return { frames: F.length, seconds: r(secs, 1), rate: r(F.length / secs, 1), step: r(step, 2), even: r(even, 2), steps, stops: { n: stops.length, ms: Math.round(sum(stops.map((f) => f.shown))) },
    turn: { over10: r(turn.filter((x) => x > 0.1).length / turn.length * 100, 1), p95: r(at(turn, 0.95) * 100, 1) },
    off: { median: r(at(abs, 0.5)), p95: r(at(abs, 0.95)), overHalf: r(abs.filter((x) => x > step / 2).length / abs.length * 100, 1) }, swings: r(swings / secs * 60, 1),
    drift: drift.length ? { rms: r(Math.sqrt(sum(drift.map((x) => x * x)) / drift.length)), p95: r(at(drift, 0.95)) } : null, truth: r(sum(ok.map((f) => f.moved)) / sum(ok.map((f) => f.shown)) * 100, 1),
    after: after.length ? { n: after.length, most: r(Math.max(...after.map((a) => a.most))), least: r(Math.min(...after.map((a) => a.least))) } : null,
    pulse: { rough: pulse(rough), cost: pulse(cost) }, eye: follows((f) => f.eye, (f) => f.shot >= 0 && !f.cut && f.eye > 1e-5), car: follows((f) => f.car, (f) => Math.abs(f.car) > 1e-7) };
}
function linesOf(name, G, said = {}) {
  if (G.fault) return [`${name}: ${G.fault} (${G.frames} frames)`];
  const pc = G.steps.map((n) => (n / G.frames * 100).toFixed(1)).join(', '), p = (x, what) => (x ? `${what} every ${x.every} s (${x.like})` : `${what}: no beat`);
  return [`${name}: ${said.view || ''} ${G.frames} frames in ${G.seconds} s, ${G.rate} a second; the screen's step ${G.step} ms, the world's middle step ${G.even} ms`,
    `  frames of 1, 2, 3, 4, 5 and more steps: ${pc} %`,
    `  step to step: ${G.turn.over10} % of frames move the world over a tenth more or less than the frame before (p95 ${G.turn.p95} %)`,
    `  against what is shown: the world is off by ${G.off.median} ms in the middle, ${G.off.p95} at p95; over half a step of the screen in ${G.off.overHalf} % of frames`,
    `  back and forth (a hang and then a catch-up, three quarters of a step each): ${G.swings} a minute`,
    `  from an even clock, over a second: ${G.drift ? `${G.drift.rms} ms rms, ${G.drift.p95} at p95` : 'no whole second without a stop'}`,
    `  the world's time against the clock's: ${G.truth} %, with ${G.stops.n} stops over ${STOP} ms left out (${G.stops.ms} ms)`,
    `  after a stop: ${G.after ? `the ten frames after move the world ${G.after.most} times the middle step at most and ${G.after.least} at least (${G.after.n} stops)` : 'no stop to read it from'}`,
    `  the pulse: ${p(G.pulse.rough, 'roughness')}; ${p(G.pulse.cost, 'frame time')}  (1.00 is a perfect beat; under 0.3 counts as none)`,
    `  by the world's step: the eye ${G.eye ? `within ${G.eye.p95} % (p95, ${G.eye.frames} frames in shots)` : 'not read'}; the car ${G.car ? `within ${G.car.p95} % (p95)` : 'not read'}`];
}

// ---- another clock over a run already taken: the frames came as they came, only the world's steps are made new. No browser ----
// gap: the gap since the frame before, as the hub's loop had it. stops: the gap, but a stop counts for two usual frames at most (and 17 ms).
// mean: the mean of the gaps over about `over` ms, the newest counting most, a stop counted as for stops.
const CLOCKS = {
  gap: () => (g) => Math.min(g, 100),
  stops: () => { let e = 0; return (g) => { const c = Math.min(g, Math.max(2 * e, 17)); e = e ? e + (c - e) * Math.min(1 / 3, Math.max(1 / 32, e / 150)) : c; return c; }; },
  mean: (over = 150) => { let e = 0; return (g) => { const c = Math.min(g, Math.max(2 * e, 17)); e = e ? e + (c - e) * Math.min(1 / 3, Math.max(1 / 32, e / over)) : c; return e; }; },
};
/** the rows of a run with the world's step of every frame as `clock` would have given it: a row holds the step of the frame before it, which went by the gap before that */
function replay(flat, clock) {
  const out = flat.slice(); for (let k = 2; k * N < flat.length; k++) { const g = flat[(k - 1) * N] - flat[(k - 2) * N]; out[k * N + 3] = g > 0 ? clock(g) / 1000 : 0; }
  return out;
}

// ---- in the page: a row for every frame the browser gives, taken before the hub's own frame ----
const REC = (o) => `(() => { const E = window.__even = { rows: [], done: false, fault: null, car: false, stalls: [], stage: 'opening', settled: true }, O = ${JSON.stringify(o)}, now = () => performance.now(), nap = (ms) => new Promise((r) => setTimeout(r, ms));
  let W = null, on = false, turn = null;
  const tick = (t) => { const b = now(); if (on) { const p = W.camera.position, s = W.idle.state(); E.rows.push(t, b, W.frames, W.dt, p.x, p.y, p.z, turn ? turn.rotation.y : 0, s.state === 'run' ? s.index : -1); } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  (async () => {
    while (!(window.__W && window.__W.drawnWhole)) await nap(5);
    W = window.__W; const home = window.__home; home.selectCar = () => home.state;   // the bench's own choice of a car, made later, would be a change of car in the middle
    await W.drawnWhole; E.stage = 'shown';
    if (!O.first) { const D = window.__desert, all = (async () => { await Promise.all([W.restDone, W.sharpDone, W.looksWarm]); if (D && D.areas && D.areas.settled) await D.areas.settled(); await nap(3000); return true; })();
      E.stage = 'the places, pictures and looks coming in'; E.settled = await Promise.race([all, nap(O.settle * 1000).then(() => false)]); }
    if (O.view === 'table') {
      // the hub's own camera stays: something heard every 5 s keeps the idle cameras from starting, and brings them back if they had
      const stay = () => window.dispatchEvent(new PointerEvent('pointermove', { clientX: 5, clientY: 5 })); stay(); setInterval(stay, 5000); if (!O.first) await nap(1500);
      // the table: the one thing in the scene that turns at about the slow turn's rate
      const all = []; W.scene.traverse((x) => all.push(x)); const a0 = all.map((x) => x.rotation.y), t0 = now(); await nap(400); const s = (now() - t0) / 1000; let off = 0.2;
      all.forEach((x, i) => { const d = Math.abs(Math.abs(x.rotation.y - a0[i]) / s - O.turn); if (d < off) { off = d; turn = x; } }); E.car = !!turn; if (!turn) throw new Error('no car was found turning on its table');
    } else {
      // the idle cameras may have begun by themselves while the places came in: something heard sends them back, so the run begins here, from the seed
      window.dispatchEvent(new PointerEvent('pointermove', { clientX: 5, clientY: 5 })); for (const t0 = now(); W.idle.state().state !== 'wait';) { if (now() - t0 > 5000) throw new Error('the idle cameras did not go back'); await nap(20); }
      W.idle.start(O.seed); for (const t0 = now(); W.idle.state().state !== 'run';) { if (now() - t0 > 10000) throw new Error('the idle cameras did not start'); await nap(20); } }
    on = true; E.stage = 'watching';
    if (O.stall) for (let k = 1; k * 5000 < O.seconds * 1000; k++) setTimeout(() => { const t = now(); E.stalls.push(t); while (now() - t < O.stall); }, k * 5000);
    await nap(O.seconds * 1000); on = false; E.done = true;
  })().catch((e) => { E.fault = (e && e.stack) || String(e); E.done = true; }); })();`;

const his = () => { const x = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (x.status !== 0) throw new Error('the list of running programs could not be read'); const l = x.stdout.toLowerCase(); return HIS.filter((n) => l.includes('"' + n + '"')); };
const warmth = () => { const x = spawnSync('nvidia-smi', ['--query-gpu=temperature.gpu', '--format=csv,noheader,nounits'], { encoding: 'utf8', windowsHide: true }); return x.status === 0 ? Number(x.stdout.trim().split('\n')[0]) : null; };

/** one run of one checkout -> its figures; <out>/<name>.json holds them with every row, <name>.txt the lines */
async function even({ root, ac = '', out, name = 'run', view = 'idle', from = 'settled', seconds = 60, settle = 150, stall = 0, seed = 7, clock = 'now', window: win = '1600x900', hz = 0, log = console.log }) {
  if (!VIEWS.includes(view) || !FROMS.includes(from)) throw new Error(`view is ${VIEWS.join(' or ')}, from is ${FROMS.join(' or ')}`);
  if (!(seconds >= 10 && settle >= 0 && seconds + settle <= 270)) throw new Error('seconds: 10 or more, and with settle 270 at most, so that the run ends itself in time');
  const open = his(); if (open.length) throw new Error(open.join(' and ') + ' is running: not now');
  for (let t = warmth(), end = Date.now() + 120000; t !== null && t >= 80;) { if (Date.now() > end) throw new Error(`the graphics card is at ${t} degrees: not now`); log(`the graphics card is at ${t} degrees: waiting for under 70`); while ((t = warmth()) >= 70 && Date.now() <= end) await new Promise((res) => setTimeout(res, 5000)); }
  const { openHub } = require('../../lib/hubworld.js'); fs.mkdirSync(out, { recursive: true }); let hub = null, stopped = '';
  const kill = setTimeout(() => { log('ended by its own clock'); process.exit(3); }, LIMIT_S * 1000);
  const watch = setInterval(() => { const o = his(); if (o.length && !stopped) { stopped = o.join(' and ') + ' was opened: stopped'; log(stopped); const done = hub ? hub.close() : Promise.resolve(); done.finally(() => process.exit(4)); } }, 10000);
  try {
    const t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(0);
    hub = await openHub({ root, ac, cars: 14, px: win.split('x').map(Number), scale: 1, still: false, date: clock === 'now' ? '' : clock, inject: REC({ view, first: from === 'first', seconds, stall, seed, settle, turn: TURN }) });
    log(`  open at ${secs()} s`);
    // asked from here once a second, each a short call: one long wait in the page outlasts the browser's own limit for a call
    for (let stage = '', until = Date.now() + (seconds + settle + 30) * 1000; ;) { const s = await hub.page.evaluate(() => ({ done: window.__even.done, stage: window.__even.stage }));
      if (s.stage !== stage) { stage = s.stage; log(`  ${stage} at ${secs()} s`); } if (s.done) break; if (Date.now() > until) throw new Error('the watch did not end: it stood at "' + stage + '"'); await new Promise((res) => setTimeout(res, 1000)); }
    const E = JSON.parse(await hub.page.evaluate(() => JSON.stringify(window.__even))); if (E.fault) throw new Error('the watch stopped: ' + E.fault);
    if (!E.settled) log(`  NOT ALL IN after ${settle} s: the watch began while places, pictures or looks were still coming`);
    const G = figuresOf(E.rows, { step: hz ? 1000 / hz : 0 }), errors = hub.errors.filter((e) => !/^warn/.test(e)).map((e) => (ac ? e.replace(/[A-Z]:[\\/][^\s"')]+/gi, '<a file>').slice(0, 120) : e));
    const said = { name, view, from, seconds, settle, settled: E.settled, stall, seed, clock, window: win, cars: ac ? 'the installed cars' : 'grey boxes', n: hub.world.n };
    fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ ...said, figures: G, stalls: E.stalls, errors, rows: E.rows.map((x) => +x.toFixed(4)) }));
    const lines = [...linesOf(name, G, { view: `${view}, ${from}, ${said.cars} (${said.n}),` }), ...(E.settled ? [] : [`  NOT ALL IN after ${settle} s: places, pictures or looks were still coming while it was watched`]), ...errors.slice(0, 4).map((e) => '  FAULT ' + e)];
    fs.writeFileSync(path.join(out, name + '.txt'), lines.join('\n') + '\n'); lines.forEach((x) => log(x)); return G;
  } finally { clearTimeout(kill); clearInterval(watch); if (hub && !stopped) await hub.close(); }
}
module.exports = { stepOf, offLine, beatOf, framesOf, figuresOf, linesOf, even, replay, CLOCKS, N, STOP };

if (require.main === module) {
  const a = process.argv.slice(2), arg = (n) => { const i = a.indexOf('--' + n); return i < 0 ? '' : a[i + 1]; }, num = (n, d) => (arg(n) === '' ? d : Number(arg(n)));
  // --replay <a run's json> --clocks gap,stops,mean:150,mean:25: what other clocks would have made of the same frames
  if (arg('replay')) { const run = JSON.parse(fs.readFileSync(arg('replay'), 'utf8'));
    for (const c of (arg('clocks') || 'gap,stops,mean:150').split(',')) { const [kind, over] = c.split(':'); if (!CLOCKS[kind]) throw new Error('clocks are ' + Object.keys(CLOCKS).join(', ') + ' (mean:<ms>)');
      linesOf(`${run.name} by ${c}`, figuresOf(replay(run.rows, CLOCKS[kind](over ? Number(over) : undefined)), { step: num('hz', 0) ? 1000 / num('hz', 0) : 0 })).forEach((x) => console.log(x)); }
    process.exit(0); }
  (async () => { if (!arg('hub') || !arg('out')) throw new Error('needs --hub and --out');
    const G = await even({ root: path.resolve(arg('hub')), ac: arg('cars-from'), out: path.resolve(arg('out')), name: arg('name') || 'run', view: arg('view') || 'idle', from: arg('from') || 'settled', seconds: num('seconds', 60), settle: num('settle', 150), stall: num('stall', 0), seed: num('seed', 7), clock: arg('clock') || 'now', window: arg('window') || '1600x900', hz: num('hz', 0) });
    process.exit(G.fault ? 1 : 0); })().catch((e) => { console.error(e); process.exit(1); });
}
