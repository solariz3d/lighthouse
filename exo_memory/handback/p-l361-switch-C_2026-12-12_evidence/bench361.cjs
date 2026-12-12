// C L361: what keeps ~39 MiB per World switch? MEASURE ONLY. Rebuilt on D from L360/L354's recorded method (their bench is on L only).
//   node bench361.cjs <tree> <row> <switches> <out.json>
// Rows (each a fresh headless Chrome on the REAL hub page, demo's answers but home_scan's cars, world_car and world_read served from his
// installed T-180 cars, READ ONLY, by this bench's own server; 7 cars, the first by id, as L had 7):
//   D0  the switch made on Settings, Drive opened at once (the intro covers the rest of the load), Racing FX on   (L's row, as best known)
//   a   as D0, Racing FX OFF (the intro is one still frame)                                                         (the order's (a))
//   a0  the switch made on Settings, Drive opened only after the whole load is done: coverSwitch finds nothing running, NO intro
//   b   the switch made FROM DRIVE (the world loads shown, the intro covers it)                                    (the order's (b))
// A reading: the median of 3 one-second samples of the Chrome GPU process's dedicated GPU memory (Windows "GPU Process Memory", that pid),
// nvidia-smi's card figure beside it, and the page's JS heap. The residue after switch k = its after-GC reading minus the first world's after-GC one.
// Differences from L's bench, said in the hand-back: world_read ignores maxSide (no shrink_dds in node), so small skins cross full size; the cars
// are D's; a second world id ('reflection') is listed as built so a switch can be made: world.js draws every id as the Showroom on this
// tree, so a switch is the real dispose-and-reopen path between two ids that draw the same world (L's rows: "to the second id, drawn as the Showroom"). Car ids and names are never written to the output (counts only).
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [treeArg, row, nArg, out] = process.argv.slice(2);
if (!treeArg || !['D0', 'a', 'a0', 'b'].includes(row) || !(Number(nArg) > 0) || !out) { console.error('usage: node bench361.cjs <tree> <D0|a|a0|b> <switches> <out.json>'); process.exit(2); }
const tree = path.resolve(treeArg), N = Number(nArg);
const AC = '<AC folder>', CARS = path.join(AC, 'content', 'cars');
const { chromePath, launchChrome } = require(path.join(tree, 'app/test/soundrender.js'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.jpg': 'image/jpeg' };
const PICT = ['.dds', '.png', '.jpg', '.jpeg'];
const sleep = (t) => new Promise((r) => setTimeout(r, t));
const ps = (cmd) => execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', cmd], { encoding: 'utf8', windowsHide: true, timeout: 60000 }).trim();

// ---- his cars, read only ----
const isT180 = (id) => {
  if (id.toLowerCase().includes('t180')) return true;
  try { const j = JSON.parse(fs.readFileSync(path.join(CARS, id, 'ui', 'ui_car.json'), 'utf8').replace(/^\uFEFF/, ''));
    const n = String(j.name || '').toLowerCase(); return n.includes('t-180') || n.includes('t180') || (Array.isArray(j.tags) && j.tags.some((t) => ['t180', 't-180'].includes(String(t).trim().toLowerCase()))); } catch (e) { return false; }
};
const ids = fs.readdirSync(CARS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).filter(isT180).sort((x, y) => x.toLowerCase().localeCompare(y.toLowerCase())).slice(0, 7);
if (ids.length !== 7) throw new Error(`expected 7 T-180 cars, found ${ids.length}`);
const subDirs = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort((x, y) => x.toLowerCase().localeCompare(y.toLowerCase())); } catch (e) { return []; } };
const cars = ids.map((id) => ({ id, path: path.join(CARS, id), name: id, brand: 'T-180', skins: subDirs(path.join(CARS, id, 'skins')).map((s) => ({ id: s, name: s, preview: null, livery: null })), matched: ['id'] }));
const carOf = (p) => { const r = path.relative(CARS, path.resolve(p)); if (r.startsWith('..') || path.isAbsolute(r)) return null; const parts = r.split(path.sep); return ids.includes(parts[0]) ? parts : null; };
function carFiles(p) {
  const parts = carOf(p); if (!parts || parts.length !== 1) throw new Error('refused: not one of the bench cars');
  const dir = path.join(CARS, parts[0]);
  const kn5 = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.kn5') && f.toLowerCase() !== 'collider.kn5').sort();
  if (kn5.length !== 1) throw new Error(`${kn5.length} car kn5 files`);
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

// ---- the GPU process and the card ----
const gpuPid = (chromePid) => Number(ps(`(Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.CommandLine -like '*--type=gpu-process*' -and $_.ParentProcessId -eq ${chromePid} } | Select-Object -First 1 -ExpandProperty ProcessId)`));
function procMiB(pid) {
  const s = ps(`$r = Get-Counter -Counter '\\GPU Process Memory(pid_${pid}_*)\\Dedicated Usage' -SampleInterval 1 -MaxSamples 3 -ErrorAction Stop; ($r | ForEach-Object { ($_.CounterSamples | Measure-Object CookedValue -Sum).Sum }) -join ','`);
  const v = s.split(',').map(Number).sort((x, y) => x - y);
  if (v.length !== 3 || v.some((x) => !Number.isFinite(x))) throw new Error('GPU counter read failed');
  return +(v[1] / 1048576).toFixed(1);
}
const card = () => { const [mem, gpu] = execFileSync('nvidia-smi', ['--query-gpu=memory.used,utilization.gpu', '--format=csv,noheader,nounits'], { encoding: 'utf8', windowsHide: true }).trim().split(',').map((x) => Number(x.trim())); return { mem, gpu }; };
const acsRunning = () => /acs\.exe/i.test(execFileSync('tasklist', ['/FI', 'IMAGENAME eq acs.exe', '/NH'], { encoding: 'utf8', windowsHide: true }));

(async () => {
  if (acsRunning()) throw new Error('his game is running: no measurement');
  // idle gate: the card quiet (utilisation under 15 %) on 3 reads in a row, at most 5 minutes
  let quiet = 0, gate = null; const t0 = Date.now();
  while (quiet < 3) { gate = card(); quiet = gate.gpu < 15 ? quiet + 1 : 0; if (Date.now() - t0 > 300000) throw new Error(`the card never went quiet (${gate.gpu} %)`); await sleep(2000); }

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
  const { ch, dir, tgt } = await launchChrome(chromePath(), ['--hide-scrollbars', '--window-size=1707,1040', '--force-device-scale-factor=1.5', '--enable-unsafe-webgpu'], 't180sw-');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(), logs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
    if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning')) logs.push(d.params.args.map((a) => a.value || a.description).join(' ').slice(0, 200));
    if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + String(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text).slice(0, 200)); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error('page: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 400)); return r.result.result.value; };
  await send('Runtime.enable'); await send('Page.enable'); await send('HeapProfiler.enable');
  const pid = gpuPid(ch.pid); if (!(pid > 0)) throw new Error('no GPU process found');
  const rows = [], heap = async () => +(((await send('Runtime.getHeapUsage')).result.usedSize) / 1048576).toFixed(1);
  const read = async (at) => { const c = card(); const r = { at, procMiB: procMiB(pid), cardMiB: c.mem, heapMiB: await heap() }; rows.push(r); console.log(JSON.stringify(r)); return r; };
  const gc = async () => { await send('HeapProfiler.collectGarbage'); await sleep(1500); await send('HeapProfiler.collectGarbage'); await sleep(1500); };
  rows.push({ at: 'idle gate', gate });
  await read('browser, blank page');

  // the page's demo invoke, with home_scan's cars and the world's two reads answered by this bench; every .intro element counted once
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    { let tw; Object.defineProperty(window, 'T180World', { configurable: true, get: () => tw, set: (v) => { tw = v; if (v && Array.isArray(v.worlds) && !v.worlds.includes('reflection')) { v.worlds = [...v.worlds, 'reflection']; const c = v.create; v.create = (slot, o = {}) => c(slot, o.world === 'reflection' ? { ...o, world: 'og' } : o); } } }); }
    window.__intros = 0; { const seen = new WeakSet(); new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue; const all = [n.matches('.intro') ? n : null, ...n.querySelectorAll('.intro')].filter(Boolean);
      for (const e of all) if (!seen.has(e)) { seen.add(e); window.__intros++; } } }).observe(document, { childList: true, subtree: true }); }
    { let real; Object.defineProperty(window, 'T180HomeDemo', { configurable: true, get: () => real, set: (f) => { real = function (sc) { const d = f(sc); const inv = d.invoke.bind(d);
      d.invoke = async (cmd, args) => {
        if (cmd === 'home_scan') { const base = await inv(cmd, args); const b = await (await fetch('/__bench/cars')).json(); return { ...base, ac_root: b.ac_root, cars: b.cars }; }
        if (cmd === 'world_car') { const r = await fetch('/__bench/car?path=' + encodeURIComponent(args.path)); if (!r.ok) throw new Error(await r.text()); return r.json(); }
        if (cmd === 'world_read') { const r = await fetch('/__bench/read?path=' + encodeURIComponent(args.path)); if (!r.ok) throw new Error(await r.text()); return r.arrayBuffer(); }
        return inv(cmd, args); };
      return d; }; } }); }` });
  await send('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/app/home/index.html?demo=ok#drive` });
  const LOADED = `(async () => { for (let i = 0; i < 600 && !(window.__world && window.T180Intro); i++) await new Promise((r) => setTimeout(r, 100));
    const w = window.__world, el = document.querySelector('t180-world');
    await T180Intro.whole({ scanned: true, ready: w.ready, el }).catch(() => null);
    for (let i = 0; i < 600 && document.querySelector('.intro'); i++) await new Promise((r) => setTimeout(r, 100));
    return { stub: !!w.stub, intros: window.__intros, introOn: !!document.querySelector('.intro'), placeholder: document.querySelector('#drive-world, [data-placeholder]') ? (document.querySelector('[data-placeholder]') || {}).dataset?.placeholder : null }; })()`;
  const first = await ev(LOADED); await sleep(1500);
  if (row === 'a') await ev(`window.__home.setFx(false), true`);
  const fxOn = await ev(`window.__home.fxOn(false)`);
  const worldsList = await ev(`(() => { const w = typeof window.__home.worlds === 'function' ? window.__home.worlds() : window.__home.worlds; return (w || []).filter((x) => x.built !== false).map((x) => x.id); })()`);
  const start = await ev(`window.__home.state.world`);
  const other = worldsList.find((x) => x !== start);
  if (!other) throw new Error(`no second built world: ${JSON.stringify(worldsList)}`);
  rows.push({ at: 'setup', row, fxOn, worlds: worldsList.length, start, other, first });
  await read('one world (the open)'); await gc(); await read('one world, a garbage collection later');
  const tab = (t) => ev(`(document.querySelector('.tabs [data-tab="${t}"]').click(), true)`);
  for (let k = 1; k <= N; k++) {
    const to = k % 2 ? other : start, before = await ev('window.__intros');
    if (row === 'b') { await ev(`window.__home.setWorld(${JSON.stringify(to)}), true`); }
    else {
      await tab('settings'); await sleep(300);
      await ev(`window.__home.setWorld(${JSON.stringify(to)}), true`);
      if (row === 'a0') { await ev(`(async () => { const w = window.__world, el = document.querySelector('t180-world'); await T180Intro.whole({ scanned: true, ready: w.ready, el }).catch(() => null); await new Promise((r) => setTimeout(r, 1000)); return true; })()`); }
      else await sleep(100);
      await tab('drive');
    }
    const st = await ev(LOADED); await sleep(1500);
    const intros = st.intros - before;
    const placed = await ev(`(() => { const w = window.__world; return !!(w && !w.stub && document.querySelector('t180-world')); })()`);
    if (!placed) throw new Error(`switch ${k}: no world is in the slot (a failed load is not a measurement)`);
    rows.push({ at: `switch ${k} state`, to, intros, worldNow: await ev('window.__home.state.world') });
    await read(`after switch ${k}`); await gc(); await read(`after switch ${k}, a garbage collection later`);
  }
  await send('Page.navigate', { url: 'about:blank' }); await sleep(3000); await read('the page gone (about:blank)');
  const base = rows.find((r) => r.at === 'one world, a garbage collection later').procMiB;
  const res = rows.filter((r) => /^after switch \d+, a garbage/.test(r.at)).map((r) => +(r.procMiB - base).toFixed(1));
  const introsPer = rows.filter((r) => /state$/.test(r.at)).map((r) => r.intros);
  // least squares of the residue on the switch number, over every switch (the readings bounce by tens of MiB)
  const ks = res.map((_, i) => i + 1), mk = ks.reduce((x, y) => x + y, 0) / ks.length, mr = res.reduce((x, y) => x + y, 0) / res.length;
  const slope = res.length > 1 ? +(ks.reduce((t, k, i) => t + (k - mk) * (res[i] - mr), 0) / ks.reduce((t, k) => t + (k - mk) ** 2, 0)).toFixed(1) : null;
  const summary = { row, switches: N, oneWorldMiB: +(base - rows.find((r) => r.at === 'browser, blank page').procMiB).toFixed(1), residueMiB: res, perSwitchMiB: slope, introsPerSwitch: introsPer, fxOn, logs: logs.length };
  fs.writeFileSync(out, JSON.stringify({ label: `l361-${row}`, tree: path.basename(tree), summary, rows, logs: logs.slice(0, 20) }, null, 1));
  console.log('SUMMARY ' + JSON.stringify(summary));
  ws.close(); ch.kill(); srv.close(); await sleep(500); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* held */ }
})().catch((e) => { console.error('BENCH FAILED: ' + (e && e.stack || e)); process.exit(1); });
