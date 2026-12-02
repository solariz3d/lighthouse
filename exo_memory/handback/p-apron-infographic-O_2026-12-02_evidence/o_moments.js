// o_moments.js (pane O, apron infographic; scratch): replay moments drawn on the builder's OWN 3D view. His track's copy is opened in the real
// app/index.html, headless (the shared launcher: --mute-audio, never focused, title zz-headless-test first and held), the native side stood in,
// the apron waited for; the look is Skyline. The one served change, as at L279: app/camera/cameras.js with `const rig = {` as
// `const rig = globalThis.__oRig = {`, so the view is placed by the rig's own free.lookFrom.
// Per moment (pane C's wheelpos.json: the four wheel centres at a frame, in the builder's own world, checked by o_framecheck.js):
//   the camera behind the car and outside the side its wheels crossed, looking at those wheels; the builder's HUD and labels hidden; the four
//   wheel centres projected through the preview's own pose (t180:view) with the preview's own camera maths (app/camera/math.js: vertical fov,
//   lookAt), drawn as dots (accent: over the apron), the car's footprint joined; the shot clipped to the 3D canvas.
// Exits 3 without rendering if his game or builder runs.   usage: node o_moments.js <tree> <track> <wheelpos.json> <out dir> H3:460 L2:632
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const GAME = /^(acs\.exe|AssettoCorsa\.exe|Content Manager\.exe|ContentManager\.exe|dz-world\.exe|t180-track-builder\.exe)$/i;
const gameRunning = () => require('child_process').execFileSync('tasklist', ['/FO', 'CSV', '/NH'], { encoding: 'utf8' }).split(/\r?\n/).map((l) => (l.match(/^"([^"]+)"/) || [])[1]).filter((n) => n && GAME.test(n));
const [TREE0, TRACKF, WPF, OUT, ...PICKS] = process.argv.slice(2), TREE = path.resolve(TREE0);
const TRACK = fs.readFileSync(TRACKF, 'utf8'), WP = JSON.parse(fs.readFileSync(WPF, 'utf8'));
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.cjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.css': 'text/css', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const moments = PICKS.map((p) => { const [c, fr] = p.split(':'); const m = WP.find((x) => x.crossing === c); const f = ['lowest', 'furthest'].map((k) => m[k]).find((x) => x && String(x.frame) === fr);
  if (!f) throw new Error('no frame ' + p); return { crossing: c, side: m.side, ...f }; });
(async () => {
  const g0 = gameRunning(); if (g0.length) { console.error('stopped for his game: ' + g0.join(', ')); process.exit(3); }
  const { chromePath, launchChrome } = require(path.join(TREE, 'app/test/soundrender.js'));
  const cam = fs.readFileSync(path.join(TREE, 'app/camera/cameras.js'), 'utf8');
  if (cam.split('  const rig = {').length !== 2) throw new Error('the camera hook anchor is not there exactly once');
  const camServed = cam.replace('  const rig = {', '  const rig = globalThis.__oRig = {');
  const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/app/camera/cameras.js') { s.writeHead(200, { 'content-type': 'text/javascript', 'cache-control': 'no-store' }); s.end(camServed); return; }
    const p = path.normalize(path.join(TREE, u)); if (!p.startsWith(TREE)) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(b); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`;
  const { ch, dir, tgt } = await launchChrome(chromePath(), ['--hide-scrollbars', '--window-size=1600,1000'], 't180moments-');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('devtools')); });
  let id = 0; const pend = new Map(), errors = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') errors.push(String(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text).slice(0, 300)); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true }); if (!d.result || d.result.exceptionDetails) throw new Error('page: ' + JSON.stringify(d.result ? d.result.exceptionDetails : d).slice(0, 500)); return d.result.result.value; };
  const out = { errors, shots: [], titles: [] };
  const stand = `document.title = 'zz-headless-test';
    new MutationObserver(() => { if (document.title !== 'zz-headless-test') document.title = 'zz-headless-test'; }).observe(document, { subtree: true, childList: true, characterData: true });
    const TXT = ${JSON.stringify(TRACK)};
    window.__TAURI__ = { core: { invoke: async (cmd) => { if (cmd === 'list_tracks') return ['eq-APRON TEST BANKING']; if (cmd === 'open_track') return TXT; return null; } }, event: { listen: () => Promise.resolve(() => {}) } };
    window.__tracks = 0; document.addEventListener('t180:track', () => { window.__tracks++; });`;
  try {
    await send('Runtime.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${base}/app/lib/cjs.js` }); await sleep(400);
    await ev(`localStorage.clear(); localStorage.setItem('t180.guide.done', '1'); localStorage.setItem('t180.settings.theme', '"skyline"'); return true;`);
    await send('Page.addScriptToEvaluateOnNewDocument', { source: stand });
    await send('Page.navigate', { url: `${base}/app/index.html` });
    for (let i = 0; i < 200; i++) { await sleep(200); try { if (await ev("return !!document.getElementById('open') && document.querySelectorAll('#stage canvas').length >= 2;")) break; } catch (e) { /* loading */ } }
    await sleep(1500);
    out.titles.push(await ev("document.title = 'zz-headless-test'; const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Skip'); if (b && b.offsetParent) b.click(); return document.title;"));
    await ev("const m = document.getElementById('m-file'); if (m && !m.open) m.open = true; const h = document.getElementById('open'); (h.querySelector('button, .menu-head') || h).click(); await new Promise((r) => setTimeout(r, 500)); const r = [...document.querySelectorAll('#open .menu-row')].find((x) => x.textContent.trim() === 'APRON TEST BANKING'); r.click(); return true;");
    for (let i = 0; i < 300 && !(await ev('return window.__tracks;')); i++) await sleep(200);
    const hudText = "const h = [...document.querySelectorAll('#stage *')].find((e) => e.children.length === 0 && / view · /.test(e.textContent || '')); return h ? h.textContent : '';";
    let calm = 0, saw = false; const t0 = Date.now();
    for (; Date.now() - t0 < 180000 && (calm < 3 || Date.now() - t0 < 15000); ) { await sleep(1000); const t = await ev(hudText); const b = /building the (apron|road)/.test(t); if (b) saw = true; calm = b ? 0 : calm + 1; }
    out.apronWait = { sawBuilding: saw, waitedS: Math.round((Date.now() - t0) / 1000) };
    await ev("document.dispatchEvent(new CustomEvent('t180-camera', { detail: { mode: 'free' } })); await new Promise((r) => setTimeout(r, 600)); return true;");
    for (const m of moments) {
      const g = gameRunning(); if (g.length) { out.stoppedForGame = g; break; }
      const ok = await ev(`const M = ${JSON.stringify(m)};
        let tr = null; document.dispatchEvent(new CustomEvent('t180:track-request', { detail: { reply: (x) => { tr = x; } } }));
        const S = tr.path.samples; const add = (...a) => a.reduce((p, c) => [p[0] + c[0], p[1] + c[1], p[2] + c[2]]), mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
        const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const W = M.wheels, C = mul(add(W.FL, W.FR, W.RL, W.RR), 0.25);
        let q = S[0], bd = Infinity; for (const x of S) { const p = x.pos, d = (p[0] - C[0]) ** 2 + (p[1] - C[1]) ** 2 + (p[2] - C[2]) ** 2; if (d < bd) { bd = d; q = x; } }
        const T = [...q.T], U = [...q.U], R = cross(T, U), out = M.side === 'high' ? mul(R, -1) : R;   // the crossed side: left is high here
        const over = M.overApron.map((k) => W[k]), aim = mul(over.reduce((a, b) => add(a, b), [0, 0, 0]), 1 / over.length);
        const eye = add(C, mul(T, -7), mul(U, 4), mul(out, 1.5)), target = add(aim, mul(T, 4), mul(out, 1));   // above and behind the car on the road's own up, a little toward the crossed side
        document.dispatchEvent(new CustomEvent('t180-camera-focus', { detail: { s: q.s } }));
        const ok = window.__oRig.free.lookFrom(eye, target);
        await new Promise((r) => setTimeout(r, 2500));
        // hide the builder's own words over the view: every child of #stage but the WebGL canvas
        const cvs = [...document.querySelectorAll('#stage canvas')].sort((p, q) => q.clientWidth * q.clientHeight - p.clientWidth * p.clientHeight); let gl = null; for (const c of cvs) { let x = null; try { x = c.getContext('webgl2') || c.getContext('webgl'); } catch (e) { /* 2D */ } if (x) { gl = c; break; } } if (!gl) gl = cvs[0];   // the 3D canvas holds a webgl2 context, so getContext('webgl') alone returns null
        for (const e of document.querySelectorAll('#stage *')) if (e !== gl && !e.contains(gl)) e.style.visibility = 'hidden';
        let vw = null; document.dispatchEvent(new CustomEvent('t180:view', { detail: { reply: (x) => { vw = x; } } }));
        const P = vw.pose, cw = gl.clientWidth, chh = gl.clientHeight, asp = cw / chh;
        // the preview's own maths (app/camera/math.js): view = lookAt(eye, target, up), projection = perspective(fov vertical)
        const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
        const zf = unit(sub(P.eye, P.target)), xr = unit(cross(P.up, zf)), yu = cross(zf, xr), f = 1 / Math.tan(P.fov / 2);
        const proj = (v) => { const d = sub(v, P.eye), cx = dot(d, xr), cy = dot(d, yu), cz = dot(d, zf); return [(f / asp * cx / -cz + 1) / 2 * cw, (1 - f * cy / -cz) / 2 * chh]; };
        const r0 = gl.getBoundingClientRect(), lp = document.getElementById('left'), lx = lp ? Math.max(r0.left, lp.getBoundingClientRect().right) : r0.left;
        const r = { left: lx, top: r0.top, width: r0.right - lx, height: r0.height };   // the visible 3D view: the left panel lies over the canvas
        const pts = Object.fromEntries(['FL', 'FR', 'RR', 'RL'].map((k) => [k, proj(W[k])]));
        const svgNS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(svgNS, 'svg');
        sv.setAttribute('style', 'position:fixed;left:' + r0.left + 'px;top:' + r0.top + 'px;width:' + cw + 'px;height:' + chh + 'px;z-index:99999;pointer-events:none');
        sv.setAttribute('viewBox', '0 0 ' + cw + ' ' + chh);
        const poly = document.createElementNS(svgNS, 'polygon'); poly.setAttribute('points', ['FL', 'FR', 'RR', 'RL'].map((k) => pts[k].join(',')).join(' '));
        poly.setAttribute('fill', 'rgba(20,23,28,0.18)'); poly.setAttribute('stroke', '#15171C'); poly.setAttribute('stroke-width', '3'); sv.appendChild(poly);
        for (const k of ['FL', 'FR', 'RR', 'RL']) { const c = document.createElementNS(svgNS, 'circle'); c.setAttribute('cx', pts[k][0]); c.setAttribute('cy', pts[k][1]); c.setAttribute('r', '17');
          const isOver = M.overApron.includes(k); c.setAttribute('fill', isOver ? '#F2A93B' : '#FFFFFF'); c.setAttribute('stroke', '#15171C'); c.setAttribute('stroke-width', '5'); sv.appendChild(c); }
        document.body.appendChild(sv);
        const cxp = (pts.FL[0] + pts.FR[0] + pts.RL[0] + pts.RR[0]) / 4 + r0.left, cyp = (pts.FL[1] + pts.FR[1] + pts.RL[1] + pts.RR[1]) / 4 + r0.top, cwid = Math.min(1120, r.width), chei = 520;
        const clip = { x: Math.max(r.left, Math.min(r.left + r.width - cwid, cxp - cwid / 2)), y: Math.max(r.top, Math.min(r.top + r.height - chei, cyp - chei / 2)), width: cwid, height: chei };   // around the car
        return { ok: !!ok, s: +q.s.toFixed(1), rect: clip, pts, eye: eye.map((v) => +v.toFixed(2)), shownEye: P.eye.map((v) => +v.toFixed(2)) };`);
      await sleep(500);
      const shot = await send('Page.captureScreenshot', { format: 'png', clip: { ...ok.rect, scale: 1 } });
      const file = `moment_${m.crossing}_${m.frame}.png`; fs.writeFileSync(path.join(OUT, file), Buffer.from(shot.result.data, 'base64'));
      out.shots.push({ crossing: m.crossing, frame: m.frame, file, ...ok });
      await ev("for (const e of document.querySelectorAll('#stage *')) e.style.visibility = ''; for (const s of document.querySelectorAll('body > svg')) s.remove(); return true;");
    }
    out.titles.push(await ev('return document.title;'));
  } finally { try { ws.close(); } catch (e) { /* */ } ch.kill(); srv.close(); await sleep(400); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* */ } }
  fs.writeFileSync(path.join(OUT, 'moments_run.json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
})().catch((e) => { console.error('FAILED', e && e.stack || e); process.exit(1); });
