// E L361 stutter: a frame-time trace of the hub's two stutters his 18:07 names, headless, MEASURE ONLY. Built on C's L361 bench (bench361.cjs:
// the real hub page on demo's answers, home_scan's cars and the world's two reads served from his installed T-180 cars, READ ONLY).
//   AC_ROOT=<AC folder> node trace.cjs <tree> <out.json>
// Phases, one fresh headless Chrome (never a window; --headless=new through the tree's launchChrome):
//   open      the hub opened on Drive in the Showroom, until the world's rest stream and its looks are done (not a row; it settles the page)
//   cycle     the Showroom: ArrowRight through every car, then ArrowLeft back through every car, each glide waited to rest + 400 ms
//   reflect   Settings ▸ World ▸ the Reflection Point picked, Drive at once (as he would), until every car's env and copies are made and 1.5 s more
// Each frame = the interval between two requestAnimationFrame timestamps of a recorder loop of its own. A frame over 25 ms is LONG. Each interval
// carries what happened in it, from wrappers put in before the page's scripts:
//   pipeSync    GPUDevice.createRenderPipeline / createComputePipeline (a pipeline built when a draw needs it: a shader compile in the frame)
//   pipeAsync   createRenderPipelineAsync (compileAsync's, off the frame)
//   texMB       bytes sent to textures (queue.writeTexture, copyExternalImageToTexture), MB
//   bufMB       bytes sent to buffers over 64 KB a write (geometry), MB
//   carMs/texMs main-thread time after a parse-worker answer: a kn5's model built (car) or a DDS plan turned into a texture (tex)
//   env         the Reflection Point's environment captures made (W.reflection.envs() going up)
//   rafMs       JS time in requestAnimationFrame callbacks (the world's tick + render, three's per-frame work)
//   longMs      long tasks (PerformanceObserver 'longtask') that started in the frame
// Car ids, names and paths are never written to the output (counts only).
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [treeArg, out] = process.argv.slice(2);
const AC = process.env.AC_ROOT;
if (!treeArg || !out || !AC) { console.error('usage: AC_ROOT=<AC folder> node trace.cjs <tree> <out.json>'); process.exit(2); }
const tree = path.resolve(treeArg), CARS = path.join(AC, 'content', 'cars');
// PROFILE=<dir>: the launcher's profile folder is this kept one (its mkdtemp answered here), so a second run reads the GPU's shader cache, as his app does on
// every launch after its first; it is never removed at the end
if (process.env.PROFILE) { const mk = fs.mkdtempSync; fs.mkdtempSync = (p, ...r) => (/t180st-$/.test(p) ? (fs.mkdirSync(process.env.PROFILE, { recursive: true }), process.env.PROFILE) : mk.call(fs, p, ...r)); }
const { chromePath, launchChrome } = require(path.join(tree, 'app/test/soundrender.js'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.jpg': 'image/jpeg' };
const PICT = ['.dds', '.png', '.jpg', '.jpeg'];
const sleep = (t) => new Promise((r) => setTimeout(r, t));

// ---- his cars, read only (bench361.cjs's rules, every T-180 car, not 7) ----
const isT180 = (id) => {
  if (id.toLowerCase().includes('t180')) return true;
  try { const j = JSON.parse(fs.readFileSync(path.join(CARS, id, 'ui', 'ui_car.json'), 'utf8').replace(/^﻿/, ''));
    const n = String(j.name || '').toLowerCase(); return n.includes('t-180') || n.includes('t180') || (Array.isArray(j.tags) && j.tags.some((t) => ['t180', 't-180'].includes(String(t).trim().toLowerCase()))); } catch (e) { return false; }
};
const subDirs = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort((x, y) => x.toLowerCase().localeCompare(y.toLowerCase())); } catch (e) { return []; } };
const ids = fs.readdirSync(CARS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).filter(isT180).sort((x, y) => x.toLowerCase().localeCompare(y.toLowerCase()))
  .filter((id) => fs.readdirSync(path.join(CARS, id)).filter((f) => f.toLowerCase().endsWith('.kn5') && f.toLowerCase() !== 'collider.kn5').length === 1);
if (ids.length < 3) throw new Error(`expected T-180 cars, found ${ids.length}`);
const cars = ids.map((id) => ({ id, path: path.join(CARS, id), name: id, brand: 'T-180', skins: subDirs(path.join(CARS, id, 'skins')).map((s) => ({ id: s, name: s, preview: null, livery: null })), matched: ['id'] }));
const carOf = (p) => { const r = path.relative(CARS, path.resolve(p)); if (r.startsWith('..') || path.isAbsolute(r)) return null; const parts = r.split(path.sep); return ids.includes(parts[0]) ? parts : null; };
function carFiles(p) {
  const parts = carOf(p); if (!parts || parts.length !== 1) throw new Error('refused: not one of the bench cars');
  const dir = path.join(CARS, parts[0]);
  const kn5 = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.kn5') && f.toLowerCase() !== 'collider.kn5').sort();
  const skins = {};
  for (const s of subDirs(path.join(dir, 'skins'))) skins[s] = fs.readdirSync(path.join(dir, 'skins', s)).filter((f) => PICT.includes(path.extname(f).toLowerCase())).map((f) => path.join(dir, 'skins', s, f)).sort();
  return { kn5: path.join(dir, kn5[0]), skins };
}
function readable(p) {
  const parts = carOf(p); if (!parts) throw new Error('refused: outside the bench cars');
  const ok = (parts.length === 2 && parts[1].toLowerCase().endsWith('.kn5') && parts[1].toLowerCase() !== 'collider.kn5') || (parts.length === 4 && parts[1].toLowerCase() === 'skins' && PICT.includes(path.extname(parts[3]).toLowerCase()));
  if (!ok) throw new Error('refused: not a kn5 or a skin picture');
  return fs.readFileSync(path.resolve(p));
}
const acsRunning = () => /acs\.exe/i.test(execFileSync('tasklist', ['/FI', 'IMAGENAME eq acs.exe', '/NH'], { encoding: 'utf8', windowsHide: true }));

// ---- put in before the page's scripts: the recorder ----
const RECORDER = `(() => {
  const T = window.__tr = { frames: [], ev: [], marks: [] };
  const now = () => performance.now();
  const push = (k, v, ms) => T.ev.push([now(), k, v, ms || 0]);
  // E L361 switch: every node build's cache-key parts (MeshPhysical only), from the first renderer on, so a compile's key and a draw's can be compared
  T.keys = [];
  const wrapNodes = (NO, R) => { NO.__w = true; const g = NO.getForRender.bind(NO);
    NO.getForRender = (ro, ...r) => { const had = NO.get(ro).nodeBuilderState !== undefined; const t = now(); const x = g(ro, ...r); const ms = now() - t;
      try { if (!had && ro.material && ro.material.isMeshPhysicalMaterial && T.keys.length < 20000) T.keys.push([t, ro.material.id, +ms.toFixed(2), ro.initialCacheKey, ro.getMaterialCacheKey(), ro.getDynamicCacheKey(), ro.clippingContextCacheKey, ro.context && ro.context.stateKey, ro.object.receiveShadow, NO.getCacheKey(ro.scene, ro.lightsNode), R.contextNode && R.contextNode.id, R.contextNode && R.contextNode.version, ro.getGeometryCacheKey(), ro.lightsNode && ro.lightsNode.getCacheKey(true), ro.object.isInstancedMesh ? 'inst' : ro.object.count > 1 ? 'count' : '']); } catch (e) { T.keys.push([t, 'err', String(e && e.message).slice(0, 80)]); }
      return x; }; };
  const pollNodes = () => { try { for (const el of document.querySelectorAll('t180-world')) { const R = el._renderer; if (R && R._nodes && !R._nodes.__w) wrapNodes(R._nodes, R); } } catch (e) {} requestAnimationFrame(pollNodes); };
  requestAnimationFrame(pollNodes);
  const wrap = (proto, name, f) => { const o = proto && proto[name]; if (typeof o !== 'function') return; proto[name] = function (...a) { return f.call(this, o, a); }; };
  if (window.GPUDevice) {
    const codeOf = new WeakMap(); T.syncWhat = []; T.steps = [];
    const def = customElements.define.bind(customElements); customElements.define = (name, C, o) => { if (C && C.prototype && typeof C.prototype._step === 'function') { const st = C.prototype._step; C.prototype._step = async function (nm, f) { const t0 = now(); try { return await st.call(this, nm, f); } finally { T.steps.push([nm, t0, now()]); } }; } return def(name, C, o); };
    wrap(GPUDevice.prototype, 'createShaderModule', function (o, a) { const r = o.apply(this, a); try { codeOf.set(r, String(a[0] && a[0].code || '')); } catch (e) {} return r; });
    const what = (d) => { const f = codeOf.get(d && d.fragment && d.fragment.module) || '', v = codeOf.get(d && d.vertex && d.vertex.module) || ''; const has = (w) => f.includes(w) ? w : null;
      return { t: now(), label: d && d.label, fragLen: f.length, vertLen: v.length, targets: d && d.fragment && d.fragment.targets ? d.fragment.targets.length : 0, words: ['clearcoat', 'iridescence', 'sheen', 'transmission', 'normalMap', 'emissive', 'DirectLight', 'directLight', 'pointLight', 'spotLight', 'rectArea', 'envMap', 'pmrem', 'alphaTest', 'opacity'].map(has).filter(Boolean), lights: (f.match(/Light/g) || []).length, textures: (f.match(/texture_2d/g) || []).length }; };
    wrap(GPUDevice.prototype, 'createRenderPipeline', function (o, a) { const t = now(); const r = o.apply(this, a); push('pipeSync', 1, now() - t); try { T.syncWhat.push(what(a[0])); T.shapes.push(['sync', now(), a[0] && a[0].label, shape(a[0])]); } catch (e) {} return r; });
    wrap(GPUDevice.prototype, 'createComputePipeline', function (o, a) { const t = now(); const r = o.apply(this, a); push('pipeSync', 1, now() - t); return r; });
    const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
    const shape = (d) => { try { const fr = d.fragment || {}; return JSON.stringify({ t: (fr.targets || []).map((x) => x && [x.format, x.writeMask, JSON.stringify(x.blend || null)]), ds: d.depthStencil ? [d.depthStencil.format, d.depthStencil.depthWriteEnabled, d.depthStencil.depthCompare, JSON.stringify(d.depthStencil.stencilFront || null)] : null, ms: d.multisample ? [d.multisample.count, d.multisample.alphaToCoverageEnabled] : null, pr: d.primitive ? [d.primitive.topology, d.primitive.cullMode, d.primitive.frontFace, d.primitive.stripIndexFormat] : null, vb: (d.vertex && d.vertex.buffers || []).length, fe: fr.entryPoint, ve: d.vertex && d.vertex.entryPoint, f: hash(codeOf.get(fr.module) || ''), v: hash(codeOf.get(d.vertex && d.vertex.module) || ''), lay: d.layout === 'auto' ? 'auto' : 'explicit' }); } catch (e) { return 'shape? ' + e.message; } };
    T.shapes = [];
    wrap(GPUDevice.prototype, 'createRenderPipelineAsync', function (o, a) { push('pipeAsync', 1); try { T.asyncWhat = T.asyncWhat || []; T.asyncWhat.push({ t: now(), label: a[0] && a[0].label }); T.shapes.push(['async', now(), a[0] && a[0].label, shape(a[0])]); } catch (e) {} return o.apply(this, a); });
    wrap(GPUQueue.prototype, 'writeTexture', function (o, a) { const t = now(); const r = o.apply(this, a); const d = a[1]; push('tex', d ? (d.byteLength || 0) : 0, now() - t); return r; });
    wrap(GPUQueue.prototype, 'copyExternalImageToTexture', function (o, a) { const t = now(); const r = o.apply(this, a); const s = a[2] || {}; const w = s.width || s[0] || 0, h = s.height || s[1] || 0; push('tex', w * h * 4, now() - t); return r; });
    wrap(GPUQueue.prototype, 'writeBuffer', function (o, a) { const t = now(); const r = o.apply(this, a); const d = a[2]; const n = d ? (d.byteLength || 0) : 0; if (n > 65536) push('buf', n, now() - t); return r; });
  }
  // the parse worker's answers: the main-thread time of the handler and the continuations it resolves (a kn5's model built, a DDS plan made a texture)
  const W0 = window.Worker;
  window.Worker = function (url, opt) { const w = new W0(url, opt);
    const d = Object.getOwnPropertyDescriptor(W0.prototype, 'onmessage') || Object.getOwnPropertyDescriptor(Worker.prototype, 'onmessage');
    let h = null;
    Object.defineProperty(w, 'onmessage', { configurable: true, get: () => h, set: (f) => { h = f; d.set.call(w, (e) => { const t = now(), kind = e.data && e.data.car ? 'car' : 'texw'; f.call(w, e); queueMicrotask(() => queueMicrotask(() => push(kind, 1, now() - t))); }); } });
    return w; };
  window.Worker.prototype = W0.prototype;
  // HZ=60: presentation HELD at 60 Hz. Headless Chrome has no vsync and draws uncapped, so every rAF the page asks for (the world's loop and this
  // recorder alike) is held to the next tick of a 1000/HZ ms clock, as a display's vsync would: a frame that overruns its tick waits for the next one.
  // The native rAF still runs underneath; on a native frame between ticks nothing is called and nothing is drawn.
  const rafN = window.requestAnimationFrame.bind(window), cafN = window.cancelAnimationFrame.bind(window), HZ = +${JSON.stringify(process.env.HZ || '0')};
  let raf0 = rafN;
  if (HZ > 0) { const P = 1000 / HZ; let q = new Map(), id = 0, nx = 0, on = false;
    const pump = (ts) => { if (!nx) nx = ts; if (ts >= nx - 0.5) { nx += P * Math.max(1, Math.ceil((ts - nx + 0.5) / P)); const run = q; q = new Map(); for (const c of run.values()) c(ts); }
      if (q.size) rafN(pump); else on = false; };
    raf0 = (cb) => { q.set(++id, cb); if (!on) { on = true; rafN(pump); } return id; };
    window.cancelAnimationFrame = (i) => { q.delete(i); };
    T.hz = HZ; }
  // rAF: every callback's JS time
  window.requestAnimationFrame = (cb) => raf0((ts) => { const t = now(); try { cb(ts); } finally { const ms = now() - t; if (cb.__rec !== true) push('raf', 1, ms); } });
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) T.ev.push([e.startTime, 'long', 1, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch (e) { /* no longtask */ }
  // the recorder's own loop: each frame's timestamp, and the reflection's env count when there is one
  const rec = (ts) => { let env = -1, comp = -1; try { const el = document.querySelector('t180-world'); const R = el && el.W && el.W.reflection; if (R) { env = R.envs(); comp = R.compiled(); } } catch (e) {}
    T.frames.push([ts, env, comp, document.querySelector('.intro') ? 1 : 0]); raf0(rec); };
  rec.__rec = true; raf0(rec);
})();`;

let CH = null; process.on('exit', () => { try { if (CH) CH.kill(); } catch (e) {} });
setTimeout(() => { console.error('TRACE FAILED: over 15 min, stopped'); process.exit(3); }, 15 * 60000).unref();
(async () => {
  if (acsRunning()) throw new Error('his game is running: no measurement');
  const srv = http.createServer((q, s) => {
    const u = new URL(q.url, 'http://x');
    const fail = (e) => { s.writeHead(403, { 'content-type': 'text/plain' }); s.end(String(e && e.message || e)); };
    if (u.pathname === '/__bench/cars') { s.writeHead(200, { 'content-type': 'application/json' }); s.end(JSON.stringify({ ac_root: AC, cars })); return; }
    if (u.pathname === '/__bench/car') { try { const r = JSON.stringify(carFiles(u.searchParams.get('path'))); s.writeHead(200, { 'content-type': 'application/json' }); s.end(r); } catch (e) { fail(e); } return; }
    if (u.pathname === '/__bench/read') { try { const b = readable(u.searchParams.get('path')); s.writeHead(200, { 'content-type': 'application/octet-stream' }); s.end(b); } catch (e) { fail(e); } return; }
    const p = path.normalize(path.join(tree, decodeURIComponent(u.pathname))); if (!p.startsWith(tree)) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); s.end(b); });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const { ch, dir, tgt, port } = await launchChrome(chromePath(), ['--hide-scrollbars', '--window-size=1707,1040', '--force-device-scale-factor=1.5', '--enable-unsafe-webgpu'], 't180st-'); CH = ch;
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(), logs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
    if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning')) logs.push(d.params.args.map((a) => a.value || a.description).join(' ').slice(0, 200));
    if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + String(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text).slice(0, 200)); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error('page: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 400)); return r.result.result.value; };
  // Chrome's own trace (every process): the GPU process's Dawn work and the page's marks, to name what a stall was spent on
  const CATS = (process.env.TRACE_CATS || 'disabled-by-default-gpu.dawn,gpu.dawn,gpu,blink.user_timing').split(',');
  // tracing on the BROWSER's socket (a page target's Tracing never completed: the smoke hung 6 min at 00:37-00:43Z), every step with a deadline
  const bws = new WebSocket((await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl); await new Promise((r) => { bws.onopen = r; });
  let bid = 0; const bpend = new Map(); let complete = null, chunks = [];
  bws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && bpend.has(d.id)) { bpend.get(d.id)(d); bpend.delete(d.id); } if (d.method === 'Tracing.dataCollected') chunks.push(d.params.value); if (d.method === 'Tracing.tracingComplete' && complete) complete(true); };
  const within = (p, ms, what) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error(`${what}: no answer in ${ms / 1000} s`)), ms))]);
  const bsend = async (method, params = {}) => { const d = await within(new Promise((r) => { const i = ++bid; bpend.set(i, r); bws.send(JSON.stringify({ id: i, method, params })); }), 60000, method); if (d.error) throw new Error(`${method}: ${JSON.stringify(d.error)}`); return d.result; };
  const traceStart = () => { chunks = []; return bsend('Tracing.start', { transferMode: 'ReportEvents', bufferUsageReportingInterval: 100000, traceConfig: { recordMode: 'recordAsMuchAsPossible', includedCategories: CATS, excludedCategories: ['*'] } }); };
  const traceStop = async () => { const done = within(new Promise((r) => { complete = r; }), 120000, 'Tracing.tracingComplete');
    await bsend('Tracing.end'); await done; complete = null; const E = chunks.flat(); chunks = []; console.log(`trace: ${E.length} events`); return E; };
  const TR = {};
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: RECORDER + `
    { let real; Object.defineProperty(window, 'T180HomeDemo', { configurable: true, get: () => real, set: (f) => { real = function (sc) { const d = f(sc); const inv = d.invoke.bind(d);
      d.invoke = async (cmd, args) => {
        if (cmd === 'home_scan') { const base = await inv(cmd, args); const b = await (await fetch('/__bench/cars')).json(); return { ...base, ac_root: b.ac_root, cars: b.cars }; }
        if (cmd === 'world_car') { const r = await fetch('/__bench/car?path=' + encodeURIComponent(args.path)); if (!r.ok) throw new Error(await r.text()); return r.json(); }
        if (cmd === 'world_read') { const r = await fetch('/__bench/read?path=' + encodeURIComponent(args.path)); if (!r.ok) throw new Error(await r.text()); return r.arrayBuffer(); }
        return inv(cmd, args); };
      return d; }; } }); }` });
  await traceStart();
  await send('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/app/home/index.html?demo=ok#drive` });
  for (let i = 0; i < 100; i++) { try { if (await ev(`!!(window.__tr)`)) break; } catch (e) { /* navigating */ } await sleep(50); }
  await ev("performance.mark('e-sync-open'), window.__tr.sync = { open: performance.getEntriesByName('e-sync-open')[0].startTime }, true");
  const mark = (name) => ev(`(window.__tr.marks.push([${JSON.stringify(name)}, performance.now()]), true)`);
  const SETTLED = `(async () => { for (let i = 0; i < 1200 && !(window.__world && window.T180Intro && document.querySelector('t180-world') && document.querySelector('t180-world').W); i++) await new Promise((r) => setTimeout(r, 100));
    const w = window.__world, el = document.querySelector('t180-world');
    await T180Intro.whole({ scanned: true, ready: w.ready, el }).catch(() => null);
    for (let i = 0; i < 600 && document.querySelector('.intro'); i++) await new Promise((r) => setTimeout(r, 100));
    const W = el.W; for (let i = 0; i < 600 && !(W.restDone && W.sharpDone); i++) await new Promise((r) => setTimeout(r, 100));
    await W.sharpDone; await W.restDone; await W.looksWarm;
    return { stub: !!w.stub, cars: W.cars, steps: W.steps, firstFrameMs: W.firstFrameMs, restMs: W.restMs, postNotes: W.postNotes }; })()`;
  await mark('open');
  const open = await ev(SETTLED);
  if (open.stub) throw new Error('the world is a stub: no measurement');
  await sleep(1500);
  await mark('open end');
  TR.open = await traceStop();
  const n = Number(process.env.CYCLE || 0) || await ev(`document.querySelector('t180-world').W.n`);
  const glide = async (key) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: key === 'ArrowRight' ? 39 : 37 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: key === 'ArrowRight' ? 39 : 37 });
    await ev(`(async () => { const W = document.querySelector('t180-world').W; await new Promise((r) => setTimeout(r, 100)); for (let i = 0; i < 100 && W.moving(); i++) await new Promise((r) => setTimeout(r, 50)); await new Promise((r) => setTimeout(r, 400)); return true; })()`);
  };
  const c0 = await ev(`document.querySelector('t180-world').W.chosen()`);
  await traceStart(); await ev("performance.mark('e-sync-cycle'), window.__tr.sync.cycle = performance.getEntriesByName('e-sync-cycle')[0].startTime, true");
  await mark('cycle');
  if (!process.env.SKIPCYCLE) { for (let k = 0; k < n; k++) await glide('ArrowRight');
  for (let k = 0; k < n; k++) await glide('ArrowLeft'); }
  const c1 = await ev(`document.querySelector('t180-world').W.chosen()`);
  await mark('cycle end');
  TR.cycle = await traceStop();
  await sleep(1000);
  // the Reflection Point: picked in Settings, Drive at once
  const tab = (t) => ev(`(document.querySelector('.tabs [data-tab="${t}"]').click(), true)`);
  await tab('settings'); await sleep(500);
  await traceStart(); await ev("performance.mark('e-sync-reflect'), window.__tr.sync.reflect = performance.getEntriesByName('e-sync-reflect')[0].startTime, true");
  await mark('reflect');
  await ev(`window.__home.setWorld('reflection'), true`);
  await sleep(100); await tab('drive');
  const refl = await ev(`(async () => { for (let i = 0; i < 1200 && !(document.querySelector('t180-world') && document.querySelector('t180-world').W && document.querySelector('t180-world').W.reflection); i++) await new Promise((r) => setTimeout(r, 100));
    const W = document.querySelector('t180-world').W, R = W.reflection; if (!R) return { none: true };
    if (${JSON.stringify(process.env.MODE || 'settled')} === 'early') { for (let i = 0; i < 600 && W.wholeMs === undefined; i++) await new Promise((r) => setTimeout(r, 50)); await W.drawnWhole; await new Promise((r) => setTimeout(r, +${JSON.stringify(process.env.EARLY_MS || '1500')})); }
    else for (let i = 0; i < 1800 && !(R.envs() === W.n && R.compiled() === W.n && !W.moving()); i++) await new Promise((r) => setTimeout(r, 100));
    return { envs: R.envs(), compiled: R.compiled(), n: W.n, steps: W.steps, world: window.__home.state.world }; })()`);
  if (process.env.MODE !== 'early') await sleep(1500);
  await mark('reflect end');
  TR.reflect = await traceStop();
  // E L361 switch: the Reflection Point's first SWITCHES, each to a car not yet shown (ArrowRight from the car it opened on), each to rest + 600 ms.
  // MIRROR's prime, attach, tick and feedbackStep are timed (T.fx: [name, start, ms]), and so are the theme's flight starts
  await ev(`(() => { const W = document.querySelector('t180-world').W, M = W.reflection.mir, T = window.__tr; T.fx = [];
    for (const k of ['prime', 'attach', 'tick', 'feedbackStep', 'feedback']) { const o = M[k]; if (typeof o !== 'function') continue;
      M[k] = function (...a) { const t = performance.now(); try { return o.apply(this, a); } finally { T.fx.push([k, t, performance.now() - t]); } }; }
    // three's node builds: each getForRender over 1 ms, with what it built for (types and the car slot only; no names)
    const el = document.querySelector('t180-world'), NO = el._renderer._nodes, S = W.reflection.S; T.nb = [];
    const owner = (o) => { const ch = []; for (let q = o; q; q = q.parent) { const k = S.findIndex((r) => r.holder === q || r.group === q); if (k >= 0) { ch.push('car' + k + (S[k].group === q ? 'group' : 'holder')); break; } ch.push(q.type); } return ch.slice(0, 6).join('<'); };
    const g = NO.getForRender.bind(NO); NO.getForRender = (ro, ...r) => { const had = NO.get(ro).nodeBuilderState !== undefined, t = performance.now(); const x = g(ro, ...r); const ms = performance.now() - t;
      if (ms > 1) T.nb.push([t, +ms.toFixed(1), ro.material.type + '_' + ro.material.id, owner(ro.object), had ? 'had' : 'new', ro.context && ro.context.id, (ro.lightsNode && ro.lightsNode.getCacheKey && ro.lightsNode.getCacheKey()) || 0]); return x; };
    return true; })()`);
  const SW = +(process.env.SWITCHES || 3), swState = [];
  await traceStart(); await ev("performance.mark('e-sync-switch'), window.__tr.sync.switch = performance.getEntriesByName('e-sync-switch')[0].startTime, true");
  await send('Profiler.enable'); await send('Profiler.setSamplingInterval', { interval: 200 }); await send('Profiler.start'); const prof0 = await ev('performance.now()');
  for (let k = 1; k <= SW; k++) {
    await mark('sw' + k);
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
    swState.push(await ev(`(async () => { const W = document.querySelector('t180-world').W, R = W.reflection; await new Promise((r) => setTimeout(r, 150));
      for (let i = 0; i < 200 && (W.moving() || R.flight() !== null); i++) await new Promise((r) => setTimeout(r, 50));
      await new Promise((r) => setTimeout(r, 600)); return { at: R.at(), envs: R.envs(), compiled: R.compiled() }; })()`));
    await mark('sw' + k + ' end');
  }
  const prof = (await send('Profiler.stop')).result.profile;
  TR.switch = await traceStop();
  // the main thread's busy runs over 20 ms (samples not idle, program or GC back to back), each with its hottest functions, inclusive and self
  const profRuns = (() => { const N = new Map(); for (const nd of prof.nodes) N.set(nd.id, nd); const par = new Map(); for (const nd of prof.nodes) for (const c of nd.children || []) par.set(c, nd.id);
    const nm = (nd) => { const f = nd.callFrame; return (f.functionName || '(anon)') + ' ' + (f.url ? f.url.replace(/^.*\//, '') + ':' + (f.lineNumber + 1) : ''); };
    const idle = (nd) => /^\((idle|program|root)\)$/.test(nd.callFrame.functionName);
    let t = prof.startTime; const S = prof.samples.map((id, i) => { t += prof.timeDeltas[i]; return [ (t - prof.startTime) / 1000 + prof0, id, (prof.timeDeltas[i + 1] || 200) / 1000 ]; });
    const runs = []; let cur = null;
    for (const x of S) { const busy = !idle(N.get(x[1])); if (busy) { if (!cur) cur = { t0: x[0], t1: x[0], s: [] }; cur.t1 = x[0] + x[2]; cur.s.push(x); } else if (cur && x[0] - cur.t1 > 2) { runs.push(cur); cur = null; } }
    if (cur) runs.push(cur);
    return runs.filter((r) => r.t1 - r.t0 > 20).map((r) => { const inc = {}, self = {};
      for (const [, id, dt] of r.s) { const nd = N.get(id); self[nm(nd)] = (self[nm(nd)] || 0) + dt; const seen = new Set(); for (let q = id; q !== undefined; q = par.get(q)) { const k = nm(N.get(q)); if (!seen.has(k)) { seen.add(k); inc[k] = (inc[k] || 0) + dt; } } }
      const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => [k, +v.toFixed(1)]);
      return { t0: r.t0, ms: +(r.t1 - r.t0).toFixed(1), inc: top(inc, 40), self: top(self, 10) }; }); })();
  const T = await ev(`window.__tr`); T.fx = T.fx || [];
  // LINGER=<ms>: Chrome kept open that long before it is closed, so its GPU cache writes the last pipelines built (a kill can come before they land)
  if (+process.env.LINGER > 0) await sleep(+process.env.LINGER);
  ws.close(); bws.close(); ch.kill(); srv.close(); await sleep(500); try { if (!process.env.PROFILE) fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* held */ }

  // ---- the frames, each with what happened in it ----
  const at = (name) => (T.marks.find((m) => m[0] === name) || [])[1];
  const fr = T.frames.map((f, k, a) => (k ? { t0: a[k - 1][0], t1: f[0], ms: +(f[0] - a[k - 1][0]).toFixed(1), env: f[1] > a[k - 1][1] && a[k - 1][1] >= 0 ? f[1] - a[k - 1][1] : 0, comp: f[2] > a[k - 1][2] && a[k - 1][2] >= 0 ? f[2] - a[k - 1][2] : 0, intro: f[3] } : null)).filter(Boolean);
  for (const f of fr) { f.pipeSync = 0; f.pipeSyncMs = 0; f.pipeAsync = 0; f.texMB = 0; f.texMs = 0; f.bufMB = 0; f.carMs = 0; f.texwMs = 0; f.rafMs = 0; f.longMs = 0; }
  let k = 0; const evs = T.ev.slice().sort((a, b) => a[0] - b[0]);
  for (const [t, kind, v, ms] of evs) {
    while (k < fr.length && fr[k].t1 <= t) k++; if (k >= fr.length) break; const f = fr[k]; if (t < f.t0) continue;
    if (kind === 'pipeSync') { f.pipeSync += v; f.pipeSyncMs += ms; } else if (kind === 'pipeAsync') f.pipeAsync += v; else if (kind === 'tex') { f.texMB += v / 1e6; f.texMs += ms; }
    else if (kind === 'buf') f.bufMB += v / 1e6; else if (kind === 'car') f.carMs += ms; else if (kind === 'texw') f.texwMs += ms; else if (kind === 'raf') f.rafMs += ms; else if (kind === 'long') f.longMs += ms;
  }
  const cause = (f) => { const c = [];
    if (f.env) c.push('env capture'); if (f.pipeSync) c.push(`shader compile (${f.pipeSync} pipeline${f.pipeSync > 1 ? 's' : ''} built at draw)`);
    if (f.texMB >= 1) c.push(`texture upload (${f.texMB.toFixed(1)} MB)`); if (f.carMs >= 8) c.push(`kn5 model built on the main thread (${f.carMs.toFixed(0)} ms)`);
    if (f.texwMs >= 8) c.push(`DDS made a texture on the main thread (${f.texwMs.toFixed(0)} ms)`); if (f.bufMB >= 1) c.push(`geometry upload (${f.bufMB.toFixed(1)} MB)`);
    if (!c.length) c.push(f.rafMs >= 16 ? `frame JS (${f.rafMs.toFixed(0)} ms in rAF)` : f.longMs >= 16 ? `other main-thread task (${f.longMs.toFixed(0)} ms)` : 'unattributed (GPU or compositor)');
    return c.join(' + '); };
  const gpuIn = {};   // per phase: [start, end, name] of every complete event, in page ms
  for (const ph of ['open', 'cycle', 'reflect', 'switch']) { const E = TR[ph] || [], m = E.find((e) => e.name === 'e-sync-' + ph); if (!m) { gpuIn[ph] = null; continue; }
    const off = m.ts / 1000 - T.sync[ph], gpuPid = new Set(E.filter((e) => e.ph === 'M' && e.name === 'process_name' && /GPU/i.test(e.args && e.args.name)).map((e) => e.pid));
    const open = new Map(), L = [];
    for (const e of E) { if (!gpuPid.has(e.pid)) continue;
      if (e.ph === 'X') L.push([e.ts / 1000 - off, (e.ts + (e.dur || 0)) / 1000 - off, e.name, e.tid]);
      else if (e.ph === 'B') open.set(e.tid + '|' + e.name, e.ts); else if (e.ph === 'E') { const k = e.tid + '|' + e.name, t = open.get(k); if (t !== undefined) { L.push([t / 1000 - off, e.ts / 1000 - off, e.name, e.tid]); open.delete(k); } } }
    // self intervals: per thread, sorted by start (longest first at a tie), each event's span minus its children's
    const byT = new Map(); for (const x of L) { if (!byT.has(x[3])) byT.set(x[3], []); byT.get(x[3]).push(x); }
    const selfL = [];
    for (const arr of byT.values()) { arr.sort((p, q) => p[0] - q[0] || (q[1] - q[0]) - (p[1] - p[0])); const st = [];
      const close = (upTo) => { while (st.length && st[st.length - 1].e <= upTo) { const top = st.pop(); if (top.e > top.c) selfL.push([top.c, top.e, top.n, top.tid]); if (st.length) st[st.length - 1].c = top.e; } };
      for (const [s0, e0, nm, tid] of arr) { close(s0); if (st.length) { const p = st[st.length - 1]; if (s0 > p.c) selfL.push([p.c, s0, p.n, p.tid]); p.c = Math.max(p.c, s0); } st.push({ s: s0, e: e0, n: nm, c: s0, tid }); }
      close(Infinity); }
    gpuIn[ph] = { L: selfL, events: E.length, gpuPids: gpuPid.size }; }
  const gpuTop = (ph, f) => { const G = gpuIn[ph]; if (!G) return null; const by = {};
    for (const [s, e, nm] of G.L) { const o = Math.min(e, f.t1) - Math.max(s, f.t0 - 50); if (o > 0.5) by[nm] = +((by[nm] || 0) + o).toFixed(1); }
    return Object.entries(by).filter(([nm]) => !/WaitForVSync/.test(nm)).sort((x, y) => y[1] - x[1]).slice(0, 8); };
  const phase = (a, b, ph) => {
    const F = fr.filter((f) => f.t0 >= a && f.t1 <= b), ms = F.map((f) => f.ms).sort((x, y) => x - y);
    const q = (p) => ms.length ? ms[Math.min(ms.length - 1, Math.floor(p * ms.length))] : null;
    const long = F.filter((f) => f.ms > 25).sort((x, y) => y.ms - x.ms);
    const byCause = {}; for (const f of long) { const c = cause(f).replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(); byCause[c] = byCause[c] || { frames: 0, ms: 0 }; byCause[c].frames++; byCause[c].ms = +(byCause[c].ms + f.ms).toFixed(1); }
    const k1 = F.findIndex((f, k) => k > 0 && F[k - 1].intro && !f.intro), afterIntro = k1 < 0 ? [] : F.slice(k1), introOffS = k1 < 0 ? null : +((F[k1].t0 - a) / 1000).toFixed(2);
    const aLong = afterIntro.filter((f) => f.ms > 25).sort((x, y) => y.ms - x.ms);
    return { introOffS, afterIntro: { frames: afterIntro.length, over25: aLong.length, over50: afterIntro.filter((f) => f.ms > 50).length, max: aLong.length ? aLong[0].ms : null, worst: aLong.slice(0, 5).map((f) => ({ atS: +((f.t0 - a) / 1000).toFixed(2), ms: f.ms, cause: cause(f), gpu: gpuTop(ph, f) })) }, frames: F.length, seconds: +((b - a) / 1000).toFixed(1), median: q(0.5), p95: q(0.95), p99: q(0.99), max: ms.length ? ms[ms.length - 1] : null,
      over25: long.length, over50: F.filter((f) => f.ms > 50).length, over100: F.filter((f) => f.ms > 100).length, longMsTotal: +long.reduce((s, f) => s + f.ms, 0).toFixed(1),
      pipeSyncTotal: F.reduce((s, f) => s + f.pipeSync, 0), texMBTotal: +F.reduce((s, f) => s + f.texMB, 0).toFixed(1), envTotal: F.reduce((s, f) => s + f.env, 0),
      byCause, worst: long.slice(0, 15).map((f) => ({ atS: +((f.t0 - a) / 1000).toFixed(2), ms: f.ms, intro: f.intro, cause: cause(f), gpu: gpuTop(ph, f), pipes: (T.syncWhat || []).filter((x) => x.t >= f.t0 - 2 && x.t <= f.t1).map((x) => x.label), steps: (T.steps || []).filter((x) => x[1] <= f.t1 && x[2] >= f.t0).map((x) => x[0]), fx: Object.entries((T.fx || []).filter((x) => x[1] < f.t1 && x[1] + x[2] > f.t0 - 2).reduce((o, x) => ((o[x[0]] = +((o[x[0]] || 0) + x[2]).toFixed(1)), o), {})), pipeSync: f.pipeSync, pipeSyncMs: +f.pipeSyncMs.toFixed(1), texMB: +f.texMB.toFixed(2), texMs: +f.texMs.toFixed(1), carMs: +f.carMs.toFixed(1), texwMs: +f.texwMs.toFixed(1), rafMs: +f.rafMs.toFixed(1), longMs: +f.longMs.toFixed(1), env: f.env, comp: f.comp })) };
  };
  const openPh = phase(0, at('open end'), 'open');
  const summary = { open2: openPh, tree: path.basename(tree), cars: n, carsLoaded: open.cars, cycleBack: c0 === c1, open: { firstFrameMs: open.firstFrameMs, restMs: open.restMs, postNotes: open.postNotes },
    cycle: phase(at('cycle'), at('cycle end'), 'cycle'), reflect: { state: { envs: refl.envs, compiled: refl.compiled, n: refl.n, world: refl.world }, ...phase(at('reflect'), at('reflect end'), 'reflect') }, traced: { open: gpuIn.open && gpuIn.open.events, cycle: gpuIn.cycle && gpuIn.cycle.events, reflect: gpuIn.reflect && gpuIn.reflect.events, gpuPids: gpuIn.cycle && gpuIn.cycle.gpuPids },
    errors: logs.length };
  summary.sw = []; for (let k = 1; k <= SW; k++) summary.sw.push({ state: swState[k - 1], ...phase(at('sw' + k), at('sw' + k + ' end'), 'switch'), runs: profRuns.filter((r) => r.t0 >= at('sw' + k) && r.t0 < at('sw' + k + ' end')).map((r) => ({ ...r, atS: +((r.t0 - at('sw' + k)) / 1000).toFixed(3) })), nb: (T.nb || []).filter((x) => x[0] >= at('sw' + k) && x[0] < at('sw' + k + ' end')).map((x) => [+((x[0] - at('sw' + k)) / 1000).toFixed(3), ...x.slice(1)]), fx: T.fx.filter((x) => x[1] >= at('sw' + k) && x[1] < at('sw' + k + ' end') && (x[2] > 3 || /prime|attach/.test(x[0]))).map((x) => [x[0], +((x[1] - at('sw' + k)) / 1000).toFixed(3), +x[2].toFixed(1)]) });
  const inPh = (name, nm2) => (T.syncWhat || []).filter((x) => x.t >= at(name) && x.t <= at(nm2)).map((x) => ({ ...x, atS: +((x.t - at(name)) / 1000).toFixed(2) }));
  fs.writeFileSync(out, JSON.stringify({ syncCycle: inPh('cycle', 'cycle end'), syncOpenAfterIntro: (T.syncWhat || []).filter((x) => x.t <= at('open end')), asyncAll: T.asyncWhat || [], shapes: T.shapes || [], syncAll: (T.syncWhat || []).map((x) => ({ t: x.t, label: x.label, fragLen: x.fragLen })), steps: T.steps, marks: T.marks, summary, logs: logs.slice(0, 20), reflectSteps: refl.steps }, null, 1));
  fs.writeFileSync(out.replace(/\.json$/, '.keys.json'), JSON.stringify({ keys: T.keys || [], marks: T.marks }));
  const line = (p) => `frames ${p.frames} median ${p.median} p95 ${p.p95} p99 ${p.p99} max ${p.max} | >25ms ${p.over25} >50ms ${p.over50} >100ms ${p.over100} (long total ${p.longMsTotal} ms) | sync pipelines ${p.pipeSyncTotal}, tex ${p.texMBTotal} MB, env ${p.envTotal}`;
  console.log(`cars ${n}, back where it began ${c0 === c1}, errors ${logs.length}`);
  console.log('OPEN    ' + line(openPh) + ` | intro off at ${openPh.introOffS} s; after it: >25ms ${openPh.afterIntro.over25}, >50ms ${openPh.afterIntro.over50}, max ${openPh.afterIntro.max}`); console.log('  by cause ' + JSON.stringify(openPh.byCause));
  console.log('CYCLE   ' + line(summary.cycle)); console.log('  by cause ' + JSON.stringify(summary.cycle.byCause));
  for (const [k, p] of summary.sw.entries()) { console.log(`SW${k + 1}     ` + line(p) + ` | car ${p.state && p.state.at} envs ${p.state && p.state.envs} compiled ${p.state && p.state.compiled}`); for (const r of p.runs.filter((r) => r.ms > 40 || r.self.some(([k]) => /^build /.test(k)))) console.log(`    RUN ${r.atS}s ${r.ms}ms self ${JSON.stringify(r.self.slice(0, 4))}`); console.log(`    FX ${JSON.stringify(p.fx).slice(0, 300)}`); console.log(`    NB ${p.nb.length}: ${JSON.stringify(p.nb.slice(0, 14))}`); for (const w of p.worst.slice(0, 3)) console.log(`    ${w.atS}s ${w.ms}ms ${w.cause} | fx ${JSON.stringify(w.fx)} | pipes ${JSON.stringify(w.pipes).slice(0, 160)} | raf ${w.rafMs} long ${w.longMs} | ${(w.gpu || []).slice(0, 3).map((x) => x[0].replace(/^.*::/, '') + ' ' + x[1]).join(', ')}`); }
  console.log('REFLECT ' + line(summary.reflect) + ` | intro off at ${summary.reflect.introOffS} s; after it: >25ms ${summary.reflect.afterIntro.over25}, >50ms ${summary.reflect.afterIntro.over50}, max ${summary.reflect.afterIntro.max}`); console.log('  by cause ' + JSON.stringify(summary.reflect.byCause));
})().catch((e) => { console.error('TRACE FAILED: ' + (e && e.stack || e)); process.exit(1); });
