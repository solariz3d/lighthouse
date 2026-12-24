'use strict';
/* lap.cjs: two laps on foot round the T-180 hub in a headless browser, and one table of which suspect code took how long.
 *
 *   node lap.cjs --root <checkout> --name <run> [--clocks 1|0] [--laps 2] [--rate browser|uncapped] [--time 2026-12-24T13:00:00|now]
 *   node lap.cjs --check --root <checkout>      no browser: places every clock in the files as they are on disk, checks the changed files' syntax, and
 *                                               walks the path with the checkout's own walker (seconds a lap, how near it comes to each car)
 *
 * Out: C:/consonance-scratch/o-l405-out/<run>/ table.md, lap.json, record.log, errors.log. Exit 0 done, 1 failed, 2 a clock was not placed, 3 out of time.
 * Nothing is written into the checkout: the clocks go in as its files are served (hubworld.js patches).
 *
 * THE WALK is the page's own: the world element's walk() is what the button on Drive calls (drive/layer.js); W and Shift are real key events, repeated as a held
 * key repeats (walk.js lets go of a key that never repeats after 1.5 s). The MOUSE is pointermove events made in the page, a frame at a time, heard by world.js flyLook with a
 * button down (no pointer lock needed): sent from node they would arrive at another frame each run, and the path would not be the same twice.
 * THE PATH is a circle in the loop's lane, R metres from the middle, the way the angle grows.
 * A FRAME runs from one start of the page's animation frame to the next, and holds the clocks of all that ran in that time.
 * THE PAGE'S DAY is set (--time) and runs on from there, so two runs have the same sun and the same 10 s steps; --time now leaves the PC's clock. (hubworld's `date` would stop the clock, and with it the sun's steps.) */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');
const OUT = 'C:/consonance-scratch/o-l405-out', HUBWORLD = 'C:/Consonance/lighthouse/consonance/benches/lib/hubworld.js';
const HARD_MS = 350000, BARS = [5.6, 13.9], CLOCK_BAR = 2.8, SHOWN = 0.3, TOP = 25, WALK = { R: 43, ahead: 4, near: 16 };

// ---- the clocks: where each goes. ways are tried in order; the first whose text stands in its file exactly once is taken ----
const W = '/app/home/world/world.js', D = '/app/home/world/outside/desert.js', L = '/app/home/world/outside/landdraw.js', G = '/app/home/world/hub/garden_wild.js', A = '/app/home/world/areas/index.js',
  K = '/app/home/world/kit/index.js', KS = '/app/home/world/kit/shadow.js', SU = '/app/home/world/hub/sun.js';
const PAREN = '\\((?:[^()]|\\([^()]*\\))*\\)';
const timed = (id, code) => `{ const __t = performance.now(); try { ${code} } finally { window.__clk.z(${id}, __t); } }`;
const only1 = (text, from) => text.split(from).length === 2;
const matched = (text, re) => { const all = [...text.matchAll(new RegExp(re.source, 'g'))]; return all.length === 1 && only1(text, all[0][0]) ? all[0] : null; };
// a line changed by hand
const R = (file, re, to) => ({ file, how: 'at its line', f: (text, id) => { const m = matched(text, re); return m && { from: m[0], to: to(m, id) }; } });
// a statement, timed where it is called
const S = (file, re) => ({ ...R(file, re, (m, id) => timed(id, m[0])), how: 'at its call' });
// a const arrow function, timed whole; of an async one, the part before its first await
const F = (file, name) => ({ file, how: `the whole of ${name}() (if async: up to its first await)`, f: (text, id) => { const m = matched(text, new RegExp(`(?<![\\w.$])${name} = (?:async )?(?:${PAREN}|\\w+) => `)); if (!m) return null;
  return { from: m[0], to: `${name} = (a, b, c, d) => { const __t = performance.now(); try { return __${name}(a, b, c, d); } finally { window.__clk.z(${id}, __t); } }, __${name} = ${m[0].slice(name.length + 3)}` }; } });
// an async arrow function, each stretch between its awaits
const B = (file, name) => ({ file, how: 'each stretch between its awaits', f: (text, id) => { const m = matched(text, new RegExp(`(?<![\\w.$])${name} = async ${PAREN} => \\{`)); if (!m) return null;
  const at = m.index + m[0].length; let depth = 1, end = at; for (; end < text.length && depth; end++) { if (text[end] === '{') depth++; else if (text[end] === '}') depth--; } if (depth) return null;
  const body = text.slice(at, end - 1); let n = 0; const cut = body.replace(/(?<=[;{})]\s*)await ([^;]+);/g, (_, x) => { n++; return `{ window.__clk.z(${id}, __c0); await ${x}; __c0 = performance.now(); }`; });
  const from = m[0] + body + '}'; if (n !== (body.match(/\bawait\b/g) || []).length || !only1(text, from)) return null;
  return { from, to: `${m[0]} let __c0 = performance.now(); try {${cut}} finally { window.__clk.z(${id}, __c0); } }` }; } });

const CLOCKS = [   // where: the part of the frame it runs in
  { name: 'shade.step', where: 'render', ways: [S(D, /(?<![\w.])shade\.step\([^()]*\);/), F(L, 'step')] },
  { name: 'shade.setSun', where: 'tick, in desert.setSun', ways: [S(D, /(?<![\w.])shade\.setSun\([^()]*\);/), F(L, 'setSun')] },
  { name: 'desert.setSun', where: 'tick, in sun step', ways: [F(D, 'setSun')] },
  { name: 'desert mirrors', where: 'tick, in desert.setSun', optional: true, ways: [S(D, /if \(oldShown\) mirrors\.forEach\(\(t\) => fill\(aimMirror, t\)\);/)] },
  { name: 'areas.setSun', where: 'tick, in desert.setSun', ways: [F(A, 'setSun')] },
  { name: 'kit.setSun', where: 'tick, in desert.setSun', ways: [F(K, 'setSun')] },
  { name: 'garden.gather', where: 'render', ways: [F(G, 'gather'), F(G, 'seen')] },
  { name: 'land.look', where: 'render', ways: [S(D, new RegExp(`(?<![\\w.])drawn\\.look${PAREN};`)), F(L, 'look')] },
  { name: 'areas.tick', where: 'render', ways: [S(D, /if \(loader\) loader\.tick\([^()]*\);/), F(A, 'tick')] },
  { name: 'place: add', where: 'between', ways: [R(A, /(?<![\w.])parent\.add\(g\);/, (m, id) => `${timed(id, m[0])} window.__clk.mark(name);`)] },
  { name: 'place: settle', where: 'between', ways: [F(A, 'settle')] },
  { name: 'place: setSun', where: 'between', ways: [S(A, /if \(r\.setSun\) r\.setSun\(ctx\.sun\(\)\);/), R(A, /(if \(r\.setSun\) \{ )(r\.setSun\(ctx\.sun\(\)\);)( await ctx\.breathe\(\);)/, (m, id) => m[1] + timed(id, m[2]) + m[3])] },
  { name: 'place: clearUnder', where: 'between', ways: [B(D, 'clearUnder'), F(D, 'clearUnder')] },
  { name: 'kit shadow: new slice', where: 'between; rehearsed and drawn', ways: [F(KS, 'only'), F(KS, 'take')] },
  { name: 'kit shadow: slice made ready', where: 'between; holds the rehearsal', ways: [F(KS, 'drawNew')] },
  { name: 'kit shadow: taken whole', where: 'kit.setSun or between', ways: [F(KS, 'draw')] },
  { name: 'walkCars', where: 'tick', ways: [F(W, 'walkCars')] },
  { name: 'putOn', where: 'tick, in walkCars', ways: [F(W, 'putOn')] },
  { name: 'holdCar', where: 'tick, in walkCars', ways: [F(W, 'holdCar')] },
  { name: 'car set freed', where: 'between', optional: true, ways: [F(W, 'freeExtra')] },
  { name: 'car picture piece sent', where: 'between', optional: true, ways: [R(W, /(requestAnimationFrame\(\(\) => \{ const t = performance\.now\(\); )(f\(\);)/, (m, id) => m[1] + timed(id, m[2]))] },
  { name: 'sun step (10 s)', where: 'tick', ways: [R(SU, /(if \(clockOver \|\| sunOver\) return; )(sky = lightNow\(\); key = keyAt\(sky\); applySky\(\);)/, (m, id) => m[1] + timed(id, m[2])), F(SU, 'applySky'), F(SU, 'keep')] },
  { name: 'hub shadow retake', where: 'tick', ways: [S(SU, /(?<![\w.])take\(d\);/), F(SU, 'redraw')] },
];
// not clocks, but needed (or not) in the same way
const TELLS = [
  { name: 'tell: tick and render', always: true, ways: [R(W, /(?<![\w.])tellFrame\(\);/, (m) => `window.__clk.fr(fr.tick, fr.render); ${m[0]}`)] },
  { name: 'tell: the hub\'s own record', always: true, ways: [R(W, /write: \(text\) => this\.invoke\('append_input_log', \{ text \}\)/, () => 'write: (window.__recBorn = performance.now(), (text) => { (window.__lines = window.__lines || []).push(text); return Promise.resolve(); })')] },
  { name: 'tell: a place begun', optional: true, ways: [R(A, /const r = await mod\.build\(ctx, place, kit\);/, (m) => `window.__clk.begin(name); ${m[0]}`)] },
  { name: 'tell: a near version in', optional: true, ways: [R(A, /rec\.r\.group\.add\(n\);/, (m) => `${m[0]} window.__clk.mark(rec.name + ' (near)');`)] },
];
function placeClocks(root, withClocks) {
  const texts = new Map(), patches = [], placed = [], missing = [], left = [];
  const read = (f) => { if (!texts.has(f)) { const p = path.join(root, f); texts.set(f, fs.existsSync(p) ? fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n') : ''); } return texts.get(f); };
  const lineOf = (t, from) => t.slice(0, t.indexOf(from)).split('\n').length;
  [...CLOCKS, ...TELLS].forEach((c, k) => { if (!withClocks && !c.always) return;
    for (let w = 0; w < c.ways.length; w++) { const way = c.ways[w], text = read(way.file), hit = way.f(text, k); if (!hit) continue;
      patches.push({ id: c.name, file: way.file, from: hit.from, to: hit.to }); placed.push({ name: c.name, file: way.file, line: lineOf(text, hit.from), how: way.how, way: w }); texts.set(way.file, text.replace(hit.from, () => hit.to)); return; }
    (c.optional ? left : missing).push(c.name); });
  return { patches, placed, missing, left, texts };
}

// ---- the steering, the same in the page and in --check. How far the mouse goes this frame, px ----
function steer(x, z, fx, fz, dt, R0, ahead) {
  const a = Math.atan2(z, x) + ahead / R0, want = Math.atan2(R0 * Math.sin(a) - z, R0 * Math.cos(a) - x); let e = want - Math.atan2(fz, fx); e -= 2 * Math.PI * Math.round(e / (2 * Math.PI));
  const most = 5 * dt; return Math.round(Math.max(-most, Math.min(most, e * 0.5)) / 0.002);   // walk.js LOOK_RAD_PER_PX; at most 5 rad/s
}

// ---- in the page, before its own scripts ----
function pageSide(cfg, steerFn) {
  if (cfg.day !== null) { const Real = Date, from = new Real(cfg.day).getTime(), t0 = Real.now(), now = () => from + Real.now() - t0;
    window.Date = class Date extends Real { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } }; }
  const NC = cfg.clocks, NL = cfg.laps + 1, MAX = 150000, Z = NC * NL;   // lap 0: whatever is not on the laps
  const calls = new Uint32Array(Z), total = new Float64Array(Z), longest = new Float64Array(Z), over = new Uint32Array(Z);
  const at = new Float64Array(MAX), gap = new Float64Array(MAX), tick = new Float32Array(MAX), render = new Float32Array(MAX), lapOf = new Uint8Array(MAX), drawn = new Uint8Array(MAX), px = new Float32Array(MAX), pz = new Float32Array(MAX), sums = new Float32Array(MAX * NC);
  for (const q of [at, gap, tick, render, px, pz, sums]) q.fill(0);   // touched now, so no page of memory is first asked for on a lap
  const marks = [], begun = [], C = window.__lap = { over: false, fail: null, doneAt: null, startAt: 0, near: null };
  let on = false, lap = 0, cur = -1, wait = 0, was = 0, went = 0, turned = null, world = null, bx = null, bz = null, last = 0;
  window.__clk = {
    z(i, t0) { const d = performance.now() - t0, k = lap * NC + i; calls[k]++; total[k] += d; if (d > longest[k]) longest[k] = d; if (d > cfg.bar) over[k]++; if (on) sums[cur * NC + i] += d; },
    fr(t, r) { if (on) { tick[cur] = t; render[cur] = r; drawn[cur] = 1; } },
    mark(name) { marks.push({ name, at: performance.now(), frame: on ? cur : -1 }); }, begin(name) { begun.push({ name, at: performance.now() }); },
  };
  const stop = (why) => { on = false; lap = 0; C.fail = why; C.over = true; if (turned) { turned(); turned = null; } };
  // asked for again before anything else is done, so it is always the first thing a frame runs
  const beat = () => { requestAnimationFrame(beat); const t = performance.now(), dt = Math.min(0.1, (t - last) / 1000); last = t; if (!on) return;
    gap[cur] = t - at[cur];
    if (!world.flying()) return stop(`the walk ended by itself ${((t - C.startAt) / 1000).toFixed(1)} s after it began`);
    if (cur + 1 >= MAX) return stop(`more than ${MAX} frames`);
    const e = world.camera.matrixWorld.elements, x = e[12], z = e[14];
    if (wait > 0) { wait--; was = Math.atan2(z, x); }   // the camera is his from the frame after walk()
    else {
      let d = Math.atan2(z, x) - was; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); was += d; went += d;
      if (went >= 2 * Math.PI * lap) { if (lap === cfg.laps) return stop(null); lap++; }
      const m = steerFn(x, z, -e[8], -e[10], dt, cfg.R, cfg.ahead);
      if (m) window.dispatchEvent(new PointerEvent('pointermove', { movementX: m, movementY: 0, buttons: 1 }));
      if (turned && Math.abs(m) * 0.002 < 0.05) { turned(); turned = null; }
      for (let i = 0; i < bx.length; i++) { const q = Math.hypot(x - bx[i], z - bz[i]); if (q < C.near[i]) C.near[i] = q; }
    }
    cur++; at[cur] = t; lapOf[cur] = lap; px[cur] = x; pz[cur] = z; };
  requestAnimationFrame(beat);
  // on his feet; resolves when he looks along the lane, and W may be held
  C.go = () => new Promise((r, no) => { world = window.__W; const el = document.querySelector('t180-world'); el.walk(); if (!world.flying()) return no(new Error('the page did not let him walk: world.walk() did nothing'));
    bx = Float64Array.from(world.bays, (a) => world.ringR * Math.cos(a)); bz = Float64Array.from(world.bays, (a) => world.ringR * Math.sin(a)); C.near = new Float64Array(bx.length).fill(1e9);
    const areas = window.__desert && window.__desert.areas; if (areas) (async () => { while (!areas.done) await new Promise((q) => requestAnimationFrame(q)); await areas.done; C.doneAt = performance.now(); })();
    turned = r; wait = 3; went = 0; lap = 1; cur = 0; C.startAt = at[0] = performance.now(); lapOf[0] = 1; on = true; });
  C.beat = (ms) => new Promise((r) => { const l = []; let p = 0; const t0 = performance.now(), f = () => { const t = performance.now(); if (p) l.push(t - p); p = t; if (t - t0 < ms) requestAnimationFrame(f); else r(l); }; requestAnimationFrame(f); });
  C.read = () => { const frames = [], n = Math.max(0, cur + 1); for (let i = 0; i < n; i++) { const c = {}; for (let k = 0; k < NC; k++) { const v = sums[i * NC + k]; if (v >= 0.05) c[k] = +v.toFixed(2); }
      frames.push([+at[i].toFixed(2), +gap[i].toFixed(2), +tick[i].toFixed(2), +render[i].toFixed(2), lapOf[i], drawn[i], +px[i].toFixed(2), +pz[i].toFixed(2), c]); }
    return { frames, calls: [...calls], total: [...total], longest: [...longest], over: [...over], marks, begun, doneAt: C.doneAt, startAt: C.startAt, fail: C.fail, near: C.near ? [...C.near] : [], openMs: window.__openMs, recBorn: window.__recBorn, lines: window.__lines || [], refused: window.__refused || [], went }; };
}

// ---- the table ----
const f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-'), f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '-');
const median = (l) => { const a = [...l].sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : NaN; };
const row = (...c) => `| ${c.join(' | ')} |`, head = (...c) => [row(...c), row(...c.map(() => '---'))];
function table(d) {
  const { raw, laps, placed, left, beats, notes } = d, NC = CLOCKS.length, sec = (t) => (t - raw.openMs) / 1000, out = [], say = (...l) => out.push(...l);
  const frames = raw.frames.map(([at, gap, tick, render, lap, drawn, x, z, c], i) => ({ i, at, gap, tick, render, lap, drawn, x, z, c })), lapsN = Array.from({ length: laps }, (_, k) => k + 1);
  say(`# Two laps round the hub: ${d.name}`, '', `Checkout ${d.root}. ${d.at}. Window 2560x1440, 14 grey cars of 30 draws. Page's day: ${d.day === null ? 'the PC clock' : 'set to ' + d.day + ' at the opening, running'}. Backend ${d.world.backend}.`, '');
  if (notes.length) say(...notes.map((n) => `**${n}**`), '');
  say(`Beat of the page's frames: median ${f2(beats.bare)} ms (${f1(1000 / beats.bare)} Hz) with the hub drawing nothing, ${f2(beats.idle)} ms with the hub drawing and nobody walking (each over a second, after the laps). Rate asked for: ${d.rate}.`, '');
  if (beats.bare > BARS[0]) say(`**The beat itself is longer than ${BARS[0]} ms${beats.bare > BARS[1] ? ` and than ${BARS[1]} ms, so nearly every gap is over both bars whatever the code does` : ', so nearly every gap is over that bar whatever the code does'}. Read the "work" columns (tick + render, the page's own script) or run with --rate uncapped.**`, '');
  say('## The laps', '', ...head('lap', 's', 'frames', 'median gap', `gaps over ${BARS[0]}`, `gaps over ${BARS[1]}`, 'longest gap', 'gaps over 1.5 beats', 'median work', `work over ${BARS[0]}`, `work over ${BARS[1]}`, 'longest work', 'drawn'));
  for (const l of lapsN) { const q = frames.filter((x) => x.lap === l), g = q.map((x) => x.gap), w = q.map((x) => x.tick + x.render), n = (a, b) => a.filter((x) => x > b).length;
    say(row(l, f1(g.reduce((a, b) => a + b, 0) / 1000), q.length, f2(median(g)), n(g, BARS[0]), n(g, BARS[1]), f1(Math.max(...g, 0)), n(g, 1.5 * beats.bare), f2(median(w)), n(w, BARS[0]), n(w, BARS[1]), f1(Math.max(...w, 0)), q.filter((x) => x.drawn).length)); }
  say('', 'Milliseconds. Work is tick + render of the frame, as the hub itself measures them; it leaves out what ran between frames.', '');
  say('## The clocks', '');
  if (d.clocks) { const cells = (k, l) => { const i = l * NC + k; return raw.calls[i] ? [raw.calls[i], f1(raw.total[i]), f2(raw.longest[i]), raw.over[i]] : [0, '-', '-', '-']; }, by = new Map(placed.map((p) => [p.name, p]));
    say(...head('clock', 'runs in', ...lapsN.flatMap((l) => [`lap ${l} calls`, `total ms`, `longest ms`, `over ${CLOCK_BAR} ms`])));
    CLOCKS.forEach((c, k) => { if (by.has(c.name)) say(row(c.name, c.where, ...lapsN.flatMap((l) => cells(k, l)))); });
    say('', 'A clock named "in" another is counted in that one too: do not add them up.', '', 'Where they were put:', '', ...placed.map((p) => `- ${p.name}: ${p.file.slice(1)}:${p.line}, ${p.how}${p.way ? ` (its place number ${p.way + 1}: the first was not found)` : ''}`));
    if (left.length) say('', `Not in this checkout, allowed to be gone: ${left.join(', ')}.`); } else say('Left out (--clocks 0).');
  say('', '## The places', '', ...head('place', 'begun, s', 'came in, s', 'on lap'));
  for (const m of raw.marks) { const b = raw.begun.find((x) => x.name === m.name); say(row(m.name, b ? f1(sec(b.at)) : '-', f1(sec(m.at)), m.frame >= 0 ? frames[m.frame].lap : 'no lap')); }
  say('', `Seconds since the hub opened (its first whole frames). The walk began at ${f1(sec(raw.startAt))} s; the last place was done ${raw.doneAt ? `at ${f1(sec(raw.doneAt))} s` : 'after the laps, or never'}. The hub's own lines (record.log) count from ${f1((raw.openMs - raw.recBorn) / 1000)} s earlier.`, '');
  const came = new Map(); for (const m of raw.marks) if (m.frame >= 0) came.set(m.frame, [...(came.get(m.frame) || []), m.name]);
  const making = (t) => { const b = raw.begun.filter((x) => x.at <= t).at(-1); return b && !raw.marks.some((m) => m.name === b.name && m.at <= t) ? b.name : ''; };
  for (const l of lapsN) { say(`## Lap ${l}: the ${TOP} longest frames`, '', ...head('s', 'gap', 'tick', 'render', 'rest', `clocks over ${SHOWN} ms`, 'places loading', 'came in'));
    for (const x of frames.filter((q) => q.lap === l).sort((a, b) => b.gap - a.gap).slice(0, TOP)) { const named = Object.entries(x.c).filter(([, v]) => v > SHOWN).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${CLOCKS[k].name} ${f1(v)}`).join(', '), loading = !raw.doneAt || x.at < raw.doneAt, now = making(x.at);
      say(row(f2(sec(x.at)), f1(x.gap), f1(x.tick), f1(x.render), f1(x.gap - x.tick - x.render), named || '-', loading ? `yes${now ? `, making ${now}` : ''}` : 'no', (came.get(x.i) || []).join(', ') || '-')); }
    say(''); }
  say('Rest: the gap less tick and render: what ran between frames, and the wait for the beat. "Making": the place whose build began last and is not in yet.', '');
  say('## The path', '', `A circle of ${WALK.R} m. ${raw.near.filter((x) => x < WALK.near).length} of ${raw.near.length} cars came within ${WALK.near} m (nearest ${f1(Math.min(...raw.near))}, the furthest of them ${f1(Math.max(...raw.near))}).`, '');
  return out.join('\n');
}

// ---- without a browser ----
async function check(root) {
  const p = placeClocks(root, true); let bad = p.missing.length;
  for (const q of p.placed) console.log(`placed   ${q.name}: ${q.file.slice(1)}:${q.line}, ${q.how}${q.way ? ` (place ${q.way + 1})` : ''}`);
  for (const n of p.left) console.log(`gone, allowed   ${n}`); for (const n of p.missing) console.log(`NOT PLACED   ${n}`);
  const dir = path.join(OUT, 'check-files'); fs.mkdirSync(dir, { recursive: true });
  for (const [f, t] of p.texts) { const to = path.join(dir, f.slice(1).replace(/[\\/]/g, '_').replace(/\.js$/, '.mjs')); fs.writeFileSync(to, t); const r = spawnSync(process.execPath, ['--check', to], { encoding: 'utf8', windowsHide: true }); console.log(`${r.status === 0 ? 'syntax ok' : 'SYNTAX'}   ${f}`); if (r.status !== 0) { bad++; console.log(r.stderr.slice(0, 600)); } }
  const at = (f) => import(pathToFileURL(path.join(root, 'app/home/world', f)).href), [{ hubSizes }, feet, { createWalk }] = await Promise.all([at('hub/sizes.js'), at('walk/feet.js'), at('walk/walk.js')]);
  const H = hubSizes(14), cars = H.bays.map((a) => [H.rr * Math.cos(a), H.rr * Math.sin(a)]);
  console.log(`cars on ${H.rr.toFixed(1)} m; the lane from ${H.loop.r0.toFixed(1)} to ${H.loop.r1.toFixed(1)} m`);
  for (const hz of [60, 240]) { const w = createWalk(), at0 = feet.standAt(H, 0), dt = 1 / hz; w.enter({ solids: [...feet.hubSolids(H), ...cars.map(([x, z], i) => feet.carSolid(x, z, -H.bays[i], 5.6, 2.36))], at: at0, bound: feet.BOUND });
    let was = Math.atan2(at0.z, at0.x), went = 0, lap = 1, t = 0, begun = 0, keys = false, r0 = 1e9, r1 = 0, slow = 0; const near = cars.map(() => 1e9), times = [];
    while (lap <= 2 && t < 200) { if (keys && Math.round(t * hz) % Math.round(hz / 4) === 0) for (const k of ['ShiftLeft', 'KeyW']) w.down(k, { repeat: t > 1 });
      const p = w.frame(dt), [x, , z] = p.eye; t += dt; let d = Math.atan2(z, x) - was; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); was += d; went += d;
      const m = steer(x, z, p.target[0] - x, p.target[2] - z, dt, WALK.R, WALK.ahead); w.look(m, 0); if (Math.abs(m) * 0.002 < 0.05) keys = true;
      cars.forEach(([a, b], i) => { near[i] = Math.min(near[i], Math.hypot(x - a, z - b)); }); if (t > 5) { const r = Math.hypot(x, z), s = w.state(); r0 = Math.min(r0, r); r1 = Math.max(r1, r); if (Math.hypot(s.vx, s.vz) < 6.5) slow++; }
      if (went >= 2 * Math.PI * lap) { times.push(t - begun); begun = t; lap++; } }
    if (times.length < 2) bad++;
    console.log(`path at ${hz} Hz: laps ${times.map((x) => x.toFixed(2)).join(', ')} s; ${near.filter((x) => x < WALK.near).length} of 14 cars within ${WALK.near} m, nearest ${Math.min(...near).toFixed(1)}, furthest ${Math.max(...near).toFixed(1)}; after 5 s between ${r0.toFixed(2)} and ${r1.toFixed(2)} m from the middle, ${slow} frames under 6.5 m/s`); }
  return bad ? 2 : 0;
}

// ---- the run ----
async function run(o) {
  const dir = path.join(OUT, o.name), log = (s) => console.log(s), put = (f, s) => fs.writeFileSync(path.join(dir, f), s); fs.mkdirSync(dir, { recursive: true });
  for (const f of ['table.md', 'lap.json', 'record.log', 'errors.log']) fs.rmSync(path.join(dir, f), { force: true });   // an earlier run's never passes for this one's
  const p = placeClocks(o.root, o.clocks); if (p.missing.length) { const s = `NOT PLACED: ${p.missing.join('; ')}. The line each looks for is not in ${o.root} exactly once: give it another way in CLOCKS.`; put('errors.log', s + '\n'); console.error(s); return 2; }
  let browser = null, hub = null, ending = false;
  const shut = async () => { const kill = () => { try { const c = browser && browser.process(); if (c && c.exitCode === null) c.kill('SIGKILL'); } catch (e) { console.error(`the browser was not ended: ${e.message}`); } };
    await Promise.race([(hub ? hub.close() : browser ? browser.close() : Promise.resolve()).catch((e) => console.error(`closing: ${e.message}`)), new Promise((r) => setTimeout(r, 5000))]); kill(); };
  const timer = setTimeout(async () => { ending = true; const s = `OUT OF TIME: not done in ${HARD_MS / 1000} s${hub ? '' : ', the hub had not opened'}`; console.error(s); fs.appendFileSync(path.join(dir, 'errors.log'), s + '\n' + (hub ? hub.errors.join('\n') + '\n' : '')); await shut(); process.exit(3); }, HARD_MS);
  try {
    const { openHub } = require(HUBWORLD);
    hub = await openHub({ root: o.root, cars: 14, carDraws: 30, px: [2560, 1440], scale: 1, still: false, patches: p.patches, log, flags: o.rate === 'uncapped' ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : [],
      inject: `(${pageSide})(${JSON.stringify({ clocks: CLOCKS.length, laps: o.laps, bar: CLOCK_BAR, day: o.day, R: WALK.R, ahead: WALK.ahead })}, ${steer});`, before: async (page) => { browser = page.browser(); } });
    const { page } = hub, kb = page.keyboard, sleep = (ms) => new Promise((r) => setTimeout(r, ms)); log('the hub is open; he sets off');
    await page.evaluate(() => window.__lap.go());
    const end = Date.now() + o.laps * 70000; let slow = false;
    for (;;) { await kb.down('ShiftLeft'); await kb.down('KeyW'); if (await page.evaluate(() => window.__lap.over)) break; if (Date.now() > end) { slow = true; break; } await sleep(300); }
    await kb.up('KeyW'); await kb.up('ShiftLeft'); await kb.press('Escape'); await sleep(1200);   // off his feet: the hub's own record ends its line at the next frame
    const idle = median(await page.evaluate(() => window.__lap.beat(1000))), bare = median(await page.evaluate(async () => { window.__hand = true; const l = await window.__lap.beat(1000); window.__hand = false; return l; }));
    const origin = await page.evaluate(() => performance.timeOrigin);   // a frame's `at` plus this is its time by the wall clock, ms
    const raw = await page.evaluate(() => window.__lap.read()), went = new Set(hub.applied()), not = p.patches.map((q) => q.id).filter((id) => !went.has(id)), notes = [];
    if (slow) notes.push(`FAILED: the laps were not done in ${o.laps * 70} s (${(raw.went / 2 / Math.PI).toFixed(2)} of ${o.laps}).`); if (raw.fail) notes.push(`FAILED: ${raw.fail}.`);
    if (not.length) notes.push(`FAILED: never put in, the file was not served or had changed: ${not.join('; ')}.`);
    if (!raw.marks.some((m) => m.frame >= 0) && o.clocks) notes.push('No place came in while he walked: lap 1 did not meet the loading.');
    if (!raw.frames.some((f) => f[5])) notes.push('FAILED: no frame of the laps was drawn.');
    const d = { name: o.name, root: o.root, at: new Date().toISOString(), day: o.day, rate: o.rate, laps: o.laps, clocks: o.clocks, world: hub.world, beats: { bare, idle }, origin, notes, placed: p.placed, left: p.left, raw };
    put('lap.json', JSON.stringify({ ...d, clockNames: CLOCKS.map((c) => c.name), frameFields: ['at', 'gap', 'tick', 'render', 'lap', 'drawn', 'x', 'z', 'clocks by number'] }));
    put('record.log', raw.lines.join('')); put('errors.log', [...hub.errors, ...hub.missing.map((m) => 'not there: ' + m), ...raw.refused.map((m) => 'refused: ' + m)].join('\n') + '\n');
    const said = table(d); put('table.md', said); log(`beat ${bare.toFixed(2)} ms (${(1000 / bare).toFixed(0)} Hz)`); log(said.split('\n## The places')[0]); log(`written: ${dir}`);
    return not.length ? 2 : notes.some((n) => n.startsWith('FAILED')) ? 1 : 0;
  } catch (e) { if (ending) return 3; const s = (e && e.stack) || String(e); console.error(s); fs.appendFileSync(path.join(dir, 'errors.log'), s + '\n' + (hub ? hub.errors.join('\n') + '\n' : '')); return 1; } finally { if (!ending) { clearTimeout(timer); await shut(); } else await new Promise(() => {}); }   // (out of time: the timer ends it)
}

function args(argv) {
  const o = { root: 'C:/consonance-scratch/o-l405-hitches', name: '', clocks: '1', laps: '2', rate: 'browser', time: '2026-12-24T13:00:00', check: false };
  for (let i = 0; i < argv.length; i++) { const k = argv[i].replace(/^--/, ''); if (k === 'check') { o.check = true; continue; } if (!(k in o) || !argv[i].startsWith('--') || argv[i + 1] === undefined) throw new Error(`not understood: ${argv[i]}`); o[k] = argv[++i]; }
  o.root = path.resolve(o.root); o.laps = Number(o.laps); if (!Number.isInteger(o.laps) || o.laps < 1 || o.laps > 3) throw new Error('--laps is 1 to 3');
  if (!['0', '1'].includes(o.clocks)) throw new Error('--clocks is 1 or 0'); o.clocks = o.clocks === '1'; if (!['browser', 'uncapped'].includes(o.rate)) throw new Error('--rate is browser or uncapped');
  o.day = o.time === 'now' ? null : o.time; if (o.day !== null && !Number.isFinite(new Date(o.day).getTime())) throw new Error('--time is a date, or now');
  if (!o.check && !/^[\w][\w.-]*$/.test(o.name)) throw new Error('--name is needed: letters, digits, - and _'); if (!fs.existsSync(path.join(o.root, W))) throw new Error(`${o.root} is not a T-180 checkout`);
  return o;
}
module.exports = { placeClocks, steer, table, pageSide, CLOCKS };
if (require.main === module) (async () => { const o = args(process.argv.slice(2)); return o.check ? check(o.root) : run(o); })().then((c) => process.exit(c), (e) => { console.error((e && e.stack) || e); process.exit(1); });
