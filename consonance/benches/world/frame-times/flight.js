'use strict';
/* flight.js: free flight over the map, timed. One path flown twice in one opening of the hub, by the clock and not by the frame, so a slow frame is
 * followed by a longer step, as under a hand on the keys. The first pass meets every place for the first time (its near version is built while the camera
 * comes on); the second meets them built. For each pass its figures; for its ten longest frames, and every one over 50 ms, when it came, what was near, what was being
 * built and what the page was doing: the browser's own record of a long frame names the scripts in it, and in the first pass a look at the page's thread every millisecond (opening.js) says whether it was building, making shaders or sending to the
 * card. A long frame with little script in it waited for the card or its driver. The second pass goes without those looks, so its figures are the plain ones.
 * The camera is laid over the hub's by the same line the stills use (hubworld.js, hold), the hub's own loop running.
 * The flight is paced: from the rest before the first pass to the end of the second, no frame starts sooner than `pace` ms after the one before. Let go
 * as fast as it can, a quick page outruns the card; its frames pile up while the camera rests and clear in long stalls when it sets off, which is no
 * fault of the hub. A frame longer than the pace is not touched. So a paced median says nothing under the pace: what a frame costs is for cost.js. */
const fs = require('fs');
const nodePath = require('path');
const { looksOf, shiftOf, classesOf } = require('./opening.js');

const OVER = [8, 50], WORST = 10, CLEAR = 15, LONGEST_PASS = 170;   // ms; frames kept by name; metres over the ground; seconds a pass may take

// from the hub over the plain, through the solar farm and round the solar tower, past the cave and over the base, low through the power plant, over the dam and
// down between the terraced farms, along the cliffs to the grandstand, then up to 900 m and down again with the whole map ahead. x, y, z in the world's metres
const LINE = [[-260, 45, 260], [-1500, 40, 480], [-2700, 30, 620], [-3350, 26, 860], [-3950, 60, 420], [-3000, 90, -1100], [-1900, 70, -2150], [-1330, 60, -2430], [-300, 80, -2500], [900, 70, -1900], [1750, 50, -1750],
  [2900, 70, -1500], [3750, 50, -1750], [4400, 110, -800], [4000, 70, 700], [3450, 45, 1250], [2750, 80, 1700], [2100, 190, 2350], [1400, 190, 2430], [1130, 70, 1960], [995, 36, 1723], [850, 40, 1470], [330, 60, 1330], [60, 60, 1560], [-500, 70, 2300],
  [-900, 60, 3050], [-1800, 160, 2900], [-2700, 550, 1700], [-2500, 900, 0], [-1300, 900, -900], [0, 700, -300], [900, 420, 600]];

/** a smooth line through the points, as places one `step` of metres apart (the last step may be shorter). */
function path(points, step) {
  const at = (k) => points[Math.max(0, Math.min(points.length - 1, k))], out = [points[0]]; let left = step, was = points[0];
  for (let k = 0; k + 1 < points.length; k++) for (let j = 1; j <= 400; j++) { const u = j / 400, [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)];
    const p = b.map((_, i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u * u * u));
    left -= Math.hypot(...p.map((v, i) => v - was[i])); was = p; if (left <= 0) { out.push(p); left += step; } }
  if (was !== out[out.length - 1]) out.push(was);
  return out;
}
/** the places lifted clear of the ground under and round each, so the camera rises before a wall and not in one step at it. ground: heights, or null. */
function lifted(places, ground, round = 12) {
  const high = ground.map((_, i) => { let h = -Infinity; for (let k = Math.max(0, i - round); k <= Math.min(ground.length - 1, i + round); k++) if (Number.isFinite(ground[k])) h = Math.max(h, ground[k]); return h; });
  return places.map(([x, y, z], i) => { let s = 0, n = 0; for (let k = Math.max(0, i - round); k <= Math.min(high.length - 1, i + round); k++) { s += Math.max(places[k][1], high[k] + CLEAR); n++; } return [x, Math.max(s / n, Number.isFinite(ground[i]) ? ground[i] + CLEAR : -Infinity, high[i] > y ? y : -Infinity), z]; });
}

/** a pass's figures. frames: [{ ms, at (s into the pass), near: [names], built: [names being built], by (the nearest place) }] */
function figures(frames) {
  const a = frames.map((f) => f.ms).sort((x, y) => x - y), at = (q) => a[Math.min(a.length - 1, Math.floor(q * a.length))], r = (x) => (x === undefined ? null : +x.toFixed(1));
  return { frames: a.length, median: r(at(0.5)), p95: r(at(0.95)), longest: r(a[a.length - 1]), over8: a.filter((x) => x > OVER[0]).length, over: a.filter((x) => x > OVER[1]).length,
    worst: [...frames].sort((x, y) => y.ms - x.ms).slice(0, WORST).map((f) => ({ ...f, at: r(f.at) })) };
}
/** what the page was doing in a long frame. records: the browser's long-animation-frame entries, plain: { start, ms, scripts: [{ file, fn, by, ms }] } */
function doing(frame, records) {
  const from = frame.end - frame.ms, cut = (q) => Math.min(frame.end, q.start + q.ms) - Math.max(from, q.start), hit = records.filter((q) => cut(q) > 5).sort((a, b) => cut(b) - cut(a))[0];
  if (!hit) return 'no script on record: waiting';
  const by = new Map(); for (const q of hit.scripts) { const k = `${q.file || q.by}${q.fn ? ' ' + q.fn : ''}`; by.set(k, (by.get(k) || 0) + q.ms); }
  const all = [...by.values()].reduce((a, b) => a + b, 0), top = [...by].sort((a, b) => b[1] - a[1]).slice(0, 3).filter(([, ms]) => ms >= 1).map(([k, ms]) => `${k} ${Math.round(ms)} ms`);
  return `${top.join(', ') || 'next to no script'}${all < frame.ms / 2 ? `; the other ${Math.round(frame.ms - all)} ms waiting` : ''}`;
}
/** the same from the looks at the page's thread: what it was doing, where in the hub's own files, and for which place. pipes: [from, to, 1 when it was made inside a frame] of every shader the driver was asked for */
function doneIn(frame, looks, pipes = []) {
  const from = frame.end - frame.ms, by = new Map(), names = new Map(), places = new Map(), add = (m, k, v) => m.set(k, (m.get(k) || 0) + v); let seen = 0;
  for (const l of looks) { const ms = Math.min(frame.end, l.from + l.ms) - Math.max(from, l.from); if (!(ms > 0)) continue; seen += ms; const what = l.idle ? 'waiting' : l.what; add(by, what, ms); if (l.file) { if (!names.has(what)) names.set(what, new Map()); add(names.get(what), `${l.file} ${l.fn}`.trim(), ms); } if (l.place) add(places, l.place, ms); }
  if (seen < frame.ms / 2) return null;   // the looks do not cover it
  const best = (m) => [...m].sort((a, b) => b[1] - a[1]), meets = pipes.filter(([a, b]) => a < frame.end && b > from), made = meets.filter((q) => q[2]).length, hands = meets.length - made;
  return { parts: Object.fromEntries(best(by).map(([k, v]) => [k, Math.round(v)])), places: best(places).slice(0, 3).map(([k]) => k), hands, made,
    text: best(by).filter(([, v]) => v >= Math.max(3, frame.ms / 20)).map(([k, v]) => `${k} ${Math.round(v)}${names.has(k) ? ` (${best(names.get(k)).slice(0, 2).map(([n]) => n).join(', ')})` : ''}`).join(', ') + (places.size ? `; for ${best(places).slice(0, 3).map(([k]) => k).join(', ')}` : '') + (hands ? `; ${hands} shaders with the driver` : '') + (made ? `; ${made} SHADERS MADE INSIDE THE FRAME` : '') };
}
/** what the two passes say of each other, and at which places. A place is slow in a pass when a twentieth of the frames nearest to it are over 8 ms, or one is over 50. */
function verdict(first, second) {
  const slow = (frames) => { const by = new Map(); for (const f of frames) { const b = by.get(f.by) || { n: 0, over: 0, long: 0 }; by.set(f.by, b); b.n++; if (f.ms > OVER[0]) b.over++; if (f.ms > OVER[1]) b.long++; } return [...by].filter(([, b]) => b.long || b.over > b.n / 20).map(([k]) => k); };
  const a = slow(first), b = slow(second), both = a.filter((k) => b.includes(k)), once = a.filter((k) => !b.includes(k)), late = b.filter((k) => !a.includes(k));
  const parts = [both.length ? 'slow both times at ' + both.join(', ') : '', once.length ? 'slow the first time only at ' + once.join(', ') : '', late.length ? 'slow the second time only at ' + late.join(', ') : ''].filter(Boolean);
  return parts.length ? parts.join('; ') : 'slow in neither pass';
}

// said by the loader itself, as served: when a near version is asked for and when it is in. A hub without these lines is flown all the same, and nothing is said of building
const FILE = '/areas/index.js', LOG = '(window.__nearLog = window.__nearLog || []).push';
const PATCHES = [{ id: 'near-asked', file: FILE, from: 'const askNear = (rec) => { rec.asked = true;', to: `const askNear = (rec) => { rec.asked = true; ${LOG}([rec.name, 'asked', performance.now()]);` },
  { id: 'near-in', file: FILE, from: 'rec.near = n; if (rec.r.setSun)', to: `rec.near = n; ${LOG}([rec.name, 'in', performance.now()]); if (rec.r.setSun)` }];

// put in before the page's own scripts: when each shader was handed to the driver and when it came back; one made inside a frame is only seen to be asked for
const PIPES = `(() => { const P = window.__pipes = [], G = window.GPUDevice && GPUDevice.prototype; if (!G) return; const now = () => performance.now();
  for (const n of ['createRenderPipelineAsync', 'createComputePipelineAsync']) { const was = G[n]; if (was) G[n] = function (d) { const s = [now(), Infinity]; P.push(s); const p = was.call(this, d), end = () => { s[1] = now(); }; p.then(end, end); return p; }; }
  for (const n of ['createRenderPipeline', 'createComputePipeline']) { const was = G[n]; if (was) G[n] = function (d) { const t = now(), r = was.call(this, d); P.push([t, now(), 1]); return r; }; } })();`;
/** three's classes by line, so a look inside it can be told a shader from a drawing */
function classesIn(root) { const V = nodePath.join(root, 'app/vendor/three'), out = {}; for (const f of ['build/three.webgpu.js', 'build/three.core.js', 'build/three.tsl.js', 'addons/loaders/GLTFLoader.js']) if (fs.existsSync(nodePath.join(V, f))) out[nodePath.basename(f)] = classesOf(fs.readFileSync(nodePath.join(V, f), 'utf8')); return out; }

/** the two passes in an open hub (opened with hold and PATCHES). setPhase(name) tells the recorder. stall: ms planted half way through the second pass. pace: the least ms from one frame to the next, 0 for none. rate: the browser's, for the record */
async function fly(page, { root, speed, stall = 0, pace = 0, rate = 'uncapped', setPhase, line = LINE }) {
  const step = 10, flat = path(line, step), ground = await page.evaluate((ps) => { const L = window.__desert && window.__desert.land; return ps.map(([x, , z]) => { const h = L && L.at ? L.at(x, z) : null; return Number.isFinite(h) ? h : null; }); }, flat);
  const places = lifted(flat, ground.map((h) => (h === null ? NaN : h))), seconds = places.length * step / speed; if (seconds > LONGEST_PASS) throw new Error(`a pass of ${(places.length * step / 1000).toFixed(1)} km at ${speed} m/s takes ${Math.round(seconds)} s, more than ${LONGEST_PASS}`);
  await page.evaluate(async (ps, m) => { let plan = {}; try { plan = (await import('/app/home/world/areas/plan.js')).AREAS || {}; } catch (e) { /* no plan in this hub: no distances */ }
    const D = window.__desert, half = (f) => (f ? f.r || Math.hypot(f.w, f.d) / 2 : 0), wait = () => new Promise((r) => requestAnimationFrame(r)), N = ps.length;
    const pose = (metres) => { const s = Math.min(N - 1.001, Math.max(0, metres / m)), i = Math.floor(s), u = s - i, mix = (k) => ps[Math.min(N - 2, k)].map((v, j) => v + (ps[Math.min(N - 1, k + 1)][j] - v) * u), a = mix(i), k = Math.min(i, N - 10), p = mix(k), q = mix(k + 8), v = [q[0] - p[0], q[1] - p[1] - m * 0.8, q[2] - p[2]], l = Math.hypot(...v); return { pos: a, dir: v.map((x) => x / l), fov: 50 }; };
    const areas = () => { const i = D && D.areas && D.areas.info && D.areas.info(); return Object.entries((i && i.areas) || {}); };
    // the idle cameras choose near and far by a standing eye: they are ended before a pass, and kept from beginning in it, as a hand on the keys does
    let idled = 0; const awake = () => { const I = window.__W && window.__W.idle; if (!I) return; if (I.state().state === 'run') idled++; window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true })); };   // the hub hears the window's own events; it has no call for this
    let held = 0;   // one hold at a time: a new one, or 0, ends the one before
    window.__flight = { pace: (ms) => { const mine = ++held; let due = 0; const tick = () => { if (mine !== held) return; while (performance.now() < due); due = performance.now() + ms; requestAnimationFrame(tick); }; if (ms) requestAnimationFrame(tick); },
      start: async () => { awake(); await new Promise((r) => setTimeout(r, 1500)); window.__still = { pose: pose(0), ev: 0 }; for (let k = 0; k < 30; k++) await wait(); if (D && D.areas && D.areas.settled) await D.areas.settled(); await new Promise((r) => setTimeout(r, 1500)); return areas().filter(([, a]) => a.near).map(([n]) => n); },
      pass: async (speed, stall) => { const long = [], eye = typeof PerformanceObserver === 'function' && (PerformanceObserver.supportedEntryTypes || []).includes('long-animation-frame') ? new PerformanceObserver((l) => { for (const e of l.getEntries()) long.push({ start: e.startTime, ms: e.duration, scripts: e.scripts.map((q) => ({ file: (q.sourceURL || '').replace(/^.*\/app\//, '').replace(/\?.*$/, ''), fn: q.sourceFunctionName, by: q.invoker, ms: q.duration })) }); }) : null; if (eye) eye.observe({ type: 'long-animation-frame' });
        const frames = [], reached = new Set(), names = new Set(), t0 = await wait(), all = N * m / speed * 1000; let was = t0, planted = !stall, woke = t0; idled = 0;
        for (;;) { const t = await wait(), gone = t - t0, list = areas(); if (t - woke > 500) { woke = t; awake(); } const log = window.__nearLog || [], asked = new Set(); for (const [n, what] of log) if (what === 'asked') asked.add(n); else asked.delete(n);
          let by = 'the open land', best = Infinity; const near = []; for (const [n, a] of list) { names.add(n); const P = plan[n]; if (!P || !Number.isFinite(a.dist)) continue; const edge = a.dist - half(P.footprint); if (edge < best) { best = edge; by = n; } if (a.side === 'near' || (a.side === null && a.dist < P.swap)) { near.push(n); reached.add(n); } }
          frames.push({ ms: t - was, end: t, at: gone / 1000, near, built: [...asked], by }); was = t; if (gone >= all) break; window.__still = { pose: pose(gone / 1000 * speed), ev: 0 };
          if (!planted && gone > all / 2) { planted = true; const s = performance.now(); while (performance.now() - s < stall); } }
        if (eye) { await new Promise((r) => setTimeout(r, 300)); eye.disconnect(); }
        return { frames, idled, records: eye ? long : null, reached: [...reached], missed: [...names].filter((n) => !reached.has(n)), log: (window.__nearLog || []).map(([n, what, at]) => [n, what, +((at - t0) / 1000).toFixed(1)]) }; } }; }, places, step);
  const out = { km: +(places.length * step / 1000).toFixed(1), speed, seconds: Math.round(seconds), pace, rate, passes: [] };
  await page.evaluate((ms) => window.__flight.pace(ms), pace);
  for (const k of [1, 2]) { await setPhase('rest'); const already = await page.evaluate(() => window.__flight.start()); await setPhase('flight' + k);
    let cdp = null, beacon = 0; if (k === 1) { cdp = await page.createCDPSession(); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start'); beacon = await page.evaluate(async () => { await new Promise((r) => setTimeout(r, 200)); const f = function openingBeacon() { const t = performance.now(); while (performance.now() - t < 60); return t; }; return f(); }); }   // the looks are running before the mark is made, and the mark is long enough to be seen on a busy machine
    const { records, ...r } = await page.evaluate((s, ms) => window.__flight.pass(s, ms), speed, k === 2 ? stall : 0);
    let looks = null, pipes = []; if (cdp) { const { profile } = await cdp.send('Profiler.stop'); looks = looksOf(profile, shiftOf(profile, beacon), classesIn(root)); pipes = await page.evaluate(() => (window.__pipes || []).map(([a, b, c]) => [a, Number.isFinite(b) ? b : 1e12, c || 0])); await cdp.detach(); } const f = figures(r.frames), tell = (w) => { const d = looks && doneIn(w, looks, pipes); return d ? { ...w, doing: d.text, parts: d.parts, forPlaces: d.places } : { ...w, doing: records ? doing(w, records) : 'this browser keeps no record of long frames' }; };
    out.passes.push({ already, ...r, ...f, worst: f.worst.map(tell), stops: r.frames.filter((q) => q.ms > OVER[1]).map(tell), each: r.frames.map(({ end, ...q }) => q) }); }
  await setPhase('rest'); await page.evaluate(() => { window.__flight.pace(0); window.__still = null; });
  out.says = verdict(out.passes[0].each, out.passes[1].each); return out;
}
/** the rate a flight was flown at, in words: two flights are laid side by side only when these are the same */
const rateOf = ({ pace, rate }) => [pace ? `PACED at ${pace} ms a frame` : '', rate === 'paced' ? "at the browser's own rate" : ''].filter(Boolean).join(' and ') || 'UNCAPPED';
/** the passes as lines to read */
function text(f) {
  const l = [`  flight ${f.km} km at ${f.speed} m/s, ${f.seconds} s a pass; near to ${f.passes[0].reached.join(', ') || 'no place'}${f.passes[0].missed.length ? '; NOT REACHED: ' + f.passes[0].missed.join(', ') : ''}`];
  f.passes.forEach((p, i) => { l.push(`  ${i ? 'second' : 'first '} pass: ${rateOf(f)}, median ${p.median}  p95 ${p.p95}  longest ${p.longest} ms, ${p.over8} over 8, ${p.over} over 50  (${p.frames} frames; near versions in before it: ${p.already.join(', ') || 'none'})`);
    const more = p.stops.filter((q) => !p.worst.some((w) => w.end === q.end)).slice(0, 30);
    for (const w of [...p.worst, ...more]) l.push(`      ${w.ms.toFixed(1).padStart(6)} ms at ${w.at.toFixed(1).padStart(5)} s, by ${w.by}; near: ${w.near.join(', ') || 'none'}${w.built.length ? '; being built: ' + w.built.join(', ') : ''}; ${w.doing}`); });
  l.push('  THE TWO PASSES: ' + f.says); return l;
}
/** what of the flight is over the bar. p95: ms for the second pass, 0 for no bar */
// (void: a flight that chose its near versions from one spot says nothing about flying)
const over = (f, p95) => f.passes.flatMap((p, i) => [p.idled ? `flight, ${i ? 'second' : 'first'} pass: VOID, the idle cameras ran` : '', p.each && p.each.length > 100 && new Set(p.each.map((q) => q.by)).size < 2 ? `flight, ${i ? 'second' : 'first'} pass: VOID, the nearest place never changed` : '', p.over ? `flight, ${i ? 'second' : 'first'} pass: ${p.over} frames over ${OVER[1]} ms` : '', i && p95 && p.p95 > p95 ? `flight, second pass: its p95 is ${p.p95} ms, over ${p95}` : '']).filter(Boolean);

module.exports = { fly, rateOf, figures, doing, doneIn, PIPES, verdict, text, over, path, lifted, LINE, PATCHES };
