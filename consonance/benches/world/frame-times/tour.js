'use strict';
/* tour.js: the hub as it runs, place by place, then one walk and one drive, in one opening. Where lanes.js draws the frames itself, here the hub's OWN loop draws
 * them (the camera laid over by the line the stills use, hubworld.js hold), so what is timed is what the app runs. For each spell: median, p95, longest, the 1 %
 * and 0.1 % lows (the mean of the slowest frames, the way games are reported), and the lanes apart:
 *   script   W.tick and W.render by the hub's own clock. Its median counts the waiting inside its calls to the card; its fastest tenth is its own work
 *   card     the card's own clock over every pass; load: its driver's word
 *   drawing  the browser's drawing process, processor time
 * and which of them is the limit. The first SETTLE ms of every spell are thrown away: a page let go runs ahead of the card for some 200 frames, then is held, and
 * a figure over both is of neither. halves: the medians of the spell's two halves, so a spell that still turned is seen.
 * Memory by process, open and at the end: the page's, the drawing process's, and the card's by each. With --app, another program's processor time is read beside
 * the frames, and the frames under its bursts are set against the rest.
 *
 *   node tour.js --hub <checkout> --out <folder> [--cars-from <game folder>] [--window 2560x1440] [--clock 2026-12-21T12:00:00] [--slow 4] [--app consonance]
 *                [--places hub,gate,drive,town,circuit,needle,drift,hall] [--lines walk,road,road,lap,drift,past:<place>,on:<road>[@metres]] [--roads-from <checkout>] [--list yes] [--off part;part] [--plant 3] [--name day] [--why yes] [--early yes]
 *   --eyes "edge: 60,60,8 to 0,0,30; loop: ...": places of your own beside those of --places (none asked: --places none), as map-stills takes them: x,z,up to x,z,up, up over the ground
 *   --lines past:cinema: a drive at 80 m/s along the nearest road of 400 m or more, from 700 m before the place to 100 m past it (less where the road is
 *   shorter); any name of the checkout's plan of places. Several with commas: a drive past each, with its own figures
 *   --lines "on:the east rim@1500": a drive at 80 m/s along the road of that name, from so many metres along it, 30 s or to its end. --roads-from <checkout>: the
 *   named roads are read there and not in the checkout timed, so one that has no such road yet is timed from the very same moving eye, through the air
 *   The opening is on record in every run: when the hub was first shown, when every place stood, and the frames between (over 25 and 50 ms, and the longest)
 *   --off unseen: with everything drawn that the land hides (outside/unseen.js), where the hub has that rule
 *   --list yes: at each place, the draws of one frame by the part that makes them. --off "part;part": each a pattern for the names --list says; the place timed with that
 *   part hidden, then whole again
 *   --slow: the page's thread slowed so many times (the browser's own); --plant: ms of waiting put in every frame's script at the first place, which must show
 *   --why: on each line, the browser's own record of its garbage collections (when, how long, how many) and what the page's code allocated, by function. It slows
 *          the page a little: a run to find a cause with, never one for a figure
 *   --early: the lines begin as soon as the hub is drawn, while the places still come in; late: how many frames took over 14, 25 and 50 ms, and how many places
 *          came in meanwhile. Give no places with it, for a place waits until all stand
 * Take the exclusive hold round it (heavy-run.js). It ends itself. Cars are said by number only. */
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const { pathToFileURL } = require('url');

const SETTLE = 2500, SPELL = 5000, END = 345000 /* ms, from when the hub stands */, OPENS = 600000 /* for it to stand: on a busy machine it takes minutes */, HIS = ['acs.exe', 't180-track-builder.exe', 't-180 hub preview.exe'], r2 = (x) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 100) / 100);
const sorted = (a) => [...a].sort((x, y) => x - y), at = (a, q) => (a.length ? sorted(a)[Math.min(a.length - 1, Math.floor(q * a.length))] : null), mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
/** the mean of the slowest share of the frames, ms: a "low" */
const low = (ms, share) => mean(sorted(ms).slice(-Math.max(1, Math.ceil(ms.length * share))));
/** the figures of a spell. rows: [ms since the frame before, tick ms, render ms, end] */
function figures(rows, { card = null, drawing = null } = {}) {
  const ms = rows.map((r) => r[0]), script = rows.map((r) => r[1] + r[2]), n = ms.length, h = n >> 1; if (!n) return { frames: 0 };
  const f = { frames: n, median: at(ms, 0.5), p95: at(ms, 0.95), longest: Math.max(...ms), low1: low(ms, 0.01), low01: low(ms, 0.001), over8: ms.filter((x) => x > at(ms, 0.5) + 8).length,
    script: at(script, 0.5), scriptOwn: at(script, 0.1), tick: at(rows.map((r) => r[1]), 0.5), card, drawing, mean: mean(ms), halves: [at(ms.slice(0, h), 0.5), at(ms.slice(h), 0.5)] };
  for (const k of Object.keys(f)) if (typeof f[k] === 'number') f[k] = r2(f[k]); f.halves = f.halves.map(r2); f.limit = limitOf(f); return f;
}
/** the longer lane of script (its own work, not its waiting) and the card, level within a tenth. When neither fills eight tenths of the mean frame, the browser
 * between them holds it. drawing is processor time summed over several threads, so it can be longer than the frame and is never set against the lanes */
function limitOf({ scriptOwn, card, mean: frame }) {
  if (scriptOwn == null || card == null) return 'not read'; const [a, b] = scriptOwn > card ? ['script', 'card'] : ['card', 'script'], most = Math.max(scriptOwn, card), least = Math.min(scriptOwn, card);
  if (frame && most < 0.8 * frame) return `the browser between them (${a} the longer)`; return least >= 0.9 * most ? `${a} and ${b}, level` : a;
}
/** another program's bursts beside the frames. cpu: [[wall ms, processor ms so far]]; frames: [end in wall ms, ms]. A burst: over `least` ms of processor in a reading */
function beside(cpu, frames, least = 60) {
  const bursts = []; for (let i = 1; i < cpu.length; i++) { const d = cpu[i][1] - cpu[i - 1][1]; if (d >= least) { const b = bursts[bursts.length - 1]; if (b && cpu[i - 1][0] - b.to < 60) { b.to = cpu[i][0]; b.ms += d; } else bursts.push({ from: cpu[i - 1][0], to: cpu[i][0], ms: d }); } }
  const all = cpu.length > 1 ? (cpu[cpu.length - 1][1] - cpu[0][1]) / (cpu[cpu.length - 1][0] - cpu[0][0]) : null, on = [], off = [], usual = at(frames.map((f) => f[1]), 0.5); let k = 0, with8 = 0, seen = 0;
  for (const b of bursts) { while (k < frames.length && frames[k][0] < b.from) k++; let j = k, worst = 0; while (j < frames.length && frames[j][0] - frames[j][1] <= b.to) { worst = Math.max(worst, frames[j][1]); j++; } if (j > k) { seen++; on.push(worst); if (worst > usual + 8) with8++; } }
  const inside = (t) => bursts.some((b) => t >= b.from - 5 && t <= b.to + 20); for (let i = 0; i + 30 < frames.length; i += 30) { const c = frames.slice(i, i + 30); if (!c.some((f) => inside(f[0]))) off.push(Math.max(...c.map((f) => f[1]))); }
  const gaps = bursts.slice(1).map((b, i) => b.from - bursts[i].from); return { share: r2(all), bursts: bursts.length, seen, every: r2(at(gaps, 0.5)), each: r2(at(bursts.map((b) => b.ms), 0.5)), worstOn: r2(at(on, 0.5)), worstOff: r2(at(off, 0.5)), over8: with8 };
}

/** the page's garbage collections out of a trace, on the page's own thread. from: the trace's clock at the spell's start, us. Pieces under one another are counted once, and
 * of a full one only those of 1 ms and more: V8 does a little of it all the time, and that is not a stretch anybody sees. worst: its longest pieces by V8's own names */
function collections(events, from) {
  const X = events.filter((e) => e.ph === 'X' && e.dur > 0 && /^(MajorGC|MinorGC|V8\.GC)/.test(e.name)), by = new Map(); for (const e of X) { const k = e.pid + ':' + e.tid; if (!by.has(k)) by.set(k, []); by.get(k).push(e); }
  const page = [...by.values()].map((l) => [l, l.filter((e) => /^(MajorGC|MinorGC)$/.test(e.name)).length]).sort((a, b) => b[1] - a[1])[0]; if (!page) return { full: [], small: { n: 0, ms: 0, longest: 0 } };
  const top = []; let end = -Infinity; for (const e of page[0].sort((a, b) => a.ts - b.ts || b.dur - a.dur)) { if (e.ts < end) continue; end = e.ts + e.dur; top.push(e); }
  const minor = (e) => /MinorGC|SCAVENG|MINOR/i.test(e.name), small = top.filter(minor), full = []; for (const e of top) { if (minor(e) || e.dur < 1000) continue; const t = (e.ts - from) / 1e6, l = full[full.length - 1]; if (l && t - l.to < 2) { l.to = t; l.ms += e.dur / 1000; l.longest = Math.max(l.longest, e.dur / 1000); l.pieces++; l.worst.push(e); } else full.push({ from: t, to: t, ms: e.dur / 1000, longest: e.dur / 1000, pieces: 1, worst: [e] }); }
  return { full: full.map((g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, k === 'worst' ? v.sort((a, b) => b.dur - a.dur).slice(0, 3).map((e) => `${e.name} ${r2(e.dur / 1000)}`) : r2(v)]))), small: { n: small.length, ms: r2(small.reduce((a, e) => a + e.dur, 0) / 1000), longest: r2(Math.max(0, ...small.map((e) => e.dur)) / 1000) } };
}
/** what was allocated, by function: [[file and function, MB]], the most first */
function allocated(head) { const out = new Map(); let all = 0; const go = (n) => { const c = n.callFrame, k = c.url ? c.url.split('?')[0].replace(/^.*\/(app|home)\//, '') + ':' + (c.lineNumber + 1) + ' ' + (c.functionName || '(no name)') : c.functionName; all += n.selfSize; out.set(k, (out.get(k) || 0) + n.selfSize); n.children.forEach(go); }; go(head); return { MB: r2(all / 1e6), top: [...out].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => [k, r2(v / 1e6)]) }; }

// ---- where the camera goes: the checkout's own roads ----
const eyeAt = (x, z, up, tx, tz, tup) => ({ x, z, up, tx, tz, tup });
const HELD = { hub: { what: "the hub's own camera" }, gate: { what: 'stepping out of the gate', eye: eyeAt(-15, 56, 1.65, -48.1, 179.7, 11) }, drive: { what: 'the drive to the Ring, at a seat', eye: eyeAt(-81.7, 294.9, 1.6, -48.1, 179.7, 11) },
  town: { what: 'the town, its main street', road: 'town, main street', from: 25, up: 1.65 }, circuit: { what: 'the race circuit, the grid', lap: 13400, up: 1.2 }, needle: { what: 'the race circuit, in the Needle', lap: 7640, up: 1.2 },
  drift: { what: 'the drift track, the start of its lap', drift: () => 0, up: 1.2 }, hall: { what: 'the drift track, the way into its Hall', drift: (D) => D.hall - 40, up: 1.2 } };
/** the piece of the nearest long road that passes a place: roads [{ name, p, y }], from `before` m ahead of its nearest point to `after` m beyond, the way round that has the longer run-up */
function pastOf(roads, at, before = 700, after = 100) {
  let best = null; for (const r of roads) { const c = [0]; for (let i = 1; i < r.p.length; i++) c.push(c[i - 1] + Math.hypot(r.p[i][0] - r.p[i - 1][0], r.p[i][1] - r.p[i - 1][1])); const all = c[c.length - 1]; if (all < 400) continue;
    r.p.forEach((q, i) => { const d = Math.hypot(q[0] - at.x, q[1] - at.z); if (!best || d < best.d) best = { d, r, c, i, all }; }); }
  if (!best) throw new Error('no road of 400 m'); const { r, c, i, all, d } = best, back = c[i] < before && all - c[i] > c[i], a = back ? c[i] - after : c[i] - before, b = back ? c[i] + before : c[i] + after, keep = c.map((m, k) => (m >= a && m <= b ? k : -1)).filter((k) => k >= 0); if (back) keep.reverse();
  return { road: r.name, off: d, metres: Math.min(all, b) - Math.max(0, a), line: { p: keep.map((k) => r.p[k]), y: r.y ? keep.map((k) => r.y[k]) : null } };
}
/** a road from `from` m along it, and how long a drive of at most `most` seconds on it takes */
function onOf(roads, name, from = 0, speed = 80, most = 30) {
  const r = roads.find((x) => x.name === name); if (!r) throw new Error('no road ' + name); const c = [0]; for (let i = 1; i < r.p.length; i++) c.push(c[i - 1] + Math.hypot(r.p[i][0] - r.p[i - 1][0], r.p[i][1] - r.p[i - 1][1]));
  const all = c[c.length - 1], a = Math.max(0, c.findIndex((m) => m >= from)); if (!(from >= 0 && from < all - speed)) throw new Error(`${name} is ${Math.round(all)} m long: nothing to drive from ${from}`);
  return { road: name, from: c[a], seconds: Math.min(most, (all - c[a]) / speed), line: { p: r.p.slice(a), y: r.y ? r.y.slice(a) : null } };
}
async function linesOf(root, roadsFrom = root) {
  const mod = (f) => import(pathToFileURL(path.join(root, 'app/home/world/outside', f)).href), [N, C, R, G] = await Promise.all(['network.js', 'circuit_line.js', 'roadline.js', 'ring_line.js'].map(mod));
  const lap = C.layCircuit(R.layRoad), road = (n) => { const r = N.ROADS.find((x) => x.name === n); if (!r) throw new Error('no road ' + n); return { p: r.p, y: r.y }; }, ring = { p: G.RING.p, y: G.RING.y };
  const deg = ([x, z]) => Math.atan2(z, x) * 180 / Math.PI, near = (b) => ring.p.reduce((m, q, i) => (Math.abs(deg(q) - b) < Math.abs(deg(ring.p[m]) - b) ? i : m), 0), i0 = near(-20), up = deg(ring.p[(i0 + 5) % ring.p.length]) > deg(ring.p[i0]) ? 1 : -1, round = Array.from({ length: ring.p.length }, (_, k) => (i0 + up * k + ring.p.length * 2) % ring.p.length);
  const F = path.join(root, 'app/home/world/outside/drift_line.js'), D = fs.existsSync(F) ? await import(pathToFileURL(F).href) : null, dl = D && D.WAYS.find((w) => w.name === 'the lap');   // not every checkout has a drift track
  const drift = dl && { p: dl.p, y: dl.y, s: dl.s, hall: dl.s[dl.p.reduce((m, q, i) => (Math.hypot(q[0] - D.HALL.x, q[1] - D.HALL.z) < Math.hypot(dl.p[m][0] - D.HALL.x, dl.p[m][1] - D.HALL.z) ? i : m), 0)] };
  const drive = road('the drive'), walk = { p: [[-4, 14], [-8, 30], ...drive.p], y: [0, 0, ...(drive.y || drive.p.map(() => null))] };
  const plan = await import(pathToFileURL(path.join(root, 'app/home/world/areas/plan.js')).href), spots = { ...plan.AREAS, ...plan.BESIDE };
  const past = (name) => { const at = spots[name]; if (!at) throw new Error('no place ' + name); const l = pastOf(N.ROADS, at); return { what: `a drive past ${name}, on ${l.road}, ${Math.round(l.off)} m off, ${Math.round(l.metres)} m`, speed: 80, up: 1.2, seconds: l.metres / 80, line: l.line }; };
  const named = roadsFrom === root ? N : await import(pathToFileURL(path.join(roadsFrom, 'app/home/world/outside/network.js')).href);
  const on = (what) => { const [name, from = '0'] = what.split('@'), l = onOf(named.ROADS, name.trim(), Number(from)); return { what: `a drive on ${l.road} from ${Math.round(l.from)} m, ${Math.round(l.seconds * 80)} m`, speed: 80, up: 1.2, seconds: l.seconds, line: l.line }; };
  return { lap, drift, road, past, on, LINES: { walk: { what: 'a walk from the cars out by the gate and down the drive', speed: 4.2, up: 1.65, seconds: 30, line: walk }, road: { what: 'a drive on the main road, past the station and the town', speed: 80, up: 1.2, seconds: 45, line: { p: round.map((i) => ring.p[i]), y: ring.y ? round.map((i) => ring.y[i]) : null } },
    lap: { what: 'a drive on the race circuit', speed: 80, up: 1.2, seconds: 40, line: { p: lap.p, y: lap.y } },
    ...(drift ? { drift: { what: 'a drive on the drift track', speed: 25, up: 1.2, seconds: 40, line: { p: drift.p, y: drift.y } } } : {}) } };
}

// ---- in the page ----
const FILE = '/world/world.js', TOLD = 'fr.tick = t1 - t0; tellFrame();', PATCH = [{ id: 'told', file: FILE, from: TOLD, to: TOLD + ' if (window.__told) window.__told(fr);' }, { id: 'plant', file: FILE, from: 'const t0 = performance.now(); tick(dt); const t1', to: 'const t0 = performance.now(); if (window.__plant) while (performance.now() - t0 < window.__plant); tick(dt); const t1' }];
function install() {
  const W = window.__W, D = window.__desert, R = W.renderer, T = window.__tour = {}, nap = (ms) => new Promise((r) => setTimeout(r, ms)), clock = !!(R.backend && R.backend.trackTimestamp && R.resolveTimestampsAsync), pool = () => R.backend.timestampQueryPool && R.backend.timestampQueryPool.render;
  let rows = null, last = 0, line = null, begun = 0, card = 0, asked = null, n = 0, on = true; const ground = (x, z) => { const h = D && D.land && D.land.at ? D.land.at(x, z) : 0; return Number.isFinite(h) ? h : 0; };
  const read = async () => { const p = pool(); if (!clock || !p || p.currentQueryIndex === 0) return 0; await R.resolveTimestampsAsync('render'); let s = 0; for (const d of pool().timestamps.values()) s += d; return s; };
  const pose = (e) => { const p = [e.x, (e.y == null ? ground(e.x, e.z) : Math.max(e.y, ground(e.x, e.z))) + e.up, e.z], q = [e.tx, (e.ty == null ? ground(e.tx, e.tz) : e.ty) + e.tup, e.tz], v = q.map((c, i) => c - p[i]), l = Math.hypot(...v); window.__still = { pose: { pos: p, dir: v.map((c) => c / l), fov: 55 }, ev: 0 }; };
  const along = (L, m) => { const s = Math.min(L.p.length - 1.001, Math.max(0, L.at(m))), i = Math.floor(s), u = s - i, mix = (a) => a[i] + (a[i + 1] - a[i]) * u; return { x: mix(L.xs), z: mix(L.zs), y: L.y ? mix(L.y) : null }; };
  const made = (L) => { const c = [0]; for (let i = 1; i < L.p.length; i++) c.push(c[i - 1] + Math.hypot(L.p[i][0] - L.p[i - 1][0], L.p[i][1] - L.p[i - 1][1])); let k = 0; return { p: L.p, xs: L.p.map((q) => q[0]), zs: L.p.map((q) => q[1]), y: L.y && L.y.every((h) => h != null) ? L.y : null, at: (m) => { while (k > 0 && c[k] > m) k--; while (k < c.length - 2 && c[k + 1] < m) k++; return k + (m - c[k]) / ((c[k + 1] - c[k]) || 1); } }; };
  window.__told = (fr) => { const t = performance.now(); if (rows && last) rows.push([t - last, fr.tick, fr.render, t]); last = t; if (++n % 24 === 0 && !asked) asked = read().then((x) => { card += x; asked = null; });
    if (line) { const m = (t - begun) / 1000 * line.speed, a = along(line.L, m), b = along(line.L, m + Math.max(3, line.speed * 0.5)); pose({ ...a, up: line.up, tx: b.x, tz: b.z, ty: b.y == null ? null : Math.max(b.y, ground(b.x, b.z)), tup: line.up * 0.9 }); } };
  setInterval(() => window.dispatchEvent(new Event('pointermove')), 1500);   // the idle cameras stay away
  T.hold = async (e) => { line = null; if (e) pose(e); else window.__still = null; const end = performance.now() + 25000; await nap(800); if (D && D.areas && D.areas.settled) await Promise.race([D.areas.settled(), nap(25000)]); while (D && D.shade && D.shade.busy && D.shade.busy() && performance.now() < end) await nap(100); return performance.now() < end; };
  T.begin = async () => { if (asked) await asked; await read(); rows = []; card = 0; last = 0; n = 0; return performance.now(); };
  T.end = async () => { const r = rows; rows = null; if (asked) await asked; card += await read(); const i = R.info.render; return { rows: r, card: clock && r.length ? card / r.length : null, draws: i.drawCalls, tris: i.triangles }; };
  T.go = async (l, seconds) => { line = { ...l, L: made(l.line) }; begun = performance.now(); await nap(seconds * 1000); line = null; };
  T.head = (l) => { const L = made(l.line), a = along(L, 0), b = along(L, 5); pose({ ...a, up: l.up, tx: b.x, tz: b.z, ty: b.y, tup: l.up * 0.9 }); };
  // which part a drawn thing belongs to: the road it is of, else its group under the scene and its own name, each without its numbers
  const plain = (n) => (n || '').replace(/[-_]?-?\d+(\.\d+)?(_-?\d+)*/g, ''), partOf = (o) => { if (o.userData && o.userData.road) return 'road: ' + o.userData.road; const up = []; for (let p = o; p && p.type !== 'Scene'; p = p.parent) if (p.name) up.push(plain(p.name)); return [...new Set([up[up.length - 1] || '(no name)', up[0] || ''])].filter(Boolean).join(' / '); };
  // every draw of one frame, by part: { part: [draws, triangles] }, and each thing drawn by its own name
  T.list = () => new Promise((done, fail) => { const B = R.backend, draw = B.draw, parts = {}, names = {}; let frames = 0; const told = window.__told;
    B.draw = function (ro, ...rest) { if (frames === 1) { const o = ro.object, k = partOf(o), g = ro.geometry, n = ((g.index || g.attributes.position || { count: 0 }).count / 3) * (o.isInstancedMesh ? o.count : 1), a = parts[k] || (parts[k] = [0, 0]); a[0]++; a[1] += n; const own = (o.name || '') + ' | ' + k; names[own] = (names[own] || 0) + 1; } return draw.call(this, ro, ...rest); };
    window.__told = (fr) => { told(fr); if (++frames === 2) { B.draw = draw; window.__told = told; done({ parts, names }); } }; setTimeout(() => { B.draw = draw; window.__told = told; fail(new Error('no frame was drawn to list')); }, 5000); });
  const within = (o) => { let s = ''; for (let p = o.parent; p; p = p.parent) if (p.name) s += ' | in ' + p.name; return s; };
  let hidden = null; T.off = (re) => { const U = window.__desert && window.__desert.unseen; if (U && U.on) { U.on(re !== 'unseen'); if (re === 'unseen') return 1; } if (hidden) { for (const [o, m] of hidden) o.layers.mask = m; hidden = null; } if (!re) return 0; const x = new RegExp(re); hidden = []; W.scene.traverse((o) => { if ((o.isMesh || o.isLine || o.isPoints || o.isSprite) && x.test((o.name || '') + ' | ' + partOf(o) + within(o))) { hidden.push([o, o.layers.mask]); o.layers.mask = 0; } }); return hidden.length; };
  T.what = () => { const s = W.stats(); return { cars: s.loaded, texMB: s.texMB, geoMB: s.geoMB, heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null, buffer: [R.domElement.width, R.domElement.height], origin: performance.timeOrigin }; };
  return { clock };
}

/** from the page's first moment: the frames, when the hub was first shown and when every place stood. install() takes __told over when the first spell begins */
const OPENING = `(() => { const O = window.__open = { frames: [], shown: null, settled: null }, nap = (ms) => new Promise((r) => setTimeout(r, ms)); let last = 0;
  window.__told = () => { const t = performance.now(); if (last && O.shown !== null && O.settled === null) O.frames.push([t, t - last]); last = t; };
  (async () => { while (!(window.__W && window.__W.drawnWhole)) await nap(20); await window.__W.drawnWhole; O.shown = performance.now(); while (!(window.__desert && window.__desert.areas && window.__desert.areas.settled)) await nap(50); await window.__desert.areas.settled(); O.settled = performance.now(); })().catch((e) => { O.fault = String(e); }); })();`;
/** { shown, settled, frames: [[at, ms]] } in ms of the page -> the opening's figures */
function openingOf({ shown, settled, frames, fault = '' }) { const ms = frames.map((f) => f[1]), over = (k) => ms.filter((x) => x > k).length; return { shown: r2(shown / 1000), settled: settled === null ? null : r2(settled / 1000), frames: ms.length, median: r2(at(ms, 0.5)), p95: r2(at(ms, 0.95)), longest: ms.length ? r2(Math.max(...ms)) : null, over25: over(25), over50: over(50), fault }; }

// ---- beside the browser ----
const ps = (cmd) => { const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', cmd], { encoding: 'utf8', windowsHide: true }); return r.status === 0 ? r.stdout : ''; };
const his = () => { const r = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error('the list of running programs could not be read'); const l = r.stdout.toLowerCase(); return HIS.filter((n) => l.includes('"' + n + '"')); };
/** MB by process: { page: { private, card }, drawing: { private, card } } and the whole card's */
async function memory(cdp) {
  const { processInfo } = await cdp.send('SystemInfo.getProcessInfo'), of = (t) => processInfo.filter((p) => p.type === t).map((p) => p.id), out = {};
  const said = ps(`Get-Process -Id ${processInfo.map((p) => p.id).join(',')} -ErrorAction SilentlyContinue | % { "P $($_.Id) $($_.PrivateMemorySize64) $($_.WorkingSet64)" }; (Get-Counter '\\GPU Process Memory(*)\\Dedicated Usage' -ErrorAction SilentlyContinue).CounterSamples | % { "G $($_.InstanceName) $($_.CookedValue)" }`).split(/\r?\n/);
  for (const [name, type] of [['page', 'renderer'], ['drawing', 'GPU']]) { const ids = of(type), P = said.filter((l) => l[0] === 'P' && ids.includes(Number(l.split(' ')[1]))).map((l) => l.split(' ')), G = said.filter((l) => l[0] === 'G' && ids.some((i) => l.includes(`pid_${i}_`))).map((l) => Number(l.split(' ')[2]));
    out[name] = { privateMB: Math.round(P.reduce((s, l) => s + Number(l[2]), 0) / 1e6), workingMB: Math.round(P.reduce((s, l) => s + Number(l[3]), 0) / 1e6), cardMB: Math.round(G.reduce((s, x) => s + x, 0) / 1e6) }; }
  const g = spawnSync('nvidia-smi', ['--query-gpu=memory.used', '--format=csv,noheader,nounits'], { encoding: 'utf8', windowsHide: true }); out.wholeCardMB = g.status === 0 ? Number(g.stdout.trim()) : null; return out;
}
function watchApp(name) {
  const c = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', `$p = Get-Process -Name '${name}' -ErrorAction Stop | Select-Object -First 1; while ($true) { $p.Refresh(); [Console]::Out.WriteLine("$(([DateTime]::UtcNow - [DateTime]'1970-01-01').TotalMilliseconds) $($p.TotalProcessorTime.TotalMilliseconds)"); [Threading.Thread]::Sleep(10) }`], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  let said = ''; c.stdout.on('data', (b) => { said += b; }); return () => { c.kill(); return said.split(/\r?\n/).slice(0, -1).map((l) => l.replace(/,/g, '.').split(' ').map(Number)).filter((a) => a.length === 2 && a.every(Number.isFinite)); };
}
function watchCard() { const c = spawn('nvidia-smi', ['--query-gpu=utilization.gpu,clocks.sm', '--format=csv,noheader,nounits', '-lms', '500'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] }), seen = []; c.on('error', () => {}); c.stdout.on('data', (b) => { for (const l of String(b).trim().split(/\r?\n/)) { const [u, m] = l.split(', ').map(Number); if (Number.isFinite(u) && Number.isFinite(m)) seen.push([Date.now(), u, m]); } }); return { of: (a, b) => { const s = seen.filter((x) => x[0] >= a && x[0] <= b); return s.length ? { load: Math.round(mean(s.map((x) => x[1]))), mhz: Math.round(mean(s.map((x) => x[2]))) } : null; }, end: () => c.kill() }; }

/** "edge: x,z,up to x,z,up; ..." -> places to hold the camera at */
function eyesOf(text) { return text.split(';').map((x) => x.trim()).filter(Boolean).map((x) => { const m = /^([\w-]+)\s*:\s*(.+?)\s+to\s+(.+)$/.exec(x), n = m ? [m[2], m[3]].flatMap((s) => s.split(',').map(Number)) : []; if (n.length !== 6 || !n.every(Number.isFinite)) throw new Error('an eye is like edge: 60,60,8 to 0,0,30, not ' + x); return { id: m[1], what: 'an eye at ' + m[2] + ' to ' + m[3], eye: eyeAt(...n) }; }); }

async function tour({ root, out, ac = '', window: win = '2560x1440', clock = '2026-12-21T12:00:00', slow = 1, app = '', places, lines, list = false, off = [], plant = 0, why = false, early = false, roadsFrom = root, eyes = '', name = 'tour', log = console.log }) {
  const { openHub } = require('../../lib/hubworld.js'), { looksOf } = require('./opening.js'), on = his(); if (on.length) throw new Error(on.join(' and ') + ' is running: not now');
  fs.mkdirSync(out, { recursive: true }); const W = await linesOf(root, roadsFrom), P = places.map((id) => { const h = HELD[id]; if (!h) throw new Error('places are ' + Object.keys(HELD).join(', ')); let eye = h.eye || null;
    if (h.road) { const r = W.road(h.road), i = Math.min(h.from, r.p.length - 8), q = r.p[Math.max(0, r.p.length > 30 ? i : 2)], t = r.p[r.p.length - 1]; eye = eyeAt(q[0], q[1], h.up, t[0], t[1], h.up); }
    if (h.drift && !W.drift) throw new Error('this checkout has no drift track');
    if (h.lap || h.drift) { const L = h.drift ? W.drift : W.lap, from = h.drift ? Math.max(0, h.drift(L)) : h.lap, k = (m) => { const g = L.s.findIndex((s) => s >= m); return g < 0 ? L.p.length - 1 : g; }, i = k(from), j = k(from + (h.drift ? 30 : 60)); eye = { ...eyeAt(L.p[i][0], L.p[i][1], h.up, L.p[j][0], L.p[j][1], h.up), y: L.y[i], ty: L.y[j] }; } return { id, what: h.what, eye }; }); P.push(...eyesOf(eyes));
  for (const l of lines) if (l.startsWith('past:')) W.LINES[l] = W.past(l.slice(5));
  for (const l of lines) if (l.startsWith('on:')) W.LINES[l] = W.on(l.slice(3));
  for (const l of lines) if (!W.LINES[l]) throw new Error('lines are ' + Object.keys(W.LINES).join(', '));
  let kill = setTimeout(() => { log('ended by its own clock: the hub did not open in ' + OPENS / 1000 + ' s'); process.exit(3); }, OPENS), card = watchCard(), appEnd = app ? watchApp(app) : null, t00 = Date.now(); let hub = null, stopped = '';
  const watch = setInterval(() => { const o = his(); if (o.length) { stopped = o.join(' and ') + ' was opened: stopped, no figure from this run'; log(stopped); (hub ? hub.close() : Promise.resolve()).finally(() => process.exit(4)); } }, 10000);
  try {
    hub = await openHub({ root, ac, cars: 14, px: win.split('x').map(Number), scale: 1, date: clock, hold: true, still: false, inject: 'window.__T180_WORLD_TIMING__ = true;' + OPENING, flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit', '--enable-webgpu-developer-features', '--enable-precise-memory-info'], patches: PATCH });
    const pg = hub.page; for (const p of PATCH) if (!hub.applied().includes(p.id)) throw new Error('this hub has no such line: ' + p.id);
    await pg.evaluate(async (early) => { const W = window.__W, D = window.__desert; await Promise.all(early ? [W.drawnWhole] : [W.restDone, W.sharpDone, W.looksWarm, W.drawnWhole]); if (!early && D && D.areas && D.areas.settled) await D.areas.settled(); }, early); const began = openingOf(await pg.evaluate(() => window.__open)), how = await pg.evaluate(install), opened = Date.now() - t00; clearTimeout(kill); kill = setTimeout(() => { log('ended by its own clock'); process.exit(3); }, END);
    log(`  the opening: shown ${began.shown} s, every place ${began.settled} s; ${began.frames} frames, median ${began.median}, p95 ${began.p95}, longest ${began.longest}, over 25 ms ${began.over25}, over 50 ms ${began.over50}`);   // said at once: what comes after may fail
    const cdp = await hub.browser.target().createCDPSession(), page = await pg.createCDPSession(), cpu = async () => (await cdp.send('SystemInfo.getProcessInfo')).processInfo.filter((p) => p.type === 'GPU').reduce((s, p) => s + p.cpuTime * 1000, 0);
    const spells = [], mem = { open: await memory(cdp) }, what = await pg.evaluate(() => window.__tour.what()); if (slow > 1) await page.send('Emulation.setCPUThrottlingRate', { rate: slow });
    const spell = async (id, title, run, more = {}) => { const a = Date.now(), c0 = await cpu(); await pg.evaluate(() => window.__tour.begin()); await run(); const c1 = await cpu(), raw = await pg.evaluate(() => window.__tour.end()), b = Date.now();
      const f = figures(raw.rows, { card: raw.card, drawing: raw.rows.length ? (c1 - c0) / raw.rows.length : null }); spells.push({ id, what: title, ...more, ...f, draws: raw.draws, tris: raw.tris, gpu: card.of(a + 700, b), rows: raw.rows.map((r) => r.map(r2)) }); log('  ' + lineOf(spells[spells.length - 1])); return f; };
    let planted = null; for (const p of P) { const settled = await pg.evaluate((e) => window.__tour.hold(e), p.eye); await new Promise((r) => setTimeout(r, SETTLE)); await spell(p.id, p.what, () => new Promise((r) => setTimeout(r, SPELL)), { settled });
      await page.send('Profiler.enable'); await page.send('Profiler.setSamplingInterval', { interval: 500 }); await page.send('Profiler.start'); await new Promise((r) => setTimeout(r, 1500)); const { profile } = await page.send('Profiler.stop'); await page.send('Profiler.disable'); spells[spells.length - 1].top = topOf(profile);
      fs.writeFileSync(path.join(out, `${name}-${p.id}.jpg`), await pg.screenshot({ type: 'jpeg', quality: 80 }));
      if (list) { const l = spells[spells.length - 1].list = await pg.evaluate(() => window.__tour.list()); Object.entries(l.parts).sort((a, b) => b[1][0] - a[1][0]).slice(0, 40).forEach(([k, v]) => log(`    ${String(v[0]).padStart(4)} draws ${(v[1] / 1e6).toFixed(3)} M  ${k}`)); }
      // a part hidden, and the whole again after it, so every hidden spell has a whole one on either side
      for (const [i, x] of off.entries()) for (const re of [x, '']) { const n = await pg.evaluate((r) => window.__tour.off(r), re); if (re && !n) throw new Error('nothing is named like ' + re); await new Promise((r) => setTimeout(r, SETTLE)); await spell(re ? `${p.id}, without ${re}` : `${p.id}, whole ${i + 2}`, p.what, () => new Promise((r) => setTimeout(r, SPELL)), re ? { hidden: n } : {}); }
      if (plant && p === P[0]) { await pg.evaluate((e, ms) => { window.__plant = ms; return window.__tour.hold(e); }, p.eye, plant); await new Promise((r) => setTimeout(r, SETTLE)); const f = await spell(p.id + ', planted', plant + ' ms planted in script', () => new Promise((r) => setTimeout(r, SPELL))); await pg.evaluate(() => { window.__plant = 0; }); const b = spells[0]; planted = { ms: plant, frame: r2(f.median - b.median), scriptOwn: r2(f.scriptOwn - b.scriptOwn) }; planted.ok = Math.abs(planted.scriptOwn - plant) <= 0.25 * plant; } }
    for (let i = 0; i < lines.length; i++) { const id = lines[i], l = W.LINES[id], again = lines.slice(0, i).includes(id); await pg.evaluate((l) => { window.__tour.head(l); }, l); await new Promise((r) => setTimeout(r, SETTLE)); const standing = () => pg.evaluate(() => { const A = window.__desert.areas, n = (i) => (i ? Object.keys(i.areas).length : 0); return n(A.info()) + n(A.stops()); }), run = async () => { const a = early ? await standing() : 0; await pg.evaluate((l) => window.__tour.go(l, l.seconds), l); if (early) came = [a, await standing()]; }, title = id + (again ? ', again' : ''); let came = null; if (!why) { await spell(title, l.what, run); if (early) { const s = spells[spells.length - 1], ms = s.rows.map((r) => r[0]); s.late = Object.fromEntries([14, 25, 50].map((k) => [k, ms.filter((x) => x > k).length])); s.came = came; log(`    frames over 14, 25, 50 ms: ${Object.values(s.late).join(', ')}; places standing: ${came.join(' to ')}`); } continue; }
      let raw = null; await page.send('HeapProfiler.enable'); const f = await spell(title, l.what, async () => { await pg.tracing.start({ categories: ['v8', 'devtools.timeline', 'disabled-by-default-v8.gc', 'blink.user_timing'] }); await pg.evaluate(() => performance.mark('tour-from')); await page.send('HeapProfiler.startSampling', { samplingInterval: 65536, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
        await run(); const { profile } = await page.send('HeapProfiler.stopSampling'); raw = { profile, trace: JSON.parse(Buffer.from(await pg.tracing.stop()).toString('utf8')).traceEvents }; });
      const s = spells[spells.length - 1], mark = raw.trace.find((e) => e.name === 'tour-from'); s.gc = collections(raw.trace, mark ? mark.ts : 0); s.allocated = allocated(raw.profile.head);
      log(`    full collections ${JSON.stringify(s.gc.full)}; small ${JSON.stringify(s.gc.small)}; allocated ${s.allocated.MB} MB: ${s.allocated.top.slice(0, 14).map(([k, v]) => k + ' ' + v).join(' | ')}`); }
    if (P.length && lines.length) { await pg.evaluate((e) => window.__tour.hold(e), P[0].eye); await new Promise((r) => setTimeout(r, SETTLE)); await spell(P[0].id + ', at the end', P[0].what + ', after the rest', () => new Promise((r) => setTimeout(r, SPELL))); }
    mem.end = await memory(cdp); const whatEnd = await pg.evaluate(() => window.__tour.what()), beat = appEnd ? beside(appEnd(), spells.filter((s) => !/planted/.test(s.id)).flatMap((s) => s.rows.map((r) => [r[3] + what.origin, r[0]]))) : null;
    const errors = hub.errors.filter((e) => !/^warn/.test(e)).map((e) => e.replace(/[A-Z]:[\\/][^\s"')]+/gi, '<a file>').slice(0, 160));
    const r = { name, at: new Date(t00).toISOString(), window: win, clock, slow, cars: what.cars, real: !!ac, cardClock: how.clock, opened, opening: began, what, whatEnd, memory: mem, planted, app: beat, errors, spells };
    fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(r)); const said = textOf(r); fs.writeFileSync(path.join(out, name + '.txt'), said.join('\n') + '\n'); said.forEach((x) => log(x)); return r;
  } finally { clearTimeout(kill); clearInterval(watch); card.end(); if (appEnd) appEnd(); if (hub && !stopped) await hub.close(); }
}
/** where a spell's script went, by file: ms of every 100 with the file innermost */
function topOf(profile) { const by = new Map(profile.nodes.map((n) => [n.id, n.callFrame])), out = new Map(); let all = 0; profile.samples.forEach((id, i) => { const d = profile.timeDeltas[i] || 0, c = by.get(id); all += d; const k = c.url ? c.url.split('?')[0].replace(/^.*\/app\//, '') + ' ' + (c.functionName || '(no name)') : c.functionName; out.set(k, (out.get(k) || 0) + d); }); return [...out].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => [k, r2(100 * v / all)]); }
const lineOf = (s) => `${s.id}: median ${s.median} p95 ${s.p95} longest ${s.longest}; lows 1% ${s.low1} (${Math.round(1000 / s.low1)}/s) 0.1% ${s.low01} (${Math.round(1000 / s.low01)}/s); script own ${s.scriptOwn} (with waiting ${s.script}, tick ${s.tick}), card ${s.card}, browser ${s.drawing}: ${s.limit}; halves ${s.halves}; ${s.draws} draws, ${(s.tris / 1e6).toFixed(2)} M; card load ${s.gpu ? s.gpu.load + ' % at ' + s.gpu.mhz : '-'}${s.settled === false ? ' NOT SETTLED' : ''}`;
function textOf(r) { const m = (x) => `page ${x.page.privateMB} MB (its card ${x.page.cardMB}), drawing process ${x.drawing.privateMB} MB, card held by it ${x.drawing.cardMB} MB, whole card ${x.wholeCardMB} MB`;
  return [`${r.name}: ${r.window} at ${r.clock}${r.slow > 1 ? ', the page slowed ' + r.slow + ' times' : ''}, ${r.cars} ${r.real ? 'installed cars' : 'grey boxes'}, drawn at ${r.what.buffer.join('x')}; open in ${(r.opened / 1000).toFixed(1)} s`, ...(r.opening ? [`  the opening: shown ${r.opening.shown} s after the blank page, every place standing at ${r.opening.settled} s; between them ${r.opening.frames} frames, median ${r.opening.median} p95 ${r.opening.p95} longest ${r.opening.longest}, over 25 ms ${r.opening.over25}, over 50 ms ${r.opening.over50}${r.opening.fault ? ' FAULT ' + r.opening.fault : ''}`] : []), ...r.spells.map((s) => '  ' + lineOf(s)), `  memory, open: ${m(r.memory.open)}; script heap ${r.what.heapMB}, pictures ${r.what.texMB}, shapes ${r.what.geoMB}`, `  memory, end:  ${m(r.memory.end)}; script heap ${r.whatEnd.heapMB}`,
    ...(r.planted ? [`  ${r.planted.ms} ms planted in script: its own work ${r.planted.scriptOwn}, the frame ${r.planted.frame}: ${r.planted.ok ? 'held' : 'DID NOT HOLD'}`] : []), ...(r.app ? ['  the app beside it: ' + JSON.stringify(r.app)] : []), ...r.errors.slice(0, 4).map((e) => '  FAULT ' + e)]; }
module.exports = { figures, low, limitOf, beside, collections, allocated, tour, HELD, linesOf, pastOf, onOf, openingOf, eyesOf };

if (require.main === module) { const a = process.argv.slice(2), arg = (n, d = '') => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1]; }, list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
  tour({ root: path.resolve(arg('hub')), out: path.resolve(arg('out')), ac: arg('cars-from'), window: arg('window', '2560x1440'), clock: arg('clock', '2026-12-21T12:00:00'), slow: Number(arg('slow', '1')), app: arg('app'), places: list(arg('places', 'hub,gate,drive,town,circuit,needle')).filter((x) => x !== 'none'), eyes: arg('eyes'), lines: list(arg('lines', 'walk,road')).filter((x) => x !== 'none'), list: arg('list') === 'yes', off: arg('off').split(';').map((x) => x.trim()).filter(Boolean), plant: Number(arg('plant', '0')), why: arg('why', 'no') === 'yes', early: arg('early', 'no') === 'yes', roadsFrom: path.resolve(arg('roads-from', arg('hub'))), name: arg('name', 'tour') })
    .then((r) => process.exit(r.errors.length || (r.planted && !r.planted.ok) ? 1 : 0), (e) => { console.error(e); process.exit(1); }); }
