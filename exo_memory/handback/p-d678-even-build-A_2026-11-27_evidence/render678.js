// render678.js (pane A, D678 stage 2): pictures of the BUILT Even for him, at true scale, nothing exaggerated. Adapted from render265b.js (L265's second render);
// the documents are now made by the build itself, not a prototype.
//   node render678.js <builder tree, branch d678-even-a> <evidence dir> <raw dir>
// PART 1, the documents, through the real shell (test/even_fixtures.js startOf: the starts as a person makes them), each levelled by Even through the shell (the
// right edge's width handle, the left edge held, to 16 m):
//   flatT2b:  his flat turn after today's grab, 8 grabs each pulled to 16 m (T2b), and Even after it;
//   bankW1:   the banked turn B- (banked 20 degrees into the turn) after one stroke of the Width tool (W1), and Even after it;
//   bankT2b:  the same banked turn after today's grab (T2b), and Even after it.
// PART 2 (headless Chrome through the shared launcher: --headless=new, --mute-audio; the title zz-headless-test first): each document restored on the real page, the
// camera placed by his own controls (the focus a click on a red sends, a right-drag down to the free camera's -89 degrees, wheel notches), the pose read back
// ('t180:view') with the road's height, so each picture's scale is a number. Pictures only; nothing is saved. The pictures are not committed.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T0, OUT, RAW] = process.argv.slice(2), T = path.resolve(T0);
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(RAW, { recursive: true });
const D = require(path.join(T, 'src/core/document.js'));
const F = require(path.join(T, 'test/even_fixtures.js'));
const R2 = (x) => Math.round(x * 1e4) / 1e4;
const out = { started: new Date().toISOString(), tree: T, measured: {}, frames: [], shots: [], composites: [], titles: [], errors: [], state: [] };
function evenDrag(sh, { from, to }, hold, value) {
  sh.selectPiece(from); if (to !== from) sh.selectPiece(to, { extend: true });
  sh.beginSculpt({ tool: 'even', hold });
  const b = sh.getState().brush; if (!(b && b.mode === 'even')) throw new Error(`the drag did not open: ${sh.getState().message}`);
  sh.sculptTo(value - b.value0); sh.endSculpt();
  return sh.getState().message;
}
function measure(doc, base) {
  const S = F.stations(F.RUN.lo, F.RUN.hi), w = S.map((s) => F.at(doc, 'w', s));
  const held = Math.max(...S.map((s) => Math.abs(F.rimAcross(doc, s, 'left') - F.rimAcross(base, s, 'left'))));
  return { wMin: R2(Math.min(...w)), wMax: R2(Math.max(...w)), wSpread: R2(Math.max(...w) - Math.min(...w)), heldEdgeFromUntouchedM: R2(held) };
}

(async () => {
  const PAIRS = [['flatT2b', 'flat', 'T2b'], ['bankW1', 'B-', 'W1'], ['bankT2b', 'B-', 'T2b']];
  const DOCS = {}, MSG = {};
  for (const [key, fx, start] of PAIRS) {
    const base = F.fixture(fx), sh = await F.startOf(base, start), before = F.present(sh);
    MSG[key] = evenDrag(sh, F.runPieces(before), 'left', 16);
    const after = F.present(sh);
    DOCS[`${key}_before`] = before; DOCS[`${key}_after`] = after;
    out.measured[`${key}_before`] = measure(before, base); out.measured[`${key}_after`] = measure(after, base);
  }
  out.messages = MSG;
  console.log(JSON.stringify(out.measured));

  // ── PART 2: the page ──
  const { chromePath, launchChrome } = require(path.join(T, 'app/test/soundrender.js'));
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.cjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const PAY = Object.fromEntries(Object.entries(DOCS).map(([k, d]) => [k, JSON.stringify({ schema: 1, kind: 'core', name: 'even turn', doc: D.serialize(d) })]));
  const srv = http.createServer((qq, s) => {
    const u = decodeURIComponent(qq.url.split('?')[0]);
    if (u.startsWith('/__a/')) { const b = PAY[u.slice(5)]; if (!b) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': 'text/plain' }); s.end(b); return; }
    const p = path.normalize(path.join(T, u)); if (!p.startsWith(T)) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); s.end(b); });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${srv.address().port}/app/index.html`;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const VW = 900, VH = 1000;
  const FRAMES = [
    { id: 'start', sc: 205, notches: 0, label: "the turn's start, s 205" },
    { id: 'middle', sc: 320, notches: 0, label: "the turn's middle, s 320" },
    { id: 'far', sc: 320, notches: -29, label: 'most of the turn' },
  ];
  const TEXT = {
    flatT2b_before: ['BEFORE · today\'s tools', 'his flat turn: 8 grabs on the outer edge, each pulled to 16 m'],
    flatT2b_after: ['AFTER · Even (built)', 'the turn brought to 16 m, the inner edge held'],
    bankW1_before: ['BEFORE · today\'s tools', 'a turn banked 20° into it: one stroke of the Width tool'],
    bankW1_after: ['AFTER · Even (built)', 'the turn brought to 16 m, the inner edge held'],
    bankT2b_before: ['BEFORE · today\'s tools', 'the same banked turn: 8 grabs, each pulled to 16 m'],
    bankT2b_after: ['AFTER · Even (built)', 'the turn brought to 16 m, the inner edge held'],
  };
  const imgs = {};
  let ch = null, dir = null, ws = null;
  try {
    const L = await launchChrome(chromePath(), ['--hide-scrollbars', `--window-size=${VW},${VH}`], 't180d678-'); ch = L.ch; dir = L.dir;
    ws = new WebSocket(L.tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('devtools')); });
    let id = 0; const pend = new Map();
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') out.errors.push(String(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text).slice(0, 300)); };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true }); if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result && d.result.exceptionDetails).slice(0, 400)}`); return d.result.result.value; };
    const shot = async (file) => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90 }); fs.writeFileSync(file, Buffer.from(r.result.data, 'base64')); return r.result.data; };
    const mouse = (p) => send('Input.dispatchMouseEvent', p);
    await send('Runtime.enable'); await send('Page.enable');
    const stand = (which) => `document.title = 'zz-headless-test';
      new MutationObserver(() => { if (document.title !== 'zz-headless-test') document.title = 'zz-headless-test'; }).observe(document, { subtree: true, childList: true, characterData: true });
      window.__TAURI__ = { core: { invoke: (cmd, a) => {
        if (cmd === 'open_autosave') return fetch('/__a/${which}').then((r) => r.text());
        if (cmd === 'list_tracks' || cmd === 'list_pieces' || cmd === 'list_track_backups') return Promise.resolve([]);
        return Promise.resolve(null); } }, event: { listen: () => Promise.resolve(() => {}) } };`;
    for (const which of Object.keys(DOCS)) {
      const added = await send('Page.addScriptToEvaluateOnNewDocument', { source: stand(which) });
      await send('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: baseUrl.replace('index.html', 'lib/cjs.js') }); await sleep(300);
      await ev('localStorage.clear(); return true;');
      await send('Page.navigate', { url: baseUrl });
      for (let i = 0; i < 150; i++) { await sleep(200); try { if (await ev("return document.documentElement.dataset.menubar === 'ready';")) break; } catch (e) { /* loading */ } }
      out.titles.push(await ev("document.title = 'zz-headless-test'; const b = [...document.querySelectorAll('#guide button')].find((x) => x.textContent.trim() === '✕'); if (b) b.click(); return document.title;"));
      out.state.push({ which, restore: await ev("for (let i = 0; i < 25; i++) { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Restore it'); if (b) { b.click(); return 'restored'; } await new Promise((r) => setTimeout(r, 200)); } return 'no restore button';") });
      await sleep(1500);
      out.state.push({ which, hud: await ev("for (let i = 0; i < 50; i++) { const h = document.querySelector('.preview-hud'); if (h && !/building the road/.test(h.textContent)) return h.textContent; await new Promise((r) => setTimeout(r, 200)); } const h = document.querySelector('.preview-hud'); return 'still: ' + (h && h.textContent);") });
      out.state.push({ which, lock: await ev("Object.defineProperty(HTMLCanvasElement.prototype, 'requestPointerLock', { value: undefined, configurable: true }); return typeof document.createElement('canvas').requestPointerLock;") });
      // the same grid on both halves: Auto draws the 3D lattice once the CENTRELINE spans height, and Even moves the centre in the plane of a banked road (0.7 m
      // of height here), so the after half would get the lattice and the before half the ground grid; the camera panel's Ground button, as he would press it
      out.state.push({ which, grid: await ev("const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Ground'); if (!b) return 'no Ground button'; b.click(); await new Promise((r) => setTimeout(r, 300)); const n = [...document.querySelectorAll('*')].find((x) => x.children.length === 0 && /^Grid:/.test(x.textContent.trim())); return n ? n.textContent.trim() : 'clicked, no note';") });
      const m = out.measured[which], [h1, h2] = TEXT[which];
      await ev(`const P = document.createElement('div'); P.id = 'a678'; P.style.cssText = 'position:fixed;right:10px;top:56px;z-index:50;width:250px;padding:6px 8px;background:rgba(18,18,22,.9);color:#eee;font:11px/1.4 system-ui,sans-serif;border:1px solid rgba(255,255,255,.2);border-radius:5px;pointer-events:none';
        P.innerHTML = ${JSON.stringify(`<div style="font-weight:600">${h1}</div><div style="color:#ccc">${h2}</div><div style="color:#ccc">width over the turn ${m.wMin.toFixed(2)} to ${m.wMax.toFixed(2)} m</div><div style="color:#ccc">inner edge ${m.heldEdgeFromUntouchedM.toFixed(2)} m from where the road had it</div>`)};
        document.body.appendChild(P); return true;`);
      for (const Fr of FRAMES) {
        await ev(`document.dispatchEvent(new CustomEvent('t180-camera-focus', { detail: { s: ${Fr.sc + 45} } })); return true;`);
        await sleep(300);
        await mouse({ type: 'mouseMoved', x: 450, y: 400 });
        await mouse({ type: 'mousePressed', x: 450, y: 400, button: 'right', buttons: 2, clickCount: 1 });
        for (let k = 1; k <= 10; k++) { await mouse({ type: 'mouseMoved', x: 450, y: 400 + k * 50, button: 'right', buttons: 2 }); await sleep(20); }
        await mouse({ type: 'mouseReleased', x: 450, y: 900, button: 'right', buttons: 0, clickCount: 1 });
        for (let k = 0; k < Math.abs(Fr.notches); k++) { await mouse({ type: 'mouseWheel', x: 600, y: 500, deltaX: 0, deltaY: Fr.notches > 0 ? -100 : 100 }); await sleep(30); }
        await mouse({ type: 'mouseMoved', x: 600, y: 500 });
        await sleep(1000);
        const v = await ev(`const v = await new Promise((res) => { document.dispatchEvent(new CustomEvent('t180:view', { detail: { reply: (x) => res(x) } })); setTimeout(() => res(null), 1000); });
          const t = await new Promise((res) => { document.dispatchEvent(new CustomEvent('t180:track-request', { detail: { reply: (x) => res(x) } })); setTimeout(() => res(null), 1000); });
          const cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
          if (!v || !v.pose) return { error: 'no view' };
          const S = t && t.path && t.path.samples; let smp = null; if (S) { let best = Infinity; for (const x of S) { const d = Math.abs(x.s - ${Fr.sc}); if (d < best) { best = d; smp = x; } } }
          return { mode: v.mode, eye: v.pose.eye.slice(), target: v.pose.target.slice(), up: v.pose.up.slice(), fov: v.pose.fov, canvas: [cv.clientWidth, cv.clientHeight], sample: smp ? { s: smp.s, pos: [smp.pos[0], smp.pos[1], smp.pos[2]] } : null };`);
        const rec = { which, frame: Fr.id, ...v };
        if (v && v.eye && v.sample) {
          const d = [0, 1, 2].map((k) => v.target[k] - v.eye[k]), n = Math.hypot(...d);
          rec.pitchDeg = R2(Math.asin(d[1] / n) * 180 / Math.PI);
          rec.heightM = R2(v.eye[1] - v.sample.pos[1]);
          rec.pxPerM = R2(v.canvas[1] / (2 * rec.heightM * Math.tan(v.fov / 2)));
          rec.viewM = [R2(v.canvas[0] / rec.pxPerM), R2(v.canvas[1] / rec.pxPerM)];
        }
        out.frames.push(rec);
        const file = path.join(RAW, `${which}_${Fr.id}.jpg`); imgs[`${which}_${Fr.id}`] = await shot(file); out.shots.push(path.basename(file));
      }
      out.titles.push(await ev('return document.title;'));
      if (added.result && added.result.identifier) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: added.result.identifier });
    }
    for (const Fr of FRAMES) for (const [key] of PAIRS) {
      const A = out.frames.find((r) => r.which === `${key}_before` && r.frame === Fr.id), B = out.frames.find((r) => r.which === `${key}_after` && r.frame === Fr.id);
      if (A && B && A.eye && B.eye) out.state.push({ samePose: `${key} ${Fr.id}`, eyeDiffM: R2(Math.hypot(...A.eye.map((x, k) => x - B.eye[k]))), upDiff: R2(Math.hypot(...A.up.map((x, k) => x - B.up[k]))) });
    }
    await send('Page.navigate', { url: 'about:blank' }); await sleep(300);
    await send('Emulation.setDeviceMetricsOverride', { width: 2 * VW + 24, height: VH + 52, deviceScaleFactor: 1, mobile: false });
    const WHAT = { flatT2b: 'his flat turn, 8 grabs each pulled to 16 m', bankW1: 'a turn banked 20° into it, one Width stroke', bankT2b: 'the same banked turn, 8 grabs each pulled to 16 m' };
    for (const [key] of PAIRS) for (const Fr of FRAMES) {
      const b = `${key}_before`, a = `${key}_after`, r = out.frames.find((x) => x.which === b && x.frame === Fr.id);
      if (!r || !r.heightM || !imgs[`${b}_${Fr.id}`] || !imgs[`${a}_${Fr.id}`]) continue;
      const head = `Sculpt ▸ Even: before (${WHAT[key]}) and after · ${Fr.label} · straight down, ${Math.round(r.heightM)} m up, ${r.pxPerM.toFixed(1)} px a metre · true scale, nothing exaggerated`;
      await ev(`document.title = 'zz-headless-test'; document.body.style.cssText = 'margin:0;background:#111;color:#eee;font:14px system-ui,sans-serif';
        document.body.innerHTML = ${JSON.stringify(`<div style="padding:8px 12px;font-weight:600;white-space:nowrap">${head}</div>`)}
          + '<div style="display:flex;gap:8px;padding:0 8px"><img style="width:${VW}px;height:${VH}px" src="data:image/jpeg;base64,${imgs[`${b}_${Fr.id}`]}"><img style="width:${VW}px;height:${VH}px" src="data:image/jpeg;base64,${imgs[`${a}_${Fr.id}`]}"></div>';
        await new Promise((r) => setTimeout(r, 300)); return true;`);
      const name = `even678_${key}_${Fr.id}.jpg`; await shot(path.join(OUT, name)); out.composites.push(name);
      out.titles.push(await ev('return document.title;'));
    }
  } catch (e) { out.fatal = String(e && e.stack || e); }
  finally { try { ws && ws.close(); } catch (e) { /* */ } try { ch && ch.kill(); } catch (e) { /* */ } await sleep(800); try { dir && fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { out.profileLeft = dir; } srv.close(); }
  out.ended = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'render678.json'), JSON.stringify(out, (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1e6) / 1e6 : v), 1));
  console.log('frames', out.frames.map((r) => `${r.which} ${r.frame} pitch ${r.pitchDeg} h ${r.heightM} px/m ${r.pxPerM} mode ${r.mode}`).join('\n'));
  console.log('composites', out.composites.join(' '), 'errors', out.errors.length, 'titles', [...new Set(out.titles)].join('|'), out.fatal || '');
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });
