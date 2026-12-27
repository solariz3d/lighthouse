'use strict';
/* burst.js: WHAT THE CARD WAS GIVEN IN A SLOW FRAME. One opening of a hub, read only, its clock running; every place in; then close at the car, still and turned by turns.
 * Every frame's length is kept beside what the page sent the card in it: each picture drawn into (its size, how many draws, how many triangles, ms of the page's time), rows and
 * numbers sent, copies, pipelines and pictures made. Two tables come out:
 *   THE LATE     every frame over --late ms: what was in it, and in the two before it, that an ordinary frame has not
 *   BY WORK      every kind of work that is not in an ordinary frame: how often, how long the frame with it was (middle, longest), how long the frame after
 * A picture drawn into is named by its size and what it holds, so a place's shadow (depth, 1024 to 3072 a side) is told from the hub's own (4096) and from the frame (the window's).
 *   node burst.js --hub <checkout> --out <folder> --name <row> [--cars-from <game folder>] [--seconds 40] [--turns 1] [--late 12] [--window 2560x1440] [--most 300] [--settle 190] [--clock <date>] [--lib <benches/lib of another checkout>]
 *   node burst.js --from <row>.json [--late 12]     the tables again out of a run's file
 *   --shots yes: a picture at the end of each spell.   Take the exclusive hold round it (heavy-run.js). It ends itself when a game or the builder is opened. */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const HIS = ['acs.exe', 't180-track-builder.exe'], nap = (ms) => new Promise((r) => setTimeout(r, ms));
const at = (l, q) => { const a = [...l].sort((x, y) => x - y); return a.length ? +a[Math.min(a.length - 1, Math.floor(a.length * q))].toFixed(1) : null; };
/** frames [{ ms, work: { kind: { n, draws, tris, ms, bytes } } }] -> the kinds that are in fewer than one frame in five, and the tables' rows */
function told(frames, late = 12) {
  const n = {}; for (const f of frames) for (const k in f.work) n[k] = (n[k] || 0) + 1;
  const odd = new Set(Object.keys(n).filter((k) => n[k] < frames.length / 5)), oddOf = (f) => Object.entries((f && f.work) || {}).filter(([k]) => odd.has(k));
  const by = {}; frames.forEach((f, i) => { for (const [k, w] of oddOf(f)) { const b = (by[k] ||= { kind: k, frames: 0, ms: [], after: [], tris: 0, draws: 0, page: 0 }); b.frames++; b.ms.push(f.ms); if (frames[i + 1]) b.after.push(frames[i + 1].ms); b.tris = Math.max(b.tris, w.tris || 0); b.draws = Math.max(b.draws, w.draws || 0); b.page = Math.max(b.page, w.ms || 0); } });
  return { middle: at(frames.map((f) => f.ms), 0.5), p95: at(frames.map((f) => f.ms), 0.95), longest: at(frames.map((f) => f.ms), 1), over25: frames.filter((f) => f.ms > 25).length, frames: frames.length,
    late: frames.flatMap((f, i) => (f.ms > late ? [{ at: f.at, ms: f.ms, page: f.page, had: [2, 1, 0].flatMap((b) => oddOf(frames[i - b]).map(([k, w]) => ({ back: b, kind: k, ...w }))) }] : [])),
    byWork: Object.values(by).map((b) => ({ kind: b.kind, frames: b.frames, middle: at(b.ms, 0.5), longest: at(b.ms, 1), after: at(b.after, 0.5), afterLongest: at(b.after, 1), draws: b.draws, tris: b.tris, page: b.page })).sort((x, y) => y.longest - x.longest) };
}
const print = (name, t) => { console.log(`\n${name}: ${t.frames} frames, middle ${t.middle}, p95 ${t.p95}, longest ${t.longest}, over 25: ${t.over25}`);
  for (const l of t.late.slice(0, 60)) console.log(`  ${(l.at / 1000).toFixed(2).padStart(6)} s ${String(l.ms).padStart(6)} ms, page ${l.page}: ${l.had.map((h) => `${h.back ? '-' + h.back + ' ' : ''}${h.kind}${h.draws ? ` ${h.draws} draws ${(h.tris / 1e3).toFixed(0)}k` : ''}${h.bytes ? ` ${(h.bytes / 1024).toFixed(0)} KB` : ''} ${h.ms} ms`).join(' | ') || 'nothing out of the ordinary'}`);
  console.log('  by work (its frame: middle, longest; the next: middle, longest; most draws, triangles, page ms)'); for (const b of t.byWork.slice(0, 25)) console.log(`    ${b.kind.padEnd(44)} ${String(b.frames).padStart(5)} x  ${b.middle} ${b.longest}  next ${b.after} ${b.afterLongest}  ${b.draws} ${(b.tris / 1e3).toFixed(0)}k ${b.page}`); };

const HOOKS = () => {
  if (!window.GPUDevice) return; const B = window.__burst = { work: {}, on: true }, views = new WeakMap(), sizes = new WeakMap(), put = (k, more) => { if (!B.on) return null; const w = (B.work[k] ||= { n: 0, draws: 0, tris: 0, ms: 0, bytes: 0 }); w.n++; for (const m in more) w[m] += more[m]; return w; };
  const wrap = (C, name, f) => { const was = C.prototype[name]; if (was) C.prototype[name] = function (...a) { return f.call(this, was, a); }; };
  const dim = (s) => (Array.isArray(s) ? [s[0], s[1] || 1, s[2] || 1] : [s.width, s.height || 1, s.depthOrArrayLayers || 1]);
  wrap(GPUDevice, 'createTexture', function (was, a) { const t = was.apply(this, a), s = dim(a[0].size); sizes.set(t, `${s[0]}x${s[1]}${s[2] > 1 ? 'x' + s[2] : ''} ${a[0].format}`); put(`made picture ${s[0]}x${s[1]}`); return t; });
  wrap(GPUTexture, 'createView', function (was, a) { const v = was.apply(this, a); views.set(v, sizes.get(this) || 'screen'); return v; });
  for (const n of ['createRenderPipeline', 'createShaderModule', 'createComputePipeline']) wrap(GPUDevice, n, function (was, a) { const t0 = performance.now(), r = was.apply(this, a); put(n, { ms: performance.now() - t0 }); return r; });
  const cur = new WeakMap(); wrap(GPUCommandEncoder, 'beginRenderPass', function (was, a) { const d = a[0], c = [...(d.colorAttachments || [])].filter(Boolean), z = d.depthStencilAttachment, name = `into ${c.length ? views.get(c[0].view) || 'screen' : 'no colour'}${c.length > 1 ? ` and ${c.length - 1}` : ''}${z ? `, depth ${(views.get(z.view) || '?').split(' ')[1] || '?'}` : ''}`, p = was.apply(this, a); cur.set(p, { w: put(name), t0: performance.now() }); return p; });
  wrap(GPURenderPassEncoder, 'end', function (was, a) { const c = cur.get(this); if (c && c.w) c.w.ms += performance.now() - c.t0; return was.apply(this, a); });
  for (const n of ['draw', 'drawIndexed']) wrap(GPURenderPassEncoder, n, function (was, a) { const c = cur.get(this); if (c && c.w) { c.w.draws++; c.w.tris += a[0] / 3 * (a[1] === undefined ? 1 : a[1]); } return was.apply(this, a); });
  wrap(GPUCommandEncoder, 'beginComputePass', function (was, a) { put('compute'); return was.apply(this, a); });
  for (const n of ['copyTextureToTexture', 'copyTextureToBuffer', 'copyBufferToTexture']) wrap(GPUCommandEncoder, n, function (was, a) { put(`${n} ${dim(a[2]).join('x')}`); return was.apply(this, a); });
  wrap(GPUQueue, 'writeTexture', function (was, a) { const s = dim(a[3]), t0 = performance.now(), r = was.apply(this, a); put(`send rows of ${sizes.get(a[0].texture) || '?'}`, { bytes: (a[2].bytesPerRow || 0) * s[1] * s[2], ms: performance.now() - t0 }); return r; });
  wrap(GPUQueue, 'writeBuffer', function (was, a) { const v = a[2], u = v.BYTES_PER_ELEMENT || 1, n = a[4] === undefined ? v.byteLength : a[4] * u, t0 = performance.now(), r = was.apply(this, a); put(n > 65536 ? 'send numbers, over 64 KB' : 'send numbers', { bytes: n, ms: performance.now() - t0 }); return r; });
  wrap(GPUQueue, 'submit', function (was, a) { const t0 = performance.now(), r = was.apply(this, a); put('submit', { ms: performance.now() - t0 }); return r; });
  const raf = window.requestAnimationFrame.bind(window); let spent = 0; window.requestAnimationFrame = (f) => raf((t) => { const a = performance.now(); try { f(t); } finally { spent += performance.now() - a; } });
  // the eye 4.2 m before the nearest car, and round it by hand when turned
  B.spell = async (ms, turn) => { const W = window.__W, cars = new Set(); W.scene.traverse((o) => { if (o.isGroup && 'assembly' in o.userData && o.parent) cars.add(o.parent); }); window.__still = null; await new Promise((r) => setTimeout(r, 1500));
    const p = W.camera.position, to = [...cars].map((o) => o.getWorldPosition(p.clone())).sort((a, b) => a.distanceTo(p) - b.distanceTo(p))[0] || p.clone().set(0, p.y - 0.6, 0); to.y += 0.6; const v = to.clone().sub(p), far = v.length(); v.normalize(); const off = v.clone().multiplyScalar(-Math.min(far, 4.2)), fov = W.camera.fov;
    const pose = (a) => { const c = Math.cos(a), n = Math.sin(a), e = to.clone(); e.x += off.x * c - off.z * n; e.z += off.x * n + off.z * c; e.y += off.y; window.__still = { pose: { pos: e.toArray(), dir: to.clone().sub(e).normalize().toArray(), fov } }; }; pose(0); await new Promise((r) => setTimeout(r, 1500));
    const list = [], frame = () => new Promise((r) => raf(r)), t0 = await frame(); let last = t0, said = 0; B.work = {}; spent = 0;
    for (;;) { const t = await frame(), s = t - t0; list.push({ at: Math.round(s), ms: +(t - last).toFixed(1), page: +spent.toFixed(1), work: B.work }); B.work = {}; spent = 0; last = t; if (s > ms) break; if (turn) pose(0.5 * Math.sin(s / 1000 * 1.9)); if (s - said > 1000) { said = s; window.dispatchEvent(new PointerEvent('pointermove', { clientX: 1200, clientY: 700 })); } }
    // kept small: whole numbers of work, and nothing where a frame had nothing
    for (const f of list) for (const k in f.work) { const w = f.work[k]; for (const m in w) { w[m] = m === 'ms' ? +w[m].toFixed(1) : Math.round(w[m]); if (!w[m] && m !== 'ms') delete w[m]; } } return list; };
  B.settled = (cap) => Promise.race([(async () => { const W = window.__W, D = window.__desert, places = () => { const i = D.areas.info(); return D.areas.count ? D.areas.count() : { in: Object.keys(i.areas).length, of: 0 }; }; W.rush = () => true; const awake = setInterval(() => window.dispatchEvent(new PointerEvent('pointermove', { clientX: 1200, clientY: 700 })), 2000);
    try { await Promise.all([W.restDone, W.sharpDone, W.looksWarm]); await D.areas.settled(); let quiet = performance.now(), n = -1; for (;;) { const p = places(); if (p.in !== n || p.in < p.of) { n = p.in; quiet = performance.now(); } if (performance.now() - quiet > 4000) return p; await new Promise((r) => setTimeout(r, 200)); } } finally { clearInterval(awake); W.rush = () => false; } })(), new Promise((r) => setTimeout(() => r(null), cap * 1000))]);
};
const his = () => { const r = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error('the running programs could not be read'); const l = r.stdout.toLowerCase(); return HIS.filter((n) => l.includes('"' + n + '"')); };

async function burst({ hub: root, out, name, ac, seconds, turns, late, window: win, most, settle, date, lib, shots }) {
  const { openHub } = require(path.resolve(lib, 'hubworld.js')), T = Date.now(), say = (s) => console.log(((Date.now() - T) / 1000).toFixed(1).padStart(6), s), open = his(); if (open.length) throw new Error(open.join(' and ') + ' is open: not now');
  fs.mkdirSync(out, { recursive: true }); let hub = null; const stop = (why) => { say(why); setTimeout(() => process.exit(4), 4000); (hub ? hub.close().catch(() => {}) : Promise.resolve()).finally(() => process.exit(4)); }, kill = setTimeout(() => stop('TIME UP'), most * 1000), watch = setInterval(() => { const o = his(); if (o.length) stop(o.join(' and ') + ' was opened: stopped'); }, 5000), all = {};
  try { hub = await openHub({ root, ac, protos: !!ac, cars: 14, date: date || undefined, px: win.split('x').map(Number), still: false, hold: true, inject: `(${HOOKS})()`, flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit', '--user-data-dir=' + path.join(out, 'browser')] });
    const P = hub.page, places = await P.evaluate((c) => window.__burst.settled(c), settle); if (!places) throw new Error(`not every place was in after ${settle} s: nothing is counted`); say(`places in: ${JSON.stringify(places)}`); await nap(3000);
    for (let k = 1; k <= turns; k++) for (const turn of [false, true]) { const n = `${turn ? 'turned' : 'still'} ${k}`; all[n] = await P.evaluate((a, b) => window.__burst.spell(a, b), seconds * 1000, turn); fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(all)); print(`${name}, ${n}`, told(all[n], late)); if (shots) await P.screenshot({ path: path.join(out, `${name}_${n.replace(' ', '_')}.jpg`), type: 'jpeg', quality: 85 }); }
    const bad = hub.errors.filter((e) => !/^warn/.test(e)); say(`page faults ${bad.length}${bad.slice(0, 3).map((e) => ' | ' + e.replace(/[A-Z]:[\\/][^\s"')]+/gi, '<a file>').slice(0, 200)).join('')}`);
  } finally { clearTimeout(kill); clearInterval(watch); if (hub) await hub.close(); }
}
module.exports = { told, burst };
if (require.main === module) { const a = process.argv.slice(2), arg = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1]; }, late = Number(arg('late', 12));
  if (arg('from')) { for (const [n, l] of Object.entries(JSON.parse(fs.readFileSync(arg('from'), 'utf8')))) print(n, told(l, late)); process.exit(0); }
  if (!arg('hub') || !arg('out') || !arg('name')) { console.error('needs --hub, --out and --name'); process.exit(2); }
  burst({ hub: path.resolve(arg('hub')), out: path.resolve(arg('out')), name: arg('name'), ac: arg('cars-from'), seconds: Number(arg('seconds', 40)), turns: Number(arg('turns', 1)), late, window: arg('window', '2560x1440'), most: Number(arg('most', 300)), settle: Number(arg('settle', 190)), date: arg('clock', ''), lib: arg('lib', path.join(__dirname, '../../lib')), shots: arg('shots') === 'yes' }).then(() => process.exit(0), (e) => { console.error(String((e && e.stack) || e)); process.exit(1); }); }
