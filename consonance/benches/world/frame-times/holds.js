'use strict';
/* With holds yes: what an open hub holds as it is met, by the second, and what of it is whose; and how even its first minute is, in the steps of a screen.
 * Three openings, nothing listening in but a clock: in an empty browser folder; again in the same one, left alone long enough for the idle cameras to bring their
 * places in; and with grey boxes in place of the cars, so the difference is the cars. From outside, every few seconds, each process's private memory and its memory on
 * the card (the system's own counters, by process number: the drawing process is asked of the browser and never guessed by name; where it runs inside the browser's own, the two are one sum). When the time of an opening is
 * over, and not before, the page's scene is gone through once and each shape and picture is put down to a car, to a place's far or near version, or to the hub.
 *   whoseOf(rows)  sums of the scene's things by owner; firstOf(frames, ...)  the steps. Both without a browser; holds.test.js holds them.
 * LEFT OUT of the scene's count: targets, uniform buffers, shaders, and what script holds beside shapes (copies in workers, the store of cars): the processes' own sum has them.
 * memory yes (memory.js) names those by the file that made them, in an opening of its own, for its ledger slows the page. */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { BEATS, MARK, storeOf, UNCAPPED } = require('./trace.js');
const GB = 2 ** 30, MB = 2 ** 20, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), g2 = (x) => (x / GB).toFixed(2), m0 = (x) => (x / MB).toFixed(0);
const CAR = { id: 'a car says it is one', file: '/world/world.js', from: 'scene.add(sg); sg.updateMatrixWorld(true);', to: "scene.add(sg); sg.name = 'zz-car-' + i; sg.updateMatrixWorld(true);" };

// ---- without a browser ----
/** rows: [{ kind, bytes, kept, owners: [..] }], each thing once -> [{ who, shapes, pictures, kept, n }], biggest first. A thing with several owners goes to 'shared by cars', 'shared by places' or 'shared' */
function whoseOf(rows) {
  const by = new Map(), one = (o) => { if (o.length === 1) return o[0]; if (o.every((x) => /^car /.test(x))) return 'shared by cars'; if (!o.every((x) => /^place /.test(x))) return 'shared'; const names = new Set(o.map((x) => x.split(',')[0])); return names.size === 1 ? [...names][0] + ', far and near' : 'shared by places'; };
  for (const r of rows) { const who = one([...new Set(r.owners)]), x = by.get(who) || { who, shapes: 0, pictures: 0, kept: 0, n: 0 }; x[r.kind] += r.bytes; x.kept += r.kept; x.n++; by.set(who, x); }
  return [...by.values()].sort((a, b) => b.shapes + b.pictures - a.shapes - a.pictures);
}
/** the first `seconds` after the hub is shown: frames [[t, ms]]; step: the screen's own, ms -> { frames, kept, share (of the time spent in kept steps), median, p95, over, longest: [[ms, at]] } */
function firstOf(frames, { shown, seconds, step = 2.77 }) {
  const F = frames.filter(([t, d]) => t - d >= shown && t <= shown + seconds * 1000), d = F.map((f) => f[1]).sort((a, b) => a - b), all = d.reduce((s, x) => s + x, 0), kept = d.filter((x) => x <= step + 0.05); if (!d.length) return null;
  const over = (n) => d.filter((x) => x > n).length;
  return { frames: d.length, kept: kept.length, share: kept.reduce((s, x) => s + x, 0) / all, median: d[d.length >> 1], p95: d[Math.floor(d.length * 0.95)], over: { two: over(2 * step + 0.05), 16: over(16), 25: over(25), 50: over(50) }, longest: [...F].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([t, x]) => [x, (t - x - shown) / 1000]) };
}
/** the scripts the browser names in the frame that ended at t (ms) after d */
const ranIn = (long, t, d) => long.filter(([a, n]) => a < t && a + n > t - d).map((x) => x[2]).filter(Boolean).join(' | ');

// ---- in the page ----
const LONG = `(() => { const L = window.__long = []; try { new PerformanceObserver((l) => { for (const x of l.getEntries()) L.push([x.startTime, x.duration, x.scripts.map((s) => (s.sourceURL || '').split('?')[0].split('/').slice(-2).join('/') + '@' + s.sourceCharPosition + ' ' + (s.sourceFunctionName || s.invoker || '').slice(0, 60) + ' ' + Math.round(s.duration)).join('; '), x.renderStart ? Math.round(x.startTime + x.duration - x.renderStart) : 0]); }).observe({ type: 'long-animation-frame', buffered: true }); } catch (e) { window.__long = null; }
  window.__making = []; let was = ''; setInterval(() => { const W = window.__W, m = (W && W.making) || '', s = W && W.idle && W.idle.state && W.idle.state(), n = m + '|' + (s && s.state === 'run' ? s.name : ''); if (n !== was) { was = n; window.__making.push([performance.now(), n]); } }, 50);
  // the cars' reflections in their turntables: [ms, the chosen car, per car the pieces that stand and those neither they nor the car's light copy is in the mirror for], each time it changes
  window.__mirror = []; let seen = ''; setInterval(() => { const W = window.__W, S = W && W.scene; if (!S || !W.mirror) return; const cars = []; for (const g of S.children) { const c = /^zz-car-(\\d+)/.exec(g.name || ''); if (!c) continue; let all = 0, out = 0, copy = false; g.traverse((o) => { if (!o.isMesh) return; if (o.name === 'car-far') copy = copy || (o.visible && o.layers.isEnabled(9)); else if (o.userData.parts) { all++; if (!o.layers.isEnabled(9)) out++; } }); cars[+c[1]] = [all, copy ? 0 : out]; }
    const n = JSON.stringify([window.__chosen === undefined ? -1 : window.__chosen, cars]); if (n !== seen) { seen = n; window.__mirror.push([performance.now(), ...JSON.parse(n)]); } }, 50); })();`;
/** in the page, once, after the frames: every shape and picture in the scene, each with all who wear it */
function tally() {
  const W = window.__W, D = window.__desert, scene = W.scene, seen = new Map(), A = (D && D.areas && D.areas.areas) || {}, side = new Map(), group = new Map();
  for (const n in A) { const r = A[n]; group.set(r.r.group, n); if (r.r.far) side.set(r.r.far, 'far'); if (r.near) side.set(r.near, 'near'); }
  const put = (k, kind, bytes, kept, who) => { let x = seen.get(k); if (!x) seen.set(k, x = { kind, bytes, kept, owners: new Set() }); x.owners.add(who); };
  const BLOCK = { 33776: 8, 33777: 8, 36283: 8, 36284: 8 }, CH = { 1028: 1, 1029: 1, 1030: 2, 1031: 2, 1026: 1, 1027: 1 }, SZ = { 1015: 4, 1016: 2, 1012: 2, 1014: 4, 1013: 4 }, unknown = new Set();
  const picture = (t) => { const i = t.image || (t.source && t.source.data) || {}, one = Array.isArray(i) ? i[0] || {} : i, w = one.width || i.width || 0, h = one.height || i.height || 0, deep = i.depth || (Array.isArray(i) ? i.length : 1), mips = t.mipmaps && t.mipmaps.length ? t.mipmaps : null; let b = 0, kept = 0, x = w, y = h;
    for (let k = 0, n = mips ? mips.length : t.generateMipmaps ? Math.floor(Math.log2(Math.max(w, h, 1))) + 1 : 1; k < n; k++) { b += t.isCompressedTexture ? Math.ceil(x / 4) * Math.ceil(y / 4) * (BLOCK[t.format] || 16) : x * y * (CH[t.format] || 4) * (SZ[t.type] || 1); x = Math.max(1, x >> 1); y = Math.max(1, y >> 1); }
    for (const m of mips || [one]) if (m && m.data && m.data.byteLength) kept += m.data.byteLength; if (!w) { unknown.add(t.name || t.constructor.name); b = 0; } return [b * deep, kept]; };
  const worn = (o, who) => { const tex = new Set(), nodes = new Set();
    const node = (n) => { if (!n || nodes.has(n)) return; nodes.add(n); if (n.isTextureNode && n.value && n.value.isTexture) tex.add(n.value); if (n.getChildren) for (const c of n.getChildren()) node(c); };
    for (const m of [].concat(o.material || [])) for (const k in m) { const v = m[k]; if (!v) continue; if (v.isTexture) tex.add(v); else if (v.isNode) node(v); }
    for (const t of tex) { const [b, kept] = picture(t); put(t.source || t, 'pictures', b, kept, who); } };
  const shape = (g, who) => { for (const a of [...Object.values(g.attributes || {}), g.index, ...Object.values(g.morphAttributes || {}).flat()]) { if (!a) continue; const x = a.isInterleavedBufferAttribute ? a.data : a, arr = x.array; put(x, 'shapes', (x.count || 0) * (x.isInterleavedBuffer ? x.stride : x.itemSize || 1) * ((arr && arr.BYTES_PER_ELEMENT) || 4), (arr && arr.byteLength) || 0, who); } };
  const walk = (o, who) => { const car = /^zz-car-(\d+)/.exec(o.name || ''); if (car) who = 'car ' + car[1]; else if (group.has(o)) who = 'place ' + group.get(o); else if (/^area-/.test(o.name || '') && !/^place /.test(who)) who = 'place ' + o.name.slice(5); if (side.has(o)) who = who.split(',')[0] + ', ' + side.get(o);
    if (o.geometry) shape(o.geometry, who); for (const k of ['instanceMatrix', 'instanceColor']) if (o[k]) put(o[k], 'shapes', o[k].count * o[k].itemSize * 4, (o[k].array && o[k].array.byteLength) || 0, who); if (o.material) worn(o, who); for (const c of o.children) walk(c, who); };
  for (const c of scene.children) walk(c, 'hub ' + (c.name || c.type)); const s = scene.environment; if (s) { const [b, k] = picture(s); put(s.source || s, 'pictures', b, k, 'hub sky'); }
  const lists = [D && D.areas && D.areas.info && D.areas.info(), D && D.areas && D.areas.stops && D.areas.stops()].filter(Boolean), i = W.renderer.info;
  return { rows: [...seen.values()].map((x) => ({ ...x, owners: [...x.owners] })), unknown: [...unknown].slice(0, 20), places: lists.flatMap((l) => Object.entries(l.areas).map(([n, a]) => [n, !!a.near])), own: W.memory ? W.memory() : null, info: i && i.memory ? JSON.parse(JSON.stringify(i.memory)) : null, cars: W.n };
}

// ---- outside ----
/** one line every `every` s: each chrome's private and working memory, and each process's memory on the card */
function watcher(every) {
  const ps = `while ($true) { $t=[DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds(); $p=(Get-Process chrome | % { "$($_.Id):$($_.PrivateMemorySize64):$($_.WorkingSet64)" }) -join ' '; $c=(Get-Counter '\\GPU Process Memory(*)\\Dedicated Usage','\\GPU Adapter Memory(*)\\Dedicated Usage').CounterSamples; $g=($c | ? { $_.InstanceName -match '^pid_' } | % { "$($_.InstanceName.Split('_')[1]):$([long]$_.CookedValue)" }) -join ' '; $a=($c | ? { $_.InstanceName -notmatch '^pid_' } | Measure-Object CookedValue -Maximum).Maximum; "$t|$p|$g|$([long]$a)"; Start-Sleep -Milliseconds ${every * 1000} }`;
  const p = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', ps], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }), rows = []; let rest = '', wrong = ''; p.stderr.on('data', (b) => { wrong = (wrong + b).slice(0, 400); });
  const pairs = (s) => s.split(' ').filter(Boolean).map((y) => y.split(':').map(Number));
  p.stdout.on('data', (b) => { const l = (rest + b).split(/\r?\n/); rest = l.pop(); for (const x of l) { const [t, a, c, card] = x.split('|'); if (card === undefined) continue; const gpu = new Map(); for (const [id, v] of pairs(c)) gpu.set(id, (gpu.get(id) || 0) + v); rows.push({ t: Number(t), procs: new Map(pairs(a).map(([id, ...v]) => [id, v])), gpu, card: Number(card) }); } });
  return { rows, stop: () => p.kill(), said: () => wrong || 'nothing' };
}
async function openingOf({ root, openHub, inputs, name, ac, seconds, folder, port }) {
  const [w, h] = inputs.window.split('x').map(Number), every = Number(inputs['holds-every']), look = watcher(every); let hub = null;
  try {
    const began = Date.now(); hub = await openHub({ root, ac, cars: Number(inputs.cars), protos: !!ac, px: [w, h], scale: Number(inputs.scale), date: inputs.clock === 'now' ? '' : inputs.clock, still: false, port, patches: [CAR], inject: [BEATS, MARK, LONG].join('\n'), flags: [...(inputs.rate === 'uncapped' ? UNCAPPED : []), ...storeOf(root).split(' ').filter(Boolean), '--user-data-dir=' + folder] });
    if (!hub.applied().length) throw new Error('the cars could not be marked: "' + CAR.from + '" is not once in world.js');
    await hub.page.waitForFunction(() => window.__trace.shown !== null || window.__trace.fault, { timeout: 120000, polling: 250 });
    const turn = Number(inputs['holds-turn'] || 0); if (turn > 0) await hub.page.evaluate((every) => { const h = document.querySelector('t180-world').home, ids = h.state.cars.map((c) => c.id), say = () => { window.__chosen = ids.indexOf(h.state.choice.car); }; say(); let n = 0; const go = setInterval(() => { if (n++ >= ids.length) return clearInterval(go); h.stepCar('right'); say(); }, every * 1000); }, turn);
    const cdp = await hub.browser.target().createCDPSession(), kinds = new Map(), ask = async () => { for (const p of (await cdp.send('SystemInfo.getProcessInfo')).processInfo) kinds.set(p.id, { renderer: 'page', GPU: 'drawing', browser: 'browser' }[p.type] || 'other'); };
    const until = await hub.page.evaluate((s) => performance.timeOrigin + window.__trace.shown + s * 1000, seconds); await ask(); while (Date.now() < until) { await sleep(Math.min(5000, Math.max(50, until - Date.now()))); await ask(); }
    const R = JSON.parse(await hub.page.evaluate(() => { const T = window.__trace; return JSON.stringify({ origin: performance.timeOrigin, frames: window.__beats, shown: T.shown, settled: T.settled, came: T.came || [], fault: T.fault || '', long: window.__long, making: window.__making, mirror: window.__mirror, log: T.log, end: performance.now() }); })); if (R.fault) throw new Error('the page\'s own watch stopped: ' + R.fault);
    await sleep(1500 * every); look.stop();
    // the program opens its browser with --in-process-gpu: then there is no drawing process, and its memory is the browser's own process's
    const one = ![...kinds.values()].includes('drawing'); if (one) for (const [id, k] of kinds) if (k === 'browser') kinds.set(id, 'drawing');
    const page = await hub.page.createCDPSession(), before = await page.send('Runtime.getHeapUsage'), T = await hub.page.evaluate(`(${tally})()`); for (let k = 0; k < 2; k++) { await page.send('HeapProfiler.collectGarbage'); await sleep(400); } const after = await page.send('Runtime.getHeapUsage');
    const mem = look.rows.filter((r) => r.t >= began).map((r) => { const o = { s: +((r.t - R.origin - R.shown) / 1000).toFixed(1), card: r.card, ram: 0, use: 0, vram: 0 }; for (const [id, k] of kinds) { const p = r.procs.get(id); if (p) { o[k] = (o[k] || 0) + p[0]; o.ram += p[0]; o.use += p[1]; } o.vram += r.gpu.get(id) || 0; } return o; }).filter((o) => o.ram);
    if (!mem.some((m) => m.drawing > 0) || !mem.some((m) => m.vram > 0)) throw new Error(`the drawing process reads 0: no figure of this opening stands (${look.rows.length} readings, ${mem.length} with our processes; ours: ${JSON.stringify([...kinds])}; the last: ${look.rows.length ? JSON.stringify([[...look.rows.at(-1).procs.keys()], [...look.rows.at(-1).gpu.keys()], look.rows.at(-1).t - began]) : 'none'}; the watcher said: ${look.said()})`);
    return { name, seconds, one, port: hub.port, ...R, mem, tally: T, heap: { before, after }, errors: hub.errors.filter((e) => !/^warn/.test(e)).map((e) => e.replace(/[A-Z]:[\\/][^\s"')]+/gi, '<a file>').slice(0, 200)) };
  } finally { look.stop(); if (hub) await hub.close().catch(() => {}); await sleep(1500); }
}
/** a finished opening as lines */
function linesOf(O, step = 2.77) {
  const L = [`## ${O.name}: ${O.tally.cars} cars, ${O.seconds} s after the hub is shown (shown ${(O.shown / 1000).toFixed(1)} s after the blank page; ${O.settled === null ? 'places still to come at the end' : 'every place in at ' + ((O.settled - O.shown) / 1000).toFixed(0) + ' s'})`], top = (k) => O.mem.reduce((a, b) => (b[k] > a[k] ? b : a));
  const F = firstOf(O.frames, { shown: O.shown, seconds: 60, step }); if (!F) throw new Error('no frame after the hub was shown');
  L.push(`  the first 60 s: ${F.frames} frames, ${F.kept} kept ${step} ms (${(100 * F.kept / F.frames).toFixed(0)} % of them, ${(100 * F.share).toFixed(0)} % of the time); median ${F.median.toFixed(1)}, p95 ${F.p95.toFixed(1)} ms; over two steps ${F.over.two}, over 16 ms ${F.over[16]}, over 25 ${F.over[25]}, over 50 ${F.over[50]}`);
  for (const [from, to] of [[0, 10], [10, 20], [20, 30], [30, 45], [45, 60]]) { const f = firstOf(O.frames.filter(([t]) => t >= O.shown + from * 1000), { shown: O.shown, seconds: to, step }); if (f) L.push(`    ${from} to ${to} s: ${f.frames} frames, kept ${f.kept}, median ${f.median.toFixed(1)}, p95 ${f.p95.toFixed(1)}, longest ${f.longest[0][0].toFixed(0)}`); }
  L.push('  the longest, and what ran in each:'); for (const [ms, at] of F.longest) { const t = O.shown + at * 1000 + ms, m = [...O.making].reverse().find((x) => x[0] <= t), [mk, sh] = (m ? m[1] : '|').split('|'); L.push(`    ${ms.toFixed(0).padStart(4)} ms at ${at.toFixed(1)} s${mk ? ', making ' + mk : ''}${sh ? ', shot ' + sh : ''}: ${(O.long && ranIn(O.long, t, ms)) || 'no script named'}`); }
  const line = (m, w) => `    ${w} at ${m.s} s: ${g2(m.ram)} | ${['page', 'drawing', 'browser', 'other'].map((k) => g2(m[k] || 0)).join(', ')} | ${g2(m.use)} | ${g2(m.vram)} | ${g2(m.card)}`;
  L.push(`  memory, GB (private to the browser | page, ${O.one ? 'browser and drawing in one process, -' : 'drawing process, browser'}, other | in use | on the card, ours | the whole card):`, line(top('ram'), 'most of the machine'), line(top('vram'), 'most of the card')); for (const s of [0, 10, 20, 30, 60, 100, 150, 200, 250, 300, 330]) { const m = O.mem.find((x) => x.s >= s && x.s < s + 12); if (m && s <= O.seconds) L.push(line(m, '')); }
  const W = whoseOf(O.tally.rows), sum = (re) => W.filter((x) => re.test(x.who)).reduce((a, x) => ({ shapes: a.shapes + x.shapes, pictures: a.pictures + x.pictures, kept: a.kept + x.kept }), { shapes: 0, pictures: 0, kept: 0 }), say = (n, x) => `    ${n.padEnd(34)} ${m0(x.shapes + x.pictures).padStart(6)} (${m0(x.shapes)} shapes, ${m0(x.pictures)} pictures), and ${m0(x.kept)} kept in the page`;
  L.push(`  in the scene at the end, MB on the card by its sizes (targets, small buffers, shaders and stores left out${O.tally.unknown.length ? '; size not known: ' + O.tally.unknown.length + ' pictures' : ''}):`, say('the cars', sum(/^(car|shared by cars)/)), say('the places, far or whole', sum(/^place [^,]*(, far)?$/)), say('the places, near', sum(/^place .*(, near|far and near)$/)), say('shared by places', sum(/^shared by places/)), say('shared by more', sum(/^shared$/)), say('the hub and the land', sum(/^hub/)), '  the biggest:', ...W.slice(0, 45).map((x) => say(x.who, x)));
  const M = O.mirror || [], first = M.filter((x) => x[0] < O.shown).at(-1), X = [...(first ? [[O.shown, ...first.slice(1)]] : []), ...M.filter((x) => x[0] >= O.shown)], end = O.end, bare = new Map(); X.forEach((x, k) => { const ms = (k + 1 < X.length ? X[k + 1][0] : end) - x[0]; (x[2] || []).forEach((c, i) => { if (c && c[1]) { const b = bare.get(i) || { ms: 0, most: 0, near: 0 }; b.ms += ms; b.most = Math.max(b.most, c[1]); if (i === x[1]) b.near += ms; bare.set(i, b); } }); });
  L.push(`  reflections: ${X.length ? X.at(-1)[2].filter(Boolean).length : 0} cars stand; without some of theirs for a time: ${bare.size}${bare.size ? ': ' + [...bare].map(([i, b]) => `car ${i} ${(b.ms / 1000).toFixed(1)} s (${b.most} pieces${b.near ? ', ' + (b.near / 1000).toFixed(1) + ' s of it as the chosen one' : ''})`).join(', ') : ''}`);
  L.push(`  near versions made: ${O.tally.places.filter((x) => x[1]).map((x) => x[0]).join(', ') || 'none'}; ${O.tally.places.length} places in`, `  script's heap: objects ${m0(O.heap.after.usedSize)} MB, arrays ${m0(O.heap.after.backingStorageSize || 0)} MB after a collection (${m0(O.heap.before.usedSize)}, ${m0(O.heap.before.backingStorageSize || 0)} before it)`, `  the hub's own word: ${JSON.stringify(O.tally.own)}; three's: ${JSON.stringify(O.tally.info)}`);
  return L;
}
async function holds(root, { openHub, inputs, out, log }) {
  const [first, long, bare] = String(inputs['holds-seconds']).split(',').map(Number), folder = path.join(out, 'browser-holds'), step = Number(inputs['holds-step']); fs.rmSync(folder, { recursive: true, force: true }); let port = 0, bad = 0, n = 0;
  const todo = [['an empty browser folder', inputs['cars-from'], first], ['the same folder again', inputs['cars-from'], long], ['grey boxes for cars', '', bare]].filter((x) => x[2] > 0);
  try { for (const [name, ac, seconds] of todo) { const O = await openingOf({ root, openHub, inputs, name, ac, seconds, folder, port }); port = O.port; fs.writeFileSync(path.join(out, 'holds-' + ++n + '.json'), JSON.stringify(O)); const said = linesOf(O, step); fs.appendFileSync(path.join(out, 'holds.txt'), said.join('\n') + '\n\n'); said.forEach((l) => log(l)); [...new Set(O.errors)].slice(0, 5).forEach((e) => { bad = 1; log('  FAULT ' + e); }); }
  } finally { fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); }
  return bad;
}
module.exports = { holds, linesOf, whoseOf, firstOf, ranIn, tally };
