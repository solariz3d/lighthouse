'use strict';
/* places.js: what a frame costs at every place of a list, standing still and looking about, in ONE opening of one checkout. Two checkouts are two runs; take them
 * before, now, now, before, so a machine that warms up shows as a spread and not as a gain. places.js --table <folder> lays the runs side by side.
 *
 *   node places.js --hub <checkout> --out <folder> --name <A1|B1|...> --eyes <file.json> [--roads-from <checkout>] [--window 2560x1440] [--clock ...] [--seconds 2.5]
 *                  [--again <eye>] [--settle 100] [--most 330] [--plant <ms>] [--pictures yes]
 *   node places.js --table <folder>       A... is before, B... is now; every reading of both, and what the frame got longer by
 *
 *   --eyes     cameras in the words of map-stills (eyes.js). A place one checkout has not got is looked up in --roads-from, so both stand on the same spot
 *   --again    this eye is taken first, in the middle and last: how far it moves is how far the machine moved
 *   --profile  yes: at --again the page's thread is profiled too, each time, and the things in the scene are counted: what grew between the first time and the last, by function
 *   --plant    the first eye once more with so many ms of script planted in every frame: a run that does not show them says nothing
 * still: the hub holds a standing world and paints only what lives. looking about: the eye swings 30 degrees each way, so everything is drawn anew.
 * The clock stands, so the sun takes no step. It opens nothing while the game or the builder runs, and stops when one is opened. Take the exclusive hold round it. */
const fs = require('fs'), path = require('path'), { figures } = (() => { const at = (a, q) => (a.length ? +a[Math.min(a.length - 1, Math.floor(q * a.length))].toFixed(2) : null); return { figures: (ms) => { const a = [...ms].sort((x, y) => x - y); return { frames: a.length, middle: at(a, 0.5), p95: at(a, 0.95), longest: at(a, 1), late: a.filter((x) => x > 25).length }; } }; })();
const { his } = require('./tour.js');

const PAGE = () => {
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)), frame = () => new Promise((r) => requestAnimationFrame(r)), W = window.__W, D = window.__desert, ground = (x, z) => { const h = D.land.at(x, z); return Number.isFinite(h) ? h : 0; };
  setInterval(() => window.dispatchEvent(new Event('pointermove')), 1500);   // the idle cameras stay away
  const P = window.__places = { plant: 0 };
  P.n = () => Object.keys(D.areas.info().areas).length;
  P.stand = async (e) => { if (!e) { window.__still = null; P.pose = null; } else { const [x, z, up] = e.eye, [tx, tz, tup] = e.at, p = [x, ground(x, z) + up, z], v = [tx - x, ground(tx, tz) + tup - p[1], tz - z], l = Math.hypot(...v); P.pose = { pos: p, dir: v.map((c) => c / l), fov: 2 * Math.atan(20.25 / 2 / (e.lens || 24)) * 180 / Math.PI }; window.__still = { pose: P.pose, ev: 0 }; }
    // quiet: the places say they are in, and what is drawn is the same from one half second to the next. Neither alone is enough: a place may be in while its near shape is still being made ready
    const t0 = performance.now(), took = () => Math.round(performance.now() - t0); await nap(700); const said = await Promise.race([D.areas.settled().then(() => true), nap(8000).then(() => false)]), info = W.renderer.info.render; let was = -1, quiet = false;
    while (!quiet && took() < 12000) { let most = 0; const from = performance.now(); while (performance.now() - from < 500) { await frame(); most = Math.max(most, info.triangles); } quiet = Math.abs(most - was) <= 0.01 * most; was = most; }   // the count of one frame jumps from pass to pass: the most of half a second does not
    return { said, quiet, took: took() }; };
  P.spell = async (ms, turn) => { const list = []; let last = null; const t0 = performance.now(); let draws = 0, tris = 0;
    for (;;) { const t = await frame(), s = t - t0; if (last !== null && s > 700) { list.push(t - last); draws = Math.max(draws, W.renderer.info.render.drawCalls); tris = Math.max(tris, W.renderer.info.render.triangles); } last = t; if (s > ms + 700) break;
      if (turn && P.pose) { const a = 0.52 * Math.sin(s / 1000 * 2.1), c = Math.cos(a), k = Math.sin(a), [x, y, z] = P.pose.dir; window.__still = { pose: { ...P.pose, dir: [x * c - z * k, y, x * k + z * c] }, ev: 0 }; }
      if (P.plant) { const e = performance.now() + P.plant; while (performance.now() < e); } }
    if (turn && P.pose) window.__still = { pose: P.pose, ev: 0 }; return { ms: list.map((x) => +x.toFixed(2)), draws, tris }; };
};

/** a browser's profile -> { 'file function': ms of its own for every frame } */
function ownOf(profile, frames) { const by = new Map(profile.nodes.map((n) => [n.id, n.callFrame])), out = {}; profile.samples.forEach((id, i) => { const c = by.get(id), k = (c.url ? c.url.split('?')[0].replace(/^.*\//, '') + ':' + (c.lineNumber + 1) + ' ' : '') + (c.functionName || '(no name)'); out[k] = (out[k] || 0) + (profile.timeDeltas[i] || 0) / 1000 / frames; }); return out; }
async function run({ profile = false, root, out, name, eyes, roads, win, clock, seconds, again, settle, most, plant, pictures }) {
  const { openHub } = require('../../lib/hubworld.js'), { eyesOf } = require('../map-stills/eyes.js'), T = Date.now(), on = his(); if (on.length) throw new Error(on.join(' and ') + ' is running: not now');
  const list = await eyesOf(eyes, roads), ref = again && list.find((e) => e.name === again); if (again && !ref) throw new Error('no eye is called ' + again); fs.mkdirSync(out, { recursive: true });
  const line = (s) => console.log(((Date.now() - T) / 1000).toFixed(1).padStart(6) + ' ' + s), rows = [], left = () => most - (Date.now() - T) / 1000; let hub = null, over = false;
  const save = (more = {}) => fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ name, at: new Date(T).toISOString(), window: win, clock, rows, ...more }));
  const stop = (why, n) => { line(why); (hub ? hub.close().catch(() => {}) : Promise.resolve()).finally(() => process.exit(n)); setTimeout(() => process.exit(n), 4000); }, kill = setTimeout(() => stop('TIME UP: the eyes after this were not taken', 3), most * 1000), watch = setInterval(() => { const o = his(); if (o.length) stop(o.join(' and ') + ' was opened: stopped', 4); }, 5000);
  try {
    hub = await openHub({ root, cars: 14, px: win.split('x').map(Number), scale: 1, date: clock, hold: true, flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] }); const P = hub.page; line('the hub stands');
    const whole = await P.evaluate((cap) => Promise.race([(async () => { const W = window.__W; await Promise.all([W.restDone, W.sharpDone, W.looksWarm, W.drawnWhole]); await window.__desert.areas.settled(); return true; })(), new Promise((r) => setTimeout(() => r(false), cap))]), settle * 1000); await P.evaluate(PAGE); line(`places ${whole ? 'in' : 'STILL COMING after ' + settle + ' s'}: ${await P.evaluate(() => window.__places.n())}`);
    const one = async (e, id) => { if (left() < 2 * seconds + 6) { if (!over) line('no time left for ' + id + ' and what follows'); over = true; return; } const settled = await P.evaluate((x) => window.__places.stand(x), e), r = { id, settled }; for (const turn of [false, true]) { const s = await P.evaluate((a, b) => window.__places.spell(a, b), seconds * 1000, turn); r[turn ? 'about' : 'still'] = { ...figures(s.ms), draws: s.draws, tris: s.tris }; }
      if (pictures) await P.screenshot({ path: path.join(out, `${name}_${id}.jpg`), type: 'jpeg', quality: 70 }); if (profile && e === ref) { const cdp = await P.createCDPSession(); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); const n = (await P.evaluate(() => window.__places.spell(2000, false))).ms.length * 2.7 / 2; const got = await cdp.send('Profiler.stop'); await cdp.detach(); r.own = ownOf(got.profile, n);
        r.scene = await P.evaluate(() => { let all = 0, seen = 0, moving = 0; const by = {}; const go = (o, vis, top) => { all++; const v = vis && o.visible; if (v) seen++; if (o.matrixWorldAutoUpdate !== false && o.matrixAutoUpdate !== false) moving++; if (top) { const b = by[top] ||= [0, 0]; b[0]++; if (v) b[1]++; } for (const c of o.children) go(c, v, top || ''); }; const W = window.__W; for (const c of W.scene.children) { const deep = c.children.length > 20 ? c.children : [c]; for (const d of deep) go(d, c.visible, d.name || d.type); } return { all, seen, moving, by }; }); }
      rows.push(r); save(); const f = (x) => `${x.middle} p95 ${x.p95} longest ${x.longest} (${x.draws} draws, ${(x.tris / 1e6).toFixed(2)} M)`; line(`${id.padEnd(16)} still ${f(r.still)} | about ${f(r.about)}${settled.said && settled.quiet ? '' : ' NOT SETTLED ' + JSON.stringify(settled)}`); };
    if (ref) await one(ref, again + ' 1'); if (plant) { await P.evaluate((ms) => { window.__places.plant = ms; }, plant); await one(ref || list[0], 'planted ' + plant); await P.evaluate(() => { window.__places.plant = 0; }); }
    const rest = list.filter((e) => e !== ref); for (const [i, e] of rest.entries()) { if (ref && i === Math.floor(rest.length / 2)) await one(ref, again + ' 2'); await one(e, e.name); } if (ref) await one(ref, again + ' 3');
    const memory = await P.evaluate(() => { const m = window.__W.renderer.info.memory; return Object.fromEntries(Object.entries(m).filter(([, v]) => typeof v === 'number')); }), bad = hub.errors.filter((e) => !/^warn/.test(e)).map((e) => e.replace(/[A-Z]:[\\/][^\s"')]+/gi, '<a file>').slice(0, 200)); save({ memory, faults: bad.length, whole, missed: over }); line(`faults ${bad.length}${bad.length ? ': ' + bad[0] : ''}; ${JSON.stringify(memory)}`);
  } finally { clearTimeout(kill); clearInterval(watch); if (hub) await hub.close(); }
}
/** runs: [{ name, rows }] -> lines: every reading of A and of B, and how much longer the frame is now (means); a difference inside the readings' own spread is marked ~ */
function table(runs) {
  const side = (s) => runs.filter((r) => r.name.startsWith(s)), ids = [...new Set(runs.flatMap((r) => r.rows.map((x) => x.id)))], mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, span = (a) => Math.max(...a) - Math.min(...a), out = [['place', 'still: before', 'now', 'longer by', 'about: before', 'now', 'longer by', 'p95 about: before', 'now', 'M triangles about: before', 'now'].join(' | ')];
  for (const id of ids) { const get = (s, f) => side(s).map((r) => r.rows.find((x) => x.id === id)).filter(Boolean).map(f), cell = (f) => { const a = get('A', f), b = get('B', f); if (!a.length || !b.length) return [a.join(' ') || '-', b.join(' ') || '-', '-']; const d = mean(b) - mean(a); return [a.join(' '), b.join(' '), (Math.abs(d) <= Math.max(span(a), span(b)) ? '~' : '') + d.toFixed(2)]; };
    const s = cell((x) => x.still.middle), t = cell((x) => x.about.middle), p = cell((x) => x.about.p95), m = (k) => (get(k, (x) => (x.about.tris / 1e6).toFixed(2))[0] || '-'); out.push([id, ...s, ...t, p[0], p[1], m('A'), m('B')].join(' | ')); }
  return out;
}
module.exports = { table };
if (require.main === module) { const a = process.argv.slice(2), arg = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1]; };
  if (arg('table')) { const d = arg('table'); console.log(table(fs.readdirSync(d).filter((f) => /^[AB]\d+\.json$/.test(f)).sort().map((f) => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')))).join('\n')); }
  else { for (const k of ['hub', 'out', 'name', 'eyes']) if (!arg(k)) { console.error('needs --hub, --out, --name and --eyes'); process.exit(2); }
    run({ root: path.resolve(arg('hub')), out: path.resolve(arg('out')), name: arg('name'), eyes: arg('eyes'), roads: path.resolve(arg('roads-from', arg('hub'))), win: arg('window', '2560x1440'), clock: arg('clock', '2026-12-21T12:00:00'), seconds: Number(arg('seconds', 2.5)), again: arg('again', ''), settle: Number(arg('settle', 100)), most: Number(arg('most', 330)), plant: Number(arg('plant', 0)), pictures: arg('pictures') === 'yes', profile: arg('profile') === 'yes' }).then(() => process.exit(0), (e) => { console.error(String((e && e.stack) || e)); process.exit(1); }); } }
