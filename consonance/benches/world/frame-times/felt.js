'use strict';
/* felt.js: the hub as a person first meets it. Opened at the screen's size, then at once, from the first second it is shown, looked round in and its cars
 * changed one after another, twice round the ring; every frame kept, and for the long ones what the page was doing and what the person was. What the hub
 * on a person's machine has and a quiet timing leaves out can be taken away one at a time:
 *   cars     the installed cars, read only (without: grey boxes, which carry no pictures)
 *   first    beginning at once (without: every place, picture and look is in before the first move)
 *   clock    the hub's clock running, so the sun's step comes every 10 s (without: held at the moment the run began, the same light)
 *   load     another hub drawing flat out in a second browser, at the lowest priority (without: alone)
 *
 *   node felt.js --hub <checkout> --cars-from <game folder> --out <folder> [--without cars,first,clock,load] [--plant 150] [--window 2560x1440]
 *
 * One run is one opening with a browser folder of its own, so its shaders are made as on a first start. Take the exclusive hold round it (heavy-run.js).
 * It ends itself. Cars are said by number; no name, path or picture of one is written down. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const PARTS = ['cars', 'first', 'clock', 'load'], HIS = ['acs.exe', 't180-track-builder.exe', 't-180 hub preview.exe'];
const LONG = 50, STOP = 100, FAIR = 60, WORST = 10;   // ms; ms, a stop anybody sees; frames a second under which a second is slow; frames kept by name
const LOOK_S = 8, STEP_S = 3, LOOK_AT_S = 1.8, ROUNDS = 2, LIMIT_S = 330;   // s: the first look round; from one change of car to the next; when in it the look begins

// ---- the arithmetic: no browser. felt.test.js holds it ----
/** which act a moment falls in. acts: [{ name, round, from }] in order */
function actAt(acts, t) { let a = null; for (const x of acts) if (x.from <= t) a = x; else break; return a; }
/** the figures of a run. frames: [{ end, ms }] in the page's ms */
function figures(frames) {
  const a = frames.map((f) => f.ms).sort((x, y) => x - y), at = (q) => (a.length ? +a[Math.min(a.length - 1, Math.floor(q * a.length))].toFixed(1) : null), over = (n) => a.filter((x) => x > n).length;
  return { frames: a.length, median: at(0.5), p95: at(0.95), longest: a.length ? +a[a.length - 1].toFixed(1) : null, over8: over(8), over50: over(LONG), stops: over(STOP), held: Math.round(frames.reduce((s, f) => s + (f.ms > LONG ? f.ms : 0), 0)), slow: slowSeconds(frames).length };
}
/** the whole seconds with fewer than FAIR frames, as seconds from the first frame's start. A long frame counts for every second it covers. The last, cut short, is left out */
function slowSeconds(frames) {
  if (!frames.length) return []; const t0 = frames[0].end - frames[0].ms, n = Math.floor((frames[frames.length - 1].end - t0) / 1000), count = Array(Math.max(0, n)).fill(0);
  for (const f of frames) { const s = Math.floor((f.end - t0) / 1000); if (s < n) count[s]++; }
  return count.flatMap((c, s) => (c < FAIR ? [s] : []));
}
/** bad is what anybody would call bad: a stop, or slow seconds */
const isBad = (f) => f.stops > 0 || f.slow > 0;
/** what the page was doing in a frame. looks: opening.js's looks at the page's thread; spans: what was in flight: { kind, from, to } */
function doing(frame, looks, spans = []) {
  const from = frame.end - frame.ms, by = new Map(), names = new Map(), add = (m, k, v) => m.set(k, (m.get(k) || 0) + v), shader = spans.filter((s) => /^pipeline/.test(s.kind) && s.from < frame.end && (s.to === null || s.to > from)); let seen = 0;
  for (const l of looks) { const ms = Math.min(frame.end, l.from + l.ms) - Math.max(from, l.from); if (!(ms > 0)) continue; seen += ms;
    const what = l.idle ? (shader.length ? 'waiting, shaders with the driver' : 'waiting for the card or the browser') : l.what; add(by, what, ms); if (l.file) { if (!names.has(what)) names.set(what, new Map()); add(names.get(what), `${l.file} ${l.fn}`.trim(), ms); } }
  const best = (m) => [...m].sort((a, b) => b[1] - a[1]);
  return { parts: Object.fromEntries(best(by).map(([k, v]) => [k, Math.round(v)])), shaders: shader.length, covered: seen >= frame.ms / 2,
    text: best(by).filter(([, v]) => v >= Math.max(3, frame.ms / 12)).map(([k, v]) => `${k} ${Math.round(v)}${names.has(k) ? ` (${best(names.get(k)).slice(0, 2).map(([n]) => n).join(', ')})` : ''}`).join(', ') || 'not seen' };
}
/** a whole run as a sheet: figures for all of it and for each kind of act, its worst frames by name, and where the time of the long ones went */
function sheetOf({ frames, acts, looks = [], spans = [] }) {
  const all = frames.filter((f) => acts.length && f.end - f.ms >= acts[0].from - 1), told = (f) => { const a = actAt(acts, f.end - f.ms / 2); return { at: +((f.end - f.ms - acts[0].from) / 1000).toFixed(1), end: f.end, ms: +f.ms.toFixed(1), act: a ? a.name : '', ...doing(f, looks, spans) }; };
  const long = all.filter((f) => f.ms > LONG).map(told), where = new Map(); for (const f of long) for (const [k, v] of Object.entries(f.parts)) where.set(k, (where.get(k) || 0) + v);
  const kinds = [...new Set(acts.map((a) => a.kind))].map((kind) => ({ kind, ...figures(all.filter((f) => { const a = actAt(acts, f.end - f.ms / 2); return a && a.kind === kind; })) }));
  for (const k of kinds) delete k.slow;   // its frames are not one stretch
  return { ...figures(all), slowAt: slowSeconds(all), bad: isBad(figures(all)), kinds, worst: [...all].sort((a, b) => b.ms - a.ms).slice(0, WORST).map(told), long, where: Object.fromEntries([...where].sort((a, b) => b[1] - a[1])) };
}
/** which functions the page was in during the frames given, by name: ms with it anywhere on the stack, and ms with it innermost. profile: the browser's; shift: to the page's clock */
function within(profile, shift, frames) {
  const by = new Map(profile.nodes.map((n) => [n.id, n])), up = new Map(), all = new Map(), self = new Map(), add = (m, k, v) => m.set(k, (m.get(k) || 0) + v); for (const n of profile.nodes) for (const c of n.children || []) up.set(c, n.id);
  const name = (n) => { const c = n.callFrame; return c.functionName ? `${c.functionName}${c.url ? ' ' + c.url.split('?')[0].split('/').pop() + ':' + (c.lineNumber + 1) : ''}` : ''; };
  let t = profile.startTime, k = 0; const S = profile.samples, dt = profile.timeDeltas, order = [...frames].sort((a, b) => a.end - b.end);
  for (let i = 0; i < S.length; i++) { t += dt[i]; const ms = (dt[i + 1] || 0) / 1000, at = t / 1000 + shift; while (k < order.length && order[k].end <= at) k++; if (k >= order.length) break; if (at < order[k].end - order[k].ms || !(ms > 0)) continue;
    const seen = new Set(); for (let id = S[i], first = true; id !== undefined; id = up.get(id)) { const w = name(by.get(id)); if (!w || w === '(root)') continue; if (first) { add(self, w, ms); first = false; } if (!seen.has(w)) { seen.add(w); add(all, w, ms); } } }
  const top = (m) => [...m].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([w, ms]) => [w, Math.round(ms)]); return { all: top(all), self: top(self) };
}
/** a stall planted in the hub's own change of car must be found: a frame that holds it, in that act, with that file's name on it. Nine tenths of it will do: a frame is
 * timed from one frame's own stamp to the next, and the stamps stand a few ms off the script's clock */
function plantIn(sheet, plant) {
  const f = sheet.long.concat(sheet.worst).find((x) => Math.min(x.end, plant.at + plant.ms) - Math.max(x.end - x.ms, plant.at) >= 0.9 * plant.ms); if (!f) return { ok: false, says: `no frame holds the ${plant.ms} ms planted` };
  const ok = f.act === plant.act && f.text.includes(plant.fn); return { ok, says: `${plant.ms} ms planted in ${plant.fn}: a frame of ${f.ms} ms in "${f.act}", ${f.text}${ok ? '' : '. NOT IN ITS PLACE'}` };
}
function linesOf(name, S) {
  const l = [`${name}: ${S.bad ? 'BAD' : 'smooth'}. median ${S.median}  p95 ${S.p95}  longest ${S.longest} ms; ${S.stops} stops over ${STOP}, ${S.over50} over ${LONG} (${(S.held / 1000).toFixed(1)} s in them), ${S.over8} over 8, of ${S.frames} frames; ${S.slow} seconds under ${FAIR} frames${S.slowAt.length ? ' (' + S.slowAt.slice(0, 30).join(', ') + ')' : ''}`];
  for (const k of S.kinds) l.push(`  ${k.kind.padEnd(22)} median ${k.median}  p95 ${k.p95}  longest ${k.longest}  over ${STOP}: ${k.stops}  over ${LONG}: ${k.over50}  over 8: ${k.over8}  (${k.frames})`);
  l.push('  the long frames were: ' + (Object.entries(S.where).map(([k, v]) => `${k} ${(v / 1000).toFixed(2)} s`).join(', ') || 'none'));
  for (const w of S.worst) l.push(`    ${w.ms.toFixed(1).padStart(7)} ms at ${w.at.toFixed(1).padStart(5)} s, ${w.act}: ${w.text}${w.shaders ? `; ${w.shaders} shaders with the driver` : ''}`);
  return l;
}
const wantOf = (words) => { const out = String(words || '').split(',').map((w) => w.trim()).filter(Boolean); for (const w of out) if (!PARTS.includes(w)) throw new Error(`without takes ${PARTS.join(', ')}, not ${w}`); return Object.fromEntries(PARTS.map((p) => [p, !out.includes(p)])); };

// ---- in the page: the person's hand. It begins when the hub is shown (W.drawnWhole, what the intro waits on), or when everything is in ----
const HAND = (o) => `(() => { const F = window.__felt = { acts: [], cars: [], done: false, stall: 0, stalled: null }, O = ${JSON.stringify(o)}, now = () => performance.now(), frame = () => new Promise((r) => requestAnimationFrame(r)), nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const act = (name, kind) => F.acts.push({ name, kind, from: now() });
  const measure = (W) => { const seen = []; W.scene.traverse((g) => { if (!g.isGroup || !('assembly' in g.userData) || !g.parent) return; let tris = 0, bytes = 0; const pics = new Set(); let widest = 0;
      for (const m of g.children) { if (m.geometry && m.geometry.index) tris += m.geometry.index.count / 3; for (const k of ['map', 'normalMap']) { const t = m.material && m.material[k]; if (!t || pics.has(t)) continue; pics.add(t); const i = t.image || {}; widest = Math.max(widest, i.width || 0);
        bytes += t.isCompressedTexture ? (t.mipmaps || []).reduce((s, x) => s + ((x.data && x.data.byteLength) || 0), 0) : (i.width || 0) * (i.height || 0) * 4 * 4 / 3; } }
      const e = g.parent.matrixWorld.elements; seen.push({ bay: Math.atan2(e[14], e[12]), draws: g.children.length, tris, pictures: pics.size, widest, mb: +(bytes / 1e6).toFixed(1) }); }); return seen.sort((a, b) => a.bay - b.bay).map(({ bay, ...c }) => c); };
  (async () => {
    while (!(window.__W && window.__home && window.__W.drawnWhole)) await nap(5);
    const W = window.__W, home = window.__home; home.selectCar = () => home.state;   // the bench's own choice of a car, made later, would be one more change
    await W.drawnWhole; F.shown = now();
    if (!O.first) { const D = window.__desert; await Promise.all([W.restDone, W.sharpDone, W.looksWarm]); if (D && D.areas && D.areas.settled) await D.areas.settled(); await nap(3000); }
    const el = document.querySelector('t180-world'), fire = (to, type, x, buttons) => to.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, button: type === 'pointermove' ? -1 : 0, buttons, clientX: x, clientY: 500 }));
    const look = async (ms, way) => { const t0 = now(); let x = 1200; fire(el, 'pointerdown', x, 1); for (;;) { await frame(); const t = now() - t0; if (t >= ms) break; x = 1200 + way * 420 * Math.sin(t / 1000 * 1.9); fire(el, 'pointermove', x, 1); } fire(el, 'pointerup', x, 0); };
    const MB = () => W.stats().texMB;
    F.go = now(); F.before = measure(W); F.mb = [MB()]; act('looking round', 'the first look round'); await look(O.look * 1000, 1);
    for (let r = 1; r <= O.rounds; r++) for (let k = 1; k <= W.n; k++) { const t0 = now(); act('change ' + k + ', round ' + r, r === 1 ? 'changing, first round' : 'changing, second round');
      if (O.plant && r === 1 && k === 3) F.stall = O.plant; home.stepCar('right'); await nap(O.at * 1000); await look(O.step * 1000 - (now() - t0), k % 2 ? 1 : -1); if (now() - t0 < O.step * 1000) await frame(); if (k === W.n) F.mb.push(MB()); }
    F.end = now(); F.after = measure(W); F.n = W.n; F.draws = W.renderer.info.render.drawCalls; F.done = true;
  })().catch((e) => { F.fault = (e && e.stack) || String(e); F.done = true; }); })();`;
const PLANT = { id: 'plant', file: '/world/world.js', from: '      theme.go(i); chosen = i; sharpen(0); sharpDue = 1;', to: '      if (window.__felt && window.__felt.stall) { const t = performance.now(), ms = window.__felt.stall; window.__felt.stall = 0; window.__felt.stalled = t; while (performance.now() - t < ms); }\n      theme.go(i); chosen = i; sharpen(0); sharpDue = 1;' };

const his = () => { const r = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error('the list of running programs could not be read'); const l = r.stdout.toLowerCase(); return HIS.filter((n) => l.includes('"' + n + '"')); };
const card = () => { const r = spawnSync('nvidia-smi', ['--query-gpu=utilization.gpu,memory.used,memory.total', '--format=csv,noheader,nounits'], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) return null; const [use, mb, of] = r.stdout.trim().split(', ').map(Number); return { use, mb, of }; };
const FLAGS = ['--disable-gpu-vsync', '--disable-frame-rate-limit'];

/** the other browser: a hub of grey boxes drawn flat out over the map, at the lowest priority, until its parent lets go */
async function load(root) {
  os.setPriority(0, os.constants.priority.PRIORITY_LOW); const { openHub } = require('../../lib/hubworld.js');
  const hub = await openHub({ root, cars: 14, px: [1600, 900], hold: true, flags: FLAGS }), end = async () => { await hub.close().catch(() => {}); process.exit(0); };
  process.stdin.on('end', end).on('error', end).resume(); setTimeout(end, LIMIT_S * 1000);
  await hub.page.evaluate(() => { const v = [0.45, -0.6, 0.66], l = Math.hypot(...v); window.__still = { pose: { pos: [-2200, 1500, -2600], dir: v.map((x) => x / l), fov: 50 }, ev: 0 }; });
  console.log('LOAD READY');
}
const startLoad = (root) => new Promise((res, rej) => { const c = spawn(process.execPath, [__filename, '--load', root], { stdio: ['pipe', 'pipe', 'inherit'], windowsHide: true }); c.stdout.on('data', (d) => { if (String(d).includes('LOAD READY')) res(c); }); c.on('exit', (n) => rej(new Error('the other browser ended before it drew: ' + n))); });

/** one run -> { sheet, cars, ... }. want: { cars, first, clock, load } */
async function felt({ root, ac, out, want, name, window: win = '2560x1440', plant = 0, log = console.log }) {
  const { openHub } = require('../../lib/hubworld.js'), { RECORDER, looksOf, shiftOf, classesOf } = require('./opening.js'), on = his(); if (on.length) throw new Error(on.join(' and ') + ' is running: not now');
  if (want.cars && !ac) throw new Error('the installed cars need --cars-from'); fs.mkdirSync(out, { recursive: true });
  const folder = path.join(out, 'browser-' + name); fs.rmSync(folder, { recursive: true, force: true }); let other = null, hub = null, cdp = null, watch = null, stopped = '';
  const kill = setTimeout(() => { log('ended by its own clock'); process.exit(3); }, LIMIT_S * 1000);
  try {
    if (want.load) { other = await startLoad(root); await new Promise((r) => setTimeout(r, 4000)); }
    const before = card(), t0 = Date.now(); watch = setInterval(() => { const o = his(); if (o.length) { stopped = o.join(' and ') + ' was opened: stopped'; log(stopped); process.exitCode = 4; const done = hub ? hub.close() : Promise.resolve(); done.finally(() => { if (other) other.stdin.end(); setTimeout(() => process.exit(4), 1500); }); } }, 15000);
    hub = await openHub({ root, ac: want.cars ? ac : '', cars: 14, px: win.split('x').map(Number), scale: 1, still: false, date: want.clock ? undefined : new Date().toISOString(), inject: RECORDER + HAND({ first: want.first, look: LOOK_S, step: STEP_S, at: LOOK_AT_S, rounds: ROUNDS, plant }), flags: [...FLAGS, '--user-data-dir=' + folder], patches: plant ? [PLANT] : [],
      before: async (page) => { cdp = await page.createCDPSession(); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start'); } });
    await hub.page.waitForFunction(() => window.__felt.done, { timeout: LIMIT_S * 1000, polling: 500 });
    // (every send of every frame is too much to hand over: added up on the page; the rest goes as one text)
    const R = JSON.parse(await hub.page.evaluate(() => { const O = window.__opening, F = window.__felt, sent = O.sends.reduce((s, x) => s + (x[0] >= F.go ? x[2] : 0), 0); return JSON.stringify({ felt: F, frames: O.frames, spans: O.spans.filter((s) => /^pipeline/.test(s.kind)).map(({ kind, from, to }) => ({ kind, from, to })), areas: O.areas, sent, beacon: O.beacon }); })), after = card(), { profile } = await cdp.send('Profiler.stop'), F = R.felt; if (F.fault) throw new Error('the hand stopped: ' + F.fault);
    const V = path.join(root, 'app/vendor/three'), classes = {}; for (const f of ['build/three.webgpu.js', 'build/three.core.js', 'build/three.tsl.js', 'addons/loaders/GLTFLoader.js']) if (fs.existsSync(path.join(V, f))) classes[path.basename(f)] = classesOf(fs.readFileSync(path.join(V, f), 'utf8'));
    const frames = R.frames.map(([end, ms]) => ({ end, ms })).filter((f) => f.end <= F.end), sheet = sheetOf({ frames, acts: F.acts, looks: looksOf(profile, shiftOf(profile, R.beacon), classes), spans: R.spans });
    const errors = hub.errors.filter((e) => !/^warn/.test(e)).map((e) => (want.cars ? e.replace(/[A-Z]:[\\/][^\s"')]+/gi, '<a file>').slice(0, 120) : e)), planted = plant ? plantIn(sheet, { ms: plant, at: F.stalled, act: 'change 3, round 1', fn: 'world.js goNow' }) : null;
    const lastArea = R.areas.length ? Math.max(...R.areas.map((a) => a[1])) : null;
    const r = { name, want, window: win, plant: planted, shown: Math.round(F.shown), began: Math.round(F.go), ended: Math.round(F.end), wall: Date.now() - t0, areasIn: lastArea && Math.round(lastArea), sentMB: Math.round(R.sent / 1e6), pictures: F.mb, card: { before, after }, n: F.n, cars: F.after, carsAtFirst: F.before, sheet, within: within(profile, shiftOf(profile, R.beacon), sheet.long), errors };
    fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ ...r, frames: frames.map((f) => [+f.end.toFixed(1), +f.ms.toFixed(1)]), acts: F.acts }));
    const lines = [...linesOf(name, sheet), `  shown after ${(F.shown / 1000).toFixed(1)} s, the hand began at ${(F.go / 1000).toFixed(1)}, the last place in at ${lastArea ? (lastArea / 1000).toFixed(1) : '-'}; ${F.n} cars; pictures ${F.mb.join(', then ')} MB; sent to the card meanwhile ${r.sentMB} MB; the card's memory ${after ? after.mb + ' of ' + after.of : '?'} MB`, ...(planted ? ['  ' + planted.says] : []), ...errors.slice(0, 4).map((e) => '  FAULT ' + e)];
    fs.writeFileSync(path.join(out, name + '.txt'), lines.join('\n') + '\n'); lines.forEach((x) => log(x)); return r;
  } finally { clearTimeout(kill); clearInterval(watch); if (hub && !stopped) await hub.close(); if (other) other.stdin.end(); await new Promise((r) => setTimeout(r, 1500)); fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); }
}
module.exports = { actAt, figures, slowSeconds, isBad, doing, sheetOf, within, plantIn, linesOf, wantOf, felt, PLANT, HAND, PARTS };

if (require.main === module) {
  const a = process.argv.slice(2), arg = (n) => { const i = a.indexOf('--' + n); return i < 0 ? '' : a[i + 1]; };
  if (a[0] === '--load') load(a[1]).catch((e) => { console.error(e); process.exit(1); });
  else (async () => { const want = wantOf(arg('without')), left = PARTS.filter((p) => want[p]), plant = Number(arg('plant') || 0); if (!arg('hub') || !arg('out') || !(plant >= 0)) throw new Error('needs --hub and --out; --plant is a number of ms');
    const r = await felt({ root: path.resolve(arg('hub')), ac: arg('cars-from'), out: path.resolve(arg('out')), want, plant, window: arg('window') || undefined, name: arg('name') || (left.length === PARTS.length ? 'with-all' : left.length ? 'only-' + left.join('-') : 'with-none') });
    process.exit(r.plant && !r.plant.ok ? 1 : 0); })().catch((e) => { console.error(e); process.exit(1); });
}
