// o_render.js (pane O, L279 "Added 06:53"; scratch): his track's COPY in the builder's OWN 3D preview, headless, by the page-test route
// (app/test/preview-lod-frame.test.js): the real app/index.html served from the tree, File ▸ Open with the native side stood in
// (list_tracks / open_track answer his copy), the shared launcher (app/test/soundrender.js launchChrome: --headless=new, --mute-audio),
// never focused, document.title 'zz-headless-test' first and kept.
//   THE ONE SERVED CHANGE: app/camera/cameras.js is served with `const rig = {` as `const rig = globalThis.__oRig = {` (checked: exactly
//   once), so a view can be placed with the rig's OWN free.lookFrom(eye, target). Nothing in the geometry, the edge worker or the drawing
//   is changed, and nothing is written to the tree.
// The poses are computed IN THE PAGE from the preview's own path ('t180:track-request'): station s, its pos, T and U, and R = T x U
// (the road's right on this frame). The apron is waited for: the HUD's "building the apron…" gone, and "apron not shown" absent.
//   node o_render.js <out dir> <label>=<tree> [<label>=<tree> ...] --views v1,v2,v3[,v4]   then pairs the first two labels per view
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const args = process.argv.slice(2), OUT = path.resolve(args[0]);
const li = args.indexOf('--look'), LOOK = li >= 0 ? args[li + 1] : '';   // a builder look (theme) by name, e.g. skyline; none: the default
const vi = args.indexOf('--views'), VIEWS = (vi >= 0 ? args[vi + 1] : 'v1,v2,v3').split(',');
const SHOWN = { '0442': '0.4.42 (2406936, released)', fix: 'fix (1293bee, l279-apron-low-side)' };   // the label drawn on each picture, by key
const TREES = args.slice(1).filter((a, i, A) => a.includes('=') && A[i - 1] !== '--views' && A[i - 1] !== '--look').map((a) => { const k = a.indexOf('='); const key = a.slice(0, k); if (!SHOWN[key]) throw new Error('tree key must be 0442 or fix: ' + key); return { label: SHOWN[key], tree: path.resolve(a.slice(k + 1)) }; });
const TRACK = fs.readFileSync(path.join(__dirname, 'apron_test_banking.t180track'), 'utf8');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// HIS GAME FIRST (the chair, L279 13:20Z): before each tree and each view, the tasklist; if AC, Content Manager, dz-world or his builder
// runs, stop at that safe point: close Chrome (the finally below), record it, and exit, which releases the heavy-run hold.
const GAME = /^(acs\.exe|AssettoCorsa\.exe|Content Manager\.exe|ContentManager\.exe|dz-world\.exe|t180-track-builder\.exe)$/i;
const gameRunning = () => { const out = require('child_process').execFileSync('tasklist', ['/FO', 'CSV', '/NH'], { encoding: 'utf8' }); return out.split(/\r?\n/).map((l) => (l.match(/^"([^"]+)"/) || [])[1]).filter((n) => n && GAME.test(n)); };
class StopForGame extends Error {}
const guard = (where) => { const g = gameRunning(); if (g.length) throw new StopForGame(`stopped for his game before ${where}: ${g.join(', ')}`); };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.cjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.css': 'text/css', '.svg': 'image/svg+xml', '.dds': 'application/octet-stream', '.wasm': 'application/wasm' };
// the views: station, and the pose from it (in page JS; q = sample at s, R its right, UP world up, w half the road)
const VIEW = {
  // poses in the ROAD's frame at the station: E the edge looked at (w across, along R or -R), U the road's normal, T along it
  v1: { name: 'the start straight, looking along the road into the bank', s: 0, pose: 'const E = add(q.pos, mul(R, -w)); eye = add(E, mul(R, -25), mul(q.U, 6), mul(q.T, -40)); target = add(at(150).pos, mul(at(150).R, 8));' },
  v2: { name: 'the high (left) side of the right-hand bank, from outside', s: 2000, pose: 'const E = add(q.pos, mul(R, -w)); eye = add(E, mul(R, -15), mul(q.U, 15), mul(q.T, -40)); target = add(at(2020).pos, mul(at(2020).R, -w));' },
  v3: { name: 'the low (right) side, from below and outside', s: 1750, pose: 'const E = add(q.pos, mul(R, w)); eye = add(E, mul(R, 15), mul(q.U, -10), mul(q.T, -40)); target = add(at(1770).pos, mul(at(1770).R, w));' },
  v4: { name: 'banked between 60° and 90° (here about 80°): the low side, from below and outside', s: 2750, pose: 'const E = add(q.pos, mul(R, w)); eye = add(E, mul(R, 15), mul(q.U, -10), mul(q.T, -40)); target = add(at(2770).pos, mul(at(2770).R, w));' },
};
async function renderTree({ label, tree }, launchChrome, chromePath) {
  const cam = fs.readFileSync(path.join(tree, 'app/camera/cameras.js'), 'utf8');
  if (cam.split('  const rig = {').length !== 2) throw new Error(label + ': the camera hook anchor is not there exactly once');
  const camServed = cam.replace('  const rig = {', '  const rig = globalThis.__oRig = {');
  const srv = http.createServer((q, s) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/app/camera/cameras.js') { s.writeHead(200, { 'content-type': 'text/javascript', 'cache-control': 'no-store' }); s.end(camServed); return; }
    const p = path.normalize(path.join(tree, u)); if (!p.startsWith(tree)) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(b); });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const { ch, dir, tgt } = await launchChrome(chromePath(), ['--hide-scrollbars', '--window-size=1600,1000'], 't180l279o-');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('devtools')); });
  let id = 0; const pend = new Map(), errors = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') errors.push(String(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text).slice(0, 300)); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true }); if (!d.result || d.result.exceptionDetails) throw new Error('page: ' + JSON.stringify(d.result ? d.result.exceptionDetails : d).slice(0, 500)); return d.result.result.value; };
  const out = { label, tree, errors, shots: [], titles: [], hud: {} };
  const stand = `document.title = 'zz-headless-test';
    new MutationObserver(() => { if (document.title !== 'zz-headless-test') document.title = 'zz-headless-test'; }).observe(document, { subtree: true, childList: true, characterData: true });
    const TXT = ${JSON.stringify(TRACK)};
    window.__TAURI__ = { core: { invoke: async (cmd) => { if (cmd === 'list_tracks') return ['eq-APRON TEST BANKING']; if (cmd === 'open_track') return TXT; return null; } }, event: { listen: () => Promise.resolve(() => {}) } };
    window.__tracks = 0; document.addEventListener('t180:track', () => { window.__tracks++; });`;
  try {
    await send('Runtime.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${base}/app/lib/cjs.js` }); await sleep(400);
    await ev(`localStorage.clear(); localStorage.setItem('t180.guide.done', '1'); ${LOOK ? `localStorage.setItem('t180.settings.theme', ${JSON.stringify(JSON.stringify(LOOK))});` : ''} return true;`);
    await send('Page.addScriptToEvaluateOnNewDocument', { source: stand });
    await send('Page.navigate', { url: `${base}/app/index.html` });
    for (let i = 0; i < 200; i++) { await sleep(200); try { if (await ev("return !!document.getElementById('open') && document.querySelectorAll('#stage canvas').length >= 2;")) break; } catch (e) { /* loading */ } }
    await sleep(1500);
    out.titles.push(await ev("document.title = 'zz-headless-test'; const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Skip'); if (b && b.offsetParent) b.click(); return document.title;"));
    await ev("const m = document.getElementById('m-file'); if (m && !m.open) m.open = true; const h = document.getElementById('open'); (h.querySelector('button, .menu-head') || h).click(); await new Promise((r) => setTimeout(r, 500)); return true;");
    const row = await ev("const r = [...document.querySelectorAll('#open .menu-row')].find((x) => x.textContent.trim() === 'APRON TEST BANKING'); if (!r) return false; r.click(); return true;");
    if (!row) throw new Error(label + ': the Open list has no APRON TEST BANKING');
    for (let i = 0; i < 300 && !(await ev('return window.__tracks;')); i++) await sleep(200);
    await ev("const c = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === '✕' && x.closest('.guide, #guide, [class*=guide]')); if (c) c.click(); const k = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Skip'); if (k && k.offsetParent) k.click(); return true;");
    const hudText = "const h = [...document.querySelectorAll('#stage *')].find((e) => e.children.length === 0 && / view · /.test(e.textContent || '')); return h ? h.textContent : '';";
    // the edge job waits up to 10 s for the page's texture set before it starts (app/preview/index.js EDGE_SET_WAIT_MS), so: at least 15 s, then
    // until the HUD has said nothing about building for 3 s running, at most 180 s; and whether it ever said so is kept
    let calm = 0, sawBuilding = false; const t0 = Date.now();
    for (; Date.now() - t0 < 180000 && (calm < 3 || Date.now() - t0 < 15000); ) { await sleep(1000); const t = await ev(hudText); const b = /building the (apron|road)/.test(t); if (b) sawBuilding = true; calm = b ? 0 : calm + 1; }
    out.hud.sawBuilding = sawBuilding;
    out.hud.afterOpen = await ev(hudText); out.hud.waitedS = Math.round((Date.now() - t0) / 1000);
    await ev("document.dispatchEvent(new CustomEvent('t180-camera', { detail: { mode: 'free' } })); await new Promise((r) => setTimeout(r, 600)); return true;");
    for (const v of VIEWS.filter((x) => !(x === 'v4' && label.startsWith('0.4.42')))) {
      const V = VIEW[v];
      guard(`${label} ${v}`);
      const ok = await ev(`let tr = null; document.dispatchEvent(new CustomEvent('t180:track-request', { detail: { reply: (x) => { tr = x; } } }));
        const S = tr.path.samples, UP = [0, 1, 0], w = 15.5;
        const add = (...a) => a.reduce((p, c) => [p[0] + c[0], p[1] + c[1], p[2] + c[2]]), mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
        const norm = (a) => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
        const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const at = (s) => { let b = S[0]; for (const x of S) if (Math.abs(x.s - s) < Math.abs(b.s - s)) b = x; const T = [...b.T], U = [...b.U]; return { s: b.s, pos: [...b.pos], T, U, R: cross(T, U) }; };   // the samples are views: pos, T and U are getters, so a spread would drop them
        const q = at(${V.s}), R = q.R; let eye, target; ${V.pose}
        document.dispatchEvent(new CustomEvent('t180-camera-focus', { detail: { s: ${V.s} } }));
        const ok = window.__oRig && window.__oRig.free.lookFrom(eye, target);
        await new Promise((r) => setTimeout(r, 2500));
        const bank = Math.asin(Math.max(-1, Math.min(1, R[1]))) * 180 / Math.PI;
        let lab = document.getElementById('o-label'); if (!lab) { lab = document.createElement('div'); lab.id = 'o-label'; document.body.appendChild(lab); }
        lab.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:99999;padding:10px 14px;background:rgba(0,0,0,.78);color:#fff;font:600 22px/1.3 Segoe UI,Arial,sans-serif;border:2px solid ' + ${JSON.stringify(label.startsWith('0.4.42') ? '#e0a030' : '#40c080')} + ';border-radius:6px;pointer-events:none';
        lab.innerHTML = ${JSON.stringify(label)} + '<br><span style="font-weight:400;font-size:16px">' + ${JSON.stringify(V.name)} + ' · s ≈ ${V.s} m · bank to level ' + bank.toFixed(0) + '° · his track (a copy)</span>';
        let vw = null; document.dispatchEvent(new CustomEvent('t180:view', { detail: { reply: (x) => { vw = x; } } }));
        const r1 = (v) => v ? v.map((x) => +x.toFixed(1)) : null;
        return { ok: !!ok, bank: +bank.toFixed(1), asked: { eye: r1(eye), target: r1(target) }, shown: vw && vw.pose ? { eye: r1(vw.pose.eye), target: r1(vw.pose.target) } : null, mode: vw && vw.mode, head: vw && vw.head ? r1(vw.head.pos) : null, lastSample: r1([...S[S.length - 1].pos]) };`);
      await sleep(800);
      const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
      const file = `${v}_${label.startsWith('0.4.42') ? '0442' : 'fix'}.jpg`;
      fs.writeFileSync(path.join(OUT, file), Buffer.from(r.result.data, 'base64'));
      out.shots.push({ view: v, file, ...ok, hud: await ev(hudText) });
    }
    out.titles.push(await ev('return document.title;'));
  } finally { try { ws.close(); } catch (e) { /* */ } ch.kill(); srv.close(); await sleep(400); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* Chrome may hold it */ } }
  return out;
}
async function pair(launchChrome, chromePath, labels) {
  // the pair page is served by this server too: a data: page may not load pictures from 127.0.0.1 (the first pairs came out empty)
  const pages = {};
  const srv = http.createServer((q, s) => { const u = path.basename(decodeURIComponent(q.url.split('?')[0])); if (pages[u]) { s.writeHead(200, { 'content-type': 'text/html' }); s.end(pages[u]); return; } const p = path.join(OUT, u); fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': 'image/jpeg' }); s.end(b); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const { ch, dir, tgt } = await launchChrome(chromePath(), ['--hide-scrollbars'], 't180l279op-');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const made = [];
  try {
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 3220, height: 1020, deviceScaleFactor: 1, mobile: false });
    for (const v of VIEWS) {
      const a = `${v}_0442.jpg`, b = `${v}_fix.jpg`;
      const have = (f) => fs.existsSync(path.join(OUT, f));
      if (!have(a) || !have(b)) continue;   // a view of one tree alone (v4: the fix's) is not paired
      const cells = [have(a) ? `<img src="${base}/${a}">` : `<div class="none">0.4.42 (2406936)<br>not rendered: this view is the fix's alone</div>`, have(b) ? `<img src="${base}/${b}">` : ''];
      const html = `<!doctype html><title>zz-headless-test</title><style>body{margin:0;background:#111;display:flex;gap:20px;padding:10px}img{width:1600px;height:1000px;display:block}.none{width:1600px;height:1000px;color:#aaa;font:24px Segoe UI,Arial;display:flex;align-items:center;justify-content:center;text-align:center;border:2px dashed #444}</style>${cells.join('')}`;
      pages[`pair_${v}.html`] = html; await send('Page.navigate', { url: `${base}/pair_${v}.html` });
      await sleep(1500);
      const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
      const f = `pair_${v}_0442_vs_fix.jpg`; fs.writeFileSync(path.join(OUT, f), Buffer.from(r.result.data, 'base64')); made.push(f);
    }
  } finally { try { ws.close(); } catch (e) { /* */ } ch.kill(); srv.close(); await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* */ } }
  return made;
}
(async () => {
  const { chromePath, launchChrome } = require(path.join(TREES[0].tree, 'app/test/soundrender.js'));
  const runs = [];
  for (const t of TREES) { guard(t.label); runs.push(await renderTree(t, launchChrome, chromePath)); }
  const pairs = await pair(launchChrome, chromePath);
  const res = { at: new Date().toISOString(), runs, pairs };
  fs.writeFileSync(path.join(OUT, 'render_run.json'), JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res, null, 1));
})().catch((e) => { if (e instanceof StopForGame) { fs.writeFileSync(path.join(OUT, 'stopped_for_his_game.txt'), new Date().toISOString() + ' ' + e.message + '\n'); console.error(e.message); process.exit(3); } console.error('FAILED', e && e.stack || e); process.exit(1); });
