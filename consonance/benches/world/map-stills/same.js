'use strict';
/* same.js: are the pictures of two checkouts the same, pixel for pixel? Each hub is drawn by hand, on a clock this file owns, so water, steam and fans stand at
 * the same moment in both. First the fixed cameras, held still; then ten points of one fast flight, each picture being the frame the camera was passing in,
 * never a later one. One browser at a time. The old checkout's pictures are kept in the scratch folder under its commit and what was asked, so the next
 * comparison with it opens the new checkout only.
 *
 *   diff(a, b, w, h)    two pictures as RGB bytes -> how many pixels differ, how far the worst is off and where, and how many no edge can explain
 *   judge(d)            'same', 'edge noise' (rounding, or an edge a pixel over, in few pixels) or 'DIFFERENT'
 *   route(points, n)    n places at even distances along a smooth line through the points
 *   run(...)            called by run.js when the setting `same` is given */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const scratch = require('../../../tools/scratch.js');
const { openHub, isHub } = require('../../lib/hubworld.js');
const T = require('../../lib/tree.js');

// ---- the arithmetic ----
const LEVELS = 2;          // of 255: rounding, not a change of colour
const ROUND_PX = 1500;     // of 1,440,000: rounding in more pixels than this is a change of the light or the colour (a hub against itself: 238 at most)
const NOISE_PX = 150;      // pixels off by more than rounding: more than this, though an edge explains each, is a thing that moved
const TILE = 40;
/** A pixel that differs is EXPLAINED when its new value lies among the old picture's nine round it, and the old value among the new one's: an edge that fell on
 *  the other side of a pixel. Anything else is `beyond`. at: the worst pixel. most: the middle of the 40 px square that holds the most of what is reported. */
function diff(a, b, w, h) {
  if (a.length !== w * h * 3 || b.length !== a.length) throw new Error(`the pictures are not both ${w} x ${h}`);
  const among = (p, q, x, y) => { for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (let v = Math.max(0, y - 1); v <= Math.min(h - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(w - 1, x + 1); u++) { const s = q[(v * w + u) * 3 + c]; if (s < lo) lo = s; if (s > hi) hi = s; }
    const s = p[(y * w + x) * 3 + c]; if (s < lo - LEVELS || s > hi + LEVELS) return false; } return true; };
  const wide = Math.ceil(w / TILE), all = new Map(), out = new Map(), add = (m, x, y) => { const k = Math.floor(y / TILE) * wide + Math.floor(x / TILE); m.set(k, (m.get(k) || 0) + 1); };
  let differ = 0, seen = 0, beyond = 0, worst = 0, at = null;
  for (let i = 0, p = 0; p < a.length; i++, p += 3) {
    if (a[p] === b[p] && a[p + 1] === b[p + 1] && a[p + 2] === b[p + 2]) continue;
    const x = i % w, y = (i - x) / w, off = Math.max(Math.abs(a[p] - b[p]), Math.abs(a[p + 1] - b[p + 1]), Math.abs(a[p + 2] - b[p + 2]));
    differ++; if (off > LEVELS) seen++; add(all, x, y); if (off > worst) { worst = off; at = [x, y]; } if (!among(b, a, x, y) || !among(a, b, x, y)) { beyond++; add(out, x, y); }
  }
  const [k, n] = [...(beyond ? out : all)].reduce((m, e) => (e[1] > m[1] ? e : m), [-1, 0]);
  return { differ, share: differ / (w * h), worst, at, seen, beyond, most: n ? { at: [(k % wide) * TILE + TILE / 2, Math.floor(k / wide) * TILE + TILE / 2], n } : null };
}
const judge = (d) => (!d.differ ? 'same' : d.beyond || d.seen > NOISE_PX || d.differ > ROUND_PX ? 'DIFFERENT' : 'edge noise');
const say = (d) => (d.differ ? `${d.differ} px differ (${(d.share * 100).toFixed(d.share < 0.001 ? 4 : 2)} %), worst ${d.worst} of 255 at ${d.at.join(',')}; ${d.seen} by more than ${LEVELS}, ${d.beyond} that no edge explains; most round ${d.most.at.join(',')} (${d.most.n} px)` : 'not one pixel differs');

/** n places at even distances along a smooth line (Catmull-Rom) through the points, first and last included. */
function route(points, n) {
  const at = (k) => points[Math.max(0, Math.min(points.length - 1, k))], fine = [];
  for (let k = 0; k + 1 < points.length; k++) for (let j = 0; j < 400; j++) { const u = j / 400, [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)];
    fine.push(b.map((_, i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u * u * u))); }
  fine.push(at(points.length - 1)); const run = [0]; for (let k = 1; k < fine.length; k++) run.push(run[k - 1] + Math.hypot(...fine[k].map((v, i) => v - fine[k - 1][i])));
  const out = []; for (let i = 0, k = 0; i < n; i++) { const s = run[run.length - 1] * i / (n - 1); while (k + 2 < run.length && run[k + 1] < s) k++; const u = Math.min(1, (s - run[k]) / (run[k + 1] - run[k] || 1)); out.push(fine[k].map((v, j) => v + (fine[k + 1][j] - v) * u)); }
  return { places: out, length: run[run.length - 1] };
}

// ---- pictures on disk, for the views that differ ----
function png(rgb, w, h) {
  const crc = (b) => zlib.crc32 ? zlib.crc32(b) : (() => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; })();
  const chunk = (t, d) => { const n = Buffer.alloc(4), td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); n.writeUInt32BE(d.length); c.writeUInt32BE(crc(td)); return Buffer.concat([n, td, c]); };
  const ih = Buffer.alloc(13), raw = Buffer.alloc(h * (w * 3 + 1)); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, rgb.byteOffset + y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 3 })), chunk('IEND', Buffer.alloc(0))]);
}
// the new picture, grey and dim, with every pixel that differs in red
function marked(a, b) { const m = Buffer.alloc(a.length); for (let p = 0; p < a.length; p += 3) { const g = (b[p] + b[p + 1] + b[p + 2]) / 9, d = a[p] !== b[p] || a[p + 1] !== b[p + 1] || a[p + 2] !== b[p + 2]; m[p] = d ? 255 : g; m[p + 1] = d ? 40 : g; m[p + 2] = d ? 40 : g; } return m; }

// ---- the clock. While the hub opens the areas' own time stands at 0; once `on`, every clock the world reads is this one, and it moves only when a frame is drawn ----
const CLOCK = `(() => { const real = performance.now.bind(performance), S = window.__same = { on: false, asked: 0, now: 0, t: 0, step: 0, real, dt: () => (S.on ? S.step : 0) }; performance.now = () => (S.on ? (++S.asked > 5000 ? (S.now += 0.01) : S.now) : real()); })();`;   // asked thousands of times in one frame: a loop that waits for time to pass, so it is let pass
const DT = [
  { id: 'areas-clock', file: '/world/areas/index.js', from: 'r.tick(dt, {', to: 'r.tick(window.__same.dt(), {' },
  { id: 'desert-clock', file: '/world/outside/desert.js', from: 'loader.tick(dt, camera)', to: 'loader.tick(window.__same.dt(), camera)' },
];
// a planted change, to see that it is found: one area stands 10 cm to the side
const PLANT = (name) => ({ id: 'plant', file: '/world/areas/index.js', from: 'g.position.set(place.x, place.y, place.z);', to: `g.position.set(place.x + (name === ${JSON.stringify(name)} ? 0.1 : 0), place.y, place.z);` });

// run in the page, once, when the hub is open: from here on nothing is drawn but by S.frame
function inPage() {
  const S = window.__same, W = window.__W, R = W.renderer, canvas = R.domElement || document.querySelector('t180-world canvas'), nodes = R._nodes, F = 1000 / 60;
  if (R.isWebGPURenderer && !(nodes && nodes.nodeFrame)) throw new Error('three keeps its clock somewhere else in this checkout, so water cannot be held');
  window.__hand = true; S.now = S.real(); S.on = true;
  if (nodes && nodes.nodeFrame) for (const [k, get] of [['time', () => S.t], ['deltaTime', () => S.step]]) Object.defineProperty(nodes.nodeFrame, k, { get, set() {}, configurable: true });
  const flat = document.createElement('canvas'), g = flat.getContext('2d', { willReadFrequently: true }), kept = new Map();
  // the chosen car's table eases to rest while the hub opens, so where it stops is chance: it is set before every frame, and stands another way in each light
  S.turned = 0; S.frame = () => { S.asked = 0; S.now += F; S.t += S.step; if (W.turn) W.turn(S.turned); W.tick(F / 1000); if (nodes && nodes.nodeFrame) { nodes.nodeFrame.update(); R.info.frame = nodes.nodeFrame.frameId; } W.render(); };
  const rest = async () => { await W.done(); await new Promise((r) => setTimeout(r, 0)); };   // the card is done with it, and whatever is being loaded gets its turn
  S.frames = async (n) => { for (let k = 0; k < n; k++) { S.frame(); await rest(); } };
  // drawn until what this camera asked for is in: near versions, the shadow of the land, sharp cars; then a few frames more
  S.settle = async (more, limit) => { const end = S.real() + limit, D = window.__desert; await S.frames(4); let wait = true; const all = Promise.all([W.sharpDone, D && D.areas && D.areas.settled ? D.areas.settled() : null]).then(() => { wait = false; });
    while ((wait || (D && D.shade && D.shade.busy && D.shade.busy()) || (W.moving && W.moving())) && S.real() < end) await S.frames(1); if (!wait) await all; await S.frames(more); return S.real() < end ? null : 'not ready in ' + limit / 1000 + ' s'; };
  // the frame that is on the canvas now, kept as RGB under a name; its fingerprint is what comes back
  S.keep = async (name) => { flat.width = canvas.width; flat.height = canvas.height; g.drawImage(canvas, 0, 0); const px = g.getImageData(0, 0, flat.width, flat.height).data, rgb = new Uint8Array(px.length / 4 * 3); for (let i = 0, p = 0; i < px.length; i += 4) { rgb[p++] = px[i]; rgb[p++] = px[i + 1]; rgb[p++] = px[i + 2]; }
    kept.set(name, rgb); const any = rgb.some((x) => x > 0); return { w: flat.width, h: flat.height, any, print: [...new Uint8Array(await crypto.subtle.digest('SHA-256', rgb))].map((x) => x.toString(16).padStart(2, '0')).join('') }; };
  S.give = (name) => { const rgb = kept.get(name); let s = ''; for (let p = 0; p < rgb.length; p += 32768) s += String.fromCharCode(...rgb.subarray(p, p + 32768)); return btoa(s); };
  S.drop = (name) => kept.delete(name);
  S.still = async (pose, name, more) => { window.__still = pose; S.step = 0; const late = await S.settle(more, 180000); S.frame(); return { late, ...(await S.keep(name)) }; };
  // the flight: the clock running, the frames before each stop drawn one after another, and a picture kept of the frame at the stop as it goes by
  S.fly = async (poses, stops, runUp) => { S.step = F / 1000; const out = []; for (const [i, stop] of stops.entries()) for (let k = Math.max(0, stop - runUp); k <= stop; k++) { window.__still = poses[k]; S.frame(); if (k === stop) out.push(await S.keep('flight-' + (i + 1))); await rest(); } S.step = 0; return out; };
  // once through beforehand, so what comes in on the way is in
  S.rehearse = async (poses, stops, runUp) => { S.step = 0; for (const stop of stops) for (let k = Math.max(0, stop - runUp); k <= stop; k += 10) { window.__still = poses[k]; await S.frames(1); } return S.settle(4, 90000); };
}

// ---- the flight: from the hub over the plain, low through the solar farm, whose ground rises with the eye, and round to the solar tower ----
const LINE = [[-260, 45, 260], [-1500, 40, 480], [-2700, 30, 620], [-3350, 26, 860], [-3950, 60, 420], [-3000, 90, -1100], [-1900, 70, -2150], [-1330, 60, -2430]];
const PER_FRAME = 9;     // metres: 540 m/s. The wild plants are picked again when the eye has gone 12 m, so half the pictures fall between two picks
const STOPS = 10, RUN_UP = 40;   // pictures; and the frames flown before each, 360 m
async function flightOf(page, ev) {
  const long = route(LINE, 2).length, n = Math.round(long / PER_FRAME) + 1, { places } = route(LINE, n);
  const ground = await page.evaluate((ps) => { const L = window.__desert && window.__desert.land; return ps.map(([x, , z]) => (L && L.at ? L.at(x, z) : null)); }, places);
  const pos = places.map(([x, y, z], i) => [x, Number.isFinite(ground[i]) ? Math.max(y, ground[i] + 12) : y, z]);
  const poses = pos.map((p, i) => { const q = pos[Math.min(n - 1, i + 9)], o = i + 9 < n ? p : pos[n - 10], v = [q[0] - o[0], q[1] - o[1] - 8, q[2] - o[2]], l = Math.hypot(...v); return { pose: { pos: p, dir: v.map((x) => x / l), fov: 50 }, ev }; });
  return { poses, stops: Array.from({ length: STOPS }, (_, k) => Math.round((k + 0.6) * (n - 1) / STOPS) + (k % 2)), long };   // an odd frame more every second time, so both halves of a pick are seen
}

// one checkout, open once: every view in turn. poses: the ones an earlier pass stood at (then this one stands there too), or null to work them out here.
// got(view, name, made, give) takes each picture as it is made; give() fetches its pixels
async function pass({ root, poses, places, lights, flight, plant, cars, inject, LIGHTS, GATE, PX, poseFor, log, faults, got, onHub }) {
  const who = plant ? path.basename(root) + ' with ' + plant + ' moved 10 cm' : path.basename(root), t0 = Date.now(), took = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s', stood = {};
  const hub = await openHub({ root, cars, px: PX, scale: 1, date: LIGHTS[lights[0]], hold: true, log, inject: inject(root) + '\n' + CLOCK, patches: [...DT, ...(plant ? [PLANT(plant)] : [])] }), { page } = hub; onHub(hub);
  try {
    const ok = hub.applied(); if (fs.existsSync(path.join(root, 'app/home/world/areas/index.js')) && !ok.some((x) => /-clock$/.test(x))) throw T.refuse(`${root}: the line that hands the areas their time has changed (${DT.map((d) => d.from).join('  or  ')}), so fans and lamps would stand at another moment in each; put the new line in same.js`);
    if (plant && !ok.includes('plant')) throw T.refuse('the change could not be planted: ' + PLANT(plant).from + ' is not in the checkout once');
    await page.evaluate(`(${inPage})()`); log(`${who}: open in ${took()}`);
    const own = (hub.world.info || {}).gate, gate = Number.isFinite(own) ? own * 180 / Math.PI : own && Number.isFinite(own.a) ? own.a * 180 / Math.PI : GATE;
    const take = async (view, name, made) => { if (made.late) faults.push(`${view}: ${made.late}`); if (!made.any) faults.push(`${view}: a picture came back black, so nothing was compared`); await got(view, name, made, async () => Buffer.from(await page.evaluate((n) => window.__same.give(n), name), 'base64')); await page.evaluate((n) => window.__same.drop(n), name); };
    const lightTo = (light) => page.evaluate((d, turned) => { const W = window.__W; window.__same.turned = turned; if (!W.solar) throw new Error('this hub has no clock to set'); if (window.__stillBase !== undefined) { W.renderer.toneMappingExposure = window.__stillBase; window.__stillBase = undefined; } W.solar.clock(d); }, LIGHTS[light], Object.keys(LIGHTS).indexOf(light));
    let now = lights[0], first = true;
    for (const light of places.length ? lights : []) { if (light !== now) { await lightTo(light); now = light; first = true; }
      for (const p of places) { const view = `${light}_${p.name}`, pose = stood[view] = poses ? poses[view] : await poseFor(page, light, p, gate); await take(view, p.name, await page.evaluate((f, n, more) => window.__same.still(f, n, more), pose, p.name, first ? 40 : 10)); first = false; }
      log(`${who}: ${light}, ${places.length} fixed cameras, ${took()}`); }
    if (flight) { if (now !== lights[0]) { await lightTo(lights[0]); now = lights[0]; }
      const F = stood.flight = poses ? poses.flight : await flightOf(page, now === 'night' ? 0 : -1), late = await page.evaluate((ps, s, r) => window.__same.rehearse(ps, s, r), F.poses, F.stops, RUN_UP); if (late) faults.push('flight: ' + late);
      await page.evaluate((p) => window.__same.still(p, 'x', 40), F.poses[Math.max(0, F.stops[0] - RUN_UP)]);
      const made = await page.evaluate((ps, s, r) => window.__same.fly(ps, s, r), F.poses, F.stops, RUN_UP); if (new Set(made.map((x) => x.print)).size < STOPS / 2) faults.push('flight: its pictures are alike, so the camera did not move');
      for (const k of F.stops.keys()) await take(`${now}_flight-${k + 1}`, `flight-${k + 1}`, made[k]); log(`${who}: the flight, ${F.stops.length} pictures over ${(F.long / 1000).toFixed(1)} km, ${took()}`); }
    for (const e of new Set([...hub.errors.filter((x) => !/^warn/.test(x)), ...hub.missing.map((m) => 'not found: ' + m), ...(await hub.refused()).map((r) => 'the content policy refused ' + r)])) faults.push(`${who}: ${e}`);
    return stood;
  } finally { await hub.close(); }
}

// where the old checkout's pictures are kept: under its commit, what was asked and this bench's own files. null: it has changes nobody committed, so they are not kept
const KEPT = () => process.env.CONSONANCE_SAME_KEPT || path.join(scratch.scratchRoot(), 'map-stills-same');
function keptAt(was, asked) {
  let sha; try { const git = (...a) => execFileSync('git', ['-C', was, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); if (git('status', '--porcelain')) return null; sha = git('rev-parse', 'HEAD'); } catch (e) { if (e.status === undefined) throw e; return null; }
  const h = crypto.createHash('sha256').update(sha + JSON.stringify(asked)); for (const f of ['same.js', 'run.js', 'standin.js', 'places.json', '../../lib/hubworld.js']) h.update(fs.readFileSync(path.join(__dirname, f)));
  return path.join(KEPT(), sha.slice(0, 9) + '-' + h.digest('hex').slice(0, 12));
}

async function run({ root, was, places, lights, flight, plant, cars, body, inject, LIGHTS, GATE, PX, poseFor, out, log }) {
  for (const r of [root, was]) if (!isHub(r)) throw T.refuse(r + ' is not a T-180 checkout: no app/home/world there');
  if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'same pictures ' + path.basename(root));
  const t0 = Date.now(), took = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s', faults = [], views = {}, common = { places, lights, flight, cars, inject, LIGHTS, GATE, PX, poseFor, log, faults }; let hub = null;
  const kept = keptAt(was, { places: places.map((p) => (p.eye ? [p.name, p.eye, p.at, p.lens] : p.name)), lights, flight, cars, body, PX }), dir = kept || path.join(out, 'old-pictures'), file = (d, view) => path.join(d, view + '.rgb'), list = (d) => path.join(d, 'pass.json');
  let timer = null; const end = new Promise((_, no) => { timer = setTimeout(() => no(new Error('not done in 5 min 30 s. ' + (fs.existsSync(list(dir)) && kept ? 'The old pictures are kept: ask the same again and only the new checkout is opened' : 'Ask for fewer places'))), 330000); });
  try {
    await Promise.race([end, (async () => {
      if (!fs.existsSync(list(dir))) { const part = dir + '.' + process.pid; fs.mkdirSync(part, { recursive: true });
        try { const prints = {}, poses = await pass({ ...common, root: was, poses: null, plant: '', onHub: (h) => { hub = h; }, got: async (view, name, made, give) => { prints[view] = { print: made.print, w: made.w, h: made.h }; fs.writeFileSync(file(part, view), zlib.deflateSync(await give(), { level: 1 })); } });
          if (faults.length) throw new Error('the old checkout itself did not come out whole: ' + faults.slice(0, 5).join('; '));
          fs.writeFileSync(list(part), JSON.stringify({ was, prints, poses })); if (!fs.existsSync(list(dir))) fs.renameSync(part, dir); }
        finally { fs.rmSync(part, { recursive: true, force: true }); } }
      else log('the old pictures are kept from an earlier run: ' + dir);
      const old = JSON.parse(fs.readFileSync(list(dir), 'utf8'));
      await pass({ ...common, root, poses: old.poses, plant, onHub: (h) => { hub = h; }, got: async (view, name, made, give) => { const o = old.prints[view]; if (o.w !== made.w || o.h !== made.h) throw new Error(`${view}: the pictures are ${o.w} x ${o.h} and ${made.w} x ${made.h}`);
        let d = { differ: 0, share: 0, worst: 0, at: null, seen: 0, beyond: 0, most: null };
        if (o.print !== made.print) { const x = zlib.inflateSync(fs.readFileSync(file(dir, view))), y = await give(); d = diff(x, y, o.w, o.h);
          if (judge(d) === 'DIFFERENT' && Object.values(views).filter((v) => v.pictures).length < 12) d.pictures = [['was', x], ['now', y], ['where', marked(x, y)]].map(([k, px]) => { const f = `${view}_${k}.png`; fs.writeFileSync(path.join(out, f), png(px, o.w, o.h)); return f; }); }
        views[view] = { verdict: judge(d), ...d }; if (d.differ) log(`  ${judge(d).padEnd(10)} ${view}: ${say(d)}`); } });
    })()]);
  } catch (e) { if (hub) await hub.close(); throw e; } finally { clearTimeout(timer); if (!kept) fs.rmSync(dir, { recursive: true, force: true }); }
  const all = Object.values(views), n = (v) => all.filter((x) => x.verdict === v).length, bad = n('DIFFERENT');
  fs.writeFileSync(path.join(out, 'same.json'), JSON.stringify({ was, now: root, plant: plant || null, lights, seconds: Math.round((Date.now() - t0) / 1000), kept, views, faults }, null, 1));
  for (const f of [...new Set(faults)].slice(0, 20)) log('FAULT ' + f);
  log(`${bad ? 'DIFFERENT' : faults.length ? 'NOT SAID, there were faults' : 'THE SAME'}: ${all.length} views, ${n('same')} to the last pixel, ${n('edge noise')} with edge noise, ${bad} different. ${took()}. same.json${bad ? ' and pictures' : ''} in ${out}`);
  return bad || faults.length ? 1 : 0;
}
module.exports = { diff, judge, say, route, png, marked, keptAt, run, LINE, STOPS, NOISE_PX, ROUND_PX };
