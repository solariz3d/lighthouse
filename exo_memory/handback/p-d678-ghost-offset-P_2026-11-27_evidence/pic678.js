// pic678.js (pane P, D678 N5): the banked turn with Sculpt off, before and after the ghost's lift. Pictures stay local (untracked).
//   node pic678.js <builder tree> <out dir> <label>
// B's washpage678.js (exo_memory/handback/p-d678-even-read-B_2026-11-27_evidence), cut to N5: A's banked turn B- (even_fixtures.js 'plan', bank -20; a 200 m lead, four 60 m x 30 deg
// pieces banked, a 150 m exit) built with the tree's own core, then A's grabs through the tree's own shell (the zone grab's follow, Sculpt on; the OUTER rim pulled out to 16 m
// wide): T1 one grab at s 320, T2b eight grabs every 30 m from s 215. Each document restored on the real page (app/index.html with a __TAURI__ stand-in), which opens with
// Sculpt OFF; the Ground grid; B's 'middle' camera (focus s 365, a right-drag down). For each: the page as it opens (the drag handles on, his default), a PNG, the lavender
// pixels in the view, the preview's own ghost read back against the placed track; then the drag handles unticked (the ghost cleared: the page's floor), the same.
// Headless Chrome through the builder's shared launcher (--headless=new, --mute-audio), the title zz-headless-test. Nothing is saved.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), zlib = require('zlib');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T0, OUT, LABEL, ONLY] = process.argv.slice(2), T = path.resolve(T0);
if (!T0 || !OUT || !LABEL) { console.error('usage: node pic678.js <tree> <out dir> <label>'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const D = require(path.join(T, 'src/core/document.js'));
const TB = require(path.join(T, 'src/core/turnby.js'));
const G = require(path.join(T, 'src/geom/index.js'));
const ZG = require(path.join(T, 'app/core/zonegrab.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js'));
const { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const R = (x) => (Number.isFinite(x) ? Math.round(x * 1e4) / 1e4 : x);
const out = { started: new Date().toISOString(), tree: T, label: LABEL, rows: [], errors: [], titles: [], state: [] };

// A's fixture B- and grab, as test/even_fixtures.js on d678-even-a 437590e builds them (copied, so this runs on a tree without that file)
const FLAT = [{ length: 200, turn: 0, bank: 0 }, ...[1, 2, 3, 4].map(() => ({ length: 60, turn: 30, bank: 0 })), { length: 150, turn: 0, bank: 0 }];   // A's flat turn (his L265 example), head at 590
const BMINUS = [{ length: 100, turn: 0, bank: 0 }, { length: 100, turn: 0, bank: 0 }, ...[1, 2, 3, 4].map(() => ({ length: 60, turn: 30, bank: -20 })), { length: 150, turn: 0, bank: 0 }];
function build(list) { let d = D.createDoc('even'); for (const p of list) d = TB.extendCorner(d, extendOptions({ length: p.length, turn: p.turn, climb: 0, bank: p.bank, width: 12, turnAs: 'corner' })); return Object.freeze(d); }
function at(d, ch, s) { let a = 0; for (const P of d.pieces) { if (s <= a + P.length + 1e-9) return D.channelAt(P, ch, Math.max(0, Math.min(P.length, s - a))).v; a += P.length; } throw new Error(`s ${s} past the end`); }
const present = (sh) => sh.getState().history.present;
function grab(sh, s, want, r = 30) {
  const d = present(sh), rs = sh.getState().resolved, pathB = G.buildPath(rs.segments, { step: 1, closed: false, ...(rs.start ? { start: rs.start } : {}) });
  const fr = ZG.frameAt(pathB, rs.segments, s, -1); if (!fr) throw new Error(`no frame at ${s}`);
  const e = want - at(d, 'w', s), delta = ZG.follow(fr.R.map((k) => -k * e), fr, {}); if (!delta) throw new Error(`no follow at ${s}`);
  sh.beginFollow({ s0: fr.s, r }); if (!sh.getState().brush) throw new Error(`beginFollow at ${s}: ${sh.getState().message}`);
  sh.brushTo(delta); sh.endBrush();
}

function decodePng(buf) {   // B's decoder (8-bit RGB or RGBA, no interlace)
  let p = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); if (data[8] !== 8 || data[12] !== 0) throw new Error('png: not 8-bit non-interlaced'); ct = data[9]; }
    else if (type === 'IDAT') idat.push(data); else if (type === 'IEND') break;
    p += 12 + len;
  }
  const ch = ct === 6 ? 4 : ct === 2 ? 3 : 0; if (!ch) throw new Error(`png: colour type ${ct}`);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * ch, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? px[dst + x - ch] : 0, b = y > 0 ? px[dst - stride + x] : 0, c = x >= ch && y > 0 ? px[dst - stride + x - ch] : 0, v = raw[src + x];
      let o;
      if (f === 0) o = v; else if (f === 1) o = v + a; else if (f === 2) o = v + b; else if (f === 3) o = v + ((a + b) >> 1);
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); o = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      else throw new Error(`png: filter ${f}`);
      px[dst + x] = o & 255;
    }
  }
  return { w, h, ch, px };
}
function lavender(img) {   // B's count: the ghost violet over the road, in the view only
  let n = 0; const { w, ch, px } = img;
  for (let y = 200; y < 860; y++) for (let x = 270; x < 890; x++) { const i = (y * w + x) * ch, r = px[i], g = px[i + 1], b = px[i + 2]; if (b >= 70 && b - r >= 15 && r - g >= 3 && b - g >= 25) n++; }
  return n;
}

(async () => {
  const DOCS = {}, FOCUS = { bankT1: 365, bankT2b: 365, flatHead: 600, flatW: 590 }, VIEW = { flatHead: 'Overhead' };
  for (const [key, layout, list] of [['flatW', FLAT, [575]], ['bankT1', BMINUS, [320]], ['bankT2b', BMINUS, [215, 245, 275, 305, 335, 365, 395, 425]], ['flatHead', FLAT, (sh) => { sh.setSculpt(false); sh.beginBrush({ mode: 'local', channel: 'lateral', s0: 570, r: 60 }); sh.brushTo(2); sh.endBrush(); const m = sh.getState().message; if (m) throw new Error('flat grab: ' + m); }]]) {
    if (ONLY && !ONLY.split(',').includes(key)) continue;
    const sh = await createCoreShell({}); sh.commitDoc(build(layout)); sh.setSculpt(true);
    if (typeof list === 'function') list(sh); else for (const s of list) grab(sh, s, 16);
    { const d = present(sh), h = d.pieces[d.pieces.length - 1]; out.state.push({ which: key, headL: +D.channelAt(h, 'l', h.length).v.toFixed(4), headH: +D.channelAt(h, 'h', h.length).v.toFixed(4) }); }
    DOCS[key] = present(sh);
  }
  const { chromePath, launchChrome } = require(path.join(T, 'app/test/soundrender.js'));
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.cjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const PAY = Object.fromEntries(Object.entries(DOCS).map(([k, d]) => [k, JSON.stringify({ schema: 1, kind: 'core', name: 'banked turn', doc: D.serialize(d) })]));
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
  let ch = null, ws = null, dir = null;
  try {
    const L = await launchChrome(chromePath(), ['--hide-scrollbars', `--window-size=${VW},${VH}`], 't180d678p-'); ch = L.ch; dir = L.dir;
    out.browserPid = ch && ch.pid;
    ws = new WebSocket(L.tgt.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('devtools')); });
    let id = 0; const pend = new Map();
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') out.errors.push(String(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text).slice(0, 300)); };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true }); if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result && d.result.exceptionDetails).slice(0, 400)}`); return d.result.result.value; };
    const shotPng = async (file) => { const r = await send('Page.captureScreenshot', { format: 'png' }); const b = Buffer.from(r.result.data, 'base64'); fs.writeFileSync(file, b); return decodePng(b); };
    const mouse = (p) => send('Input.dispatchMouseEvent', p);
    await send('Runtime.enable'); await send('Page.enable');
    const stand = (which) => `document.title = 'zz-headless-test';
      new MutationObserver(() => { if (document.title !== 'zz-headless-test') document.title = 'zz-headless-test'; }).observe(document, { subtree: true, childList: true, characterData: true });
      window.__TAURI__ = { core: { invoke: (cmd, a) => {
        if (cmd === 'open_autosave') return fetch('/__a/${which}').then((r) => r.text());
        if (cmd === 'list_tracks' || cmd === 'list_pieces' || cmd === 'list_track_backups') return Promise.resolve([]);
        return Promise.resolve(null); } }, event: { listen: () => Promise.resolve(() => {}) } };`;
    const READ = `const ui = (() => { const all = [...document.querySelectorAll('*')]; const note = all.find((x) => x.children.length === 0 && /no preview of this piece/.test(x.textContent)); const nx = all.filter((x) => /^\\s*NEXT/.test(x.textContent) && x.textContent.length < 400).sort((a, b) => a.textContent.length - b.textContent.length)[0]; return { note: note ? note.textContent.trim().slice(0, 200) : null, nextLine: nx ? nx.textContent.replace(/\\s+/g, ' ').trim().slice(0, 300) : null }; })();
      const ask = (name) => new Promise((res) => { document.dispatchEvent(new CustomEvent(name, { detail: { reply: (x) => res(x) } })); setTimeout(() => res(undefined), 1000); });
      const g = await ask('t180:ghost-request'), t = await ask('t180:track-request');
      const hb = document.querySelector('input[aria-label="drag handles"]'), strip = document.querySelector('[aria-label="sculpt strip"]');
      const sculptShown = !!(strip && strip.offsetParent !== null);
      if (!g) return { ghost: g === null ? 'none' : 'no answer', handles: hb ? hb.checked : 'no box', sculptStripShown: sculptShown, ...ui };
      const P = t && t.path && t.path.samples, byS = new Map(); if (P) for (const x of P) byS.set(Math.round(x.s * 1000), x);
      let n = 0, h = 0, hAt = null, v = 0, first = null, atHead = null;
      for (const x of g.samples) { const y = byS.get(Math.round(x.s * 1000)); if (!y) continue; n++; if (first === null) first = x.s; if (Math.round(x.s * 1000) === Math.round(g.s0 * 1000)) atHead = +Math.hypot(x.pos[0] - y.pos[0], x.pos[1] - y.pos[1], x.pos[2] - y.pos[2]).toFixed(4);
        const dh = Math.hypot(x.pos[0] - y.pos[0], x.pos[2] - y.pos[2]), dv = Math.abs(x.pos[1] - y.pos[1]); if (dh > h) { h = dh; hAt = x.s; } if (dv > v) v = dv; }
      return { ghost: 'shown', handles: hb ? hb.checked : 'no box', sculptStripShown: sculptShown, samples: g.samples.length, s0: g.s0, firstSharedS: first, shared: n, offPlacedHorizM: h, at: hAt, offPlacedVertM: v, ghostOffPlacedAtHeadM: atHead, ...ui };`;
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
      out.state.push({ which, hud: await ev("for (let i = 0; i < 50; i++) { const h = document.querySelector('.preview-hud'); if (h && !/building the road/.test(h.textContent)) return h.textContent.slice(0, 80); await new Promise((r) => setTimeout(r, 200)); } const h = document.querySelector('.preview-hud'); return h ? h.textContent.slice(0, 80) : 'no hud';") });
      await ev("Object.defineProperty(HTMLCanvasElement.prototype, 'requestPointerLock', { value: undefined, configurable: true }); return true;");
      out.state.push({ which, grid: await ev("const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Ground'); if (!b) return 'no Ground button'; b.click(); await new Promise((r) => setTimeout(r, 300)); return 'ground';") });
      await ev("document.dispatchEvent(new CustomEvent('t180-camera-focus', { detail: { s: " + FOCUS[which] + " } })); return true;");
      await sleep(300);
      if (VIEW[which]) {
        out.state.push({ which, view: await ev("const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === '" + VIEW[which] + "'); if (!b) return 'no " + VIEW[which] + " button'; b.click(); await new Promise((r) => setTimeout(r, 600)); document.dispatchEvent(new CustomEvent('t180-camera-focus', { detail: { s: " + FOCUS[which] + " } })); await new Promise((r) => setTimeout(r, 600)); const h = document.querySelector('.preview-hud'); return h ? h.textContent.slice(0, 60) : 'no hud';") });
      } else {
      await mouse({ type: 'mouseMoved', x: 450, y: 400 });
      await mouse({ type: 'mousePressed', x: 450, y: 400, button: 'right', buttons: 2, clickCount: 1 });
      for (let k = 1; k <= 10; k++) { await mouse({ type: 'mouseMoved', x: 450, y: 400 + k * 50, button: 'right', buttons: 2 }); await sleep(20); }
      await mouse({ type: 'mouseReleased', x: 450, y: 900, button: 'right', buttons: 0, clickCount: 1 });
      }
      await mouse({ type: 'mouseMoved', x: 600, y: 500 });
      await sleep(2500);
      const on = await ev(READ), imgOn = await shotPng(path.join(OUT, `n5_${LABEL}_${which}_sculpt-off_handles-on.png`));
      out.state.push({ which, untick: await ev("const hb = document.querySelector('input[aria-label=\"drag handles\"]'); if (!hb) return 'no box'; hb.click(); return 'checked=' + hb.checked;") });
      await mouse({ type: 'mouseMoved', x: 600, y: 520 });
      await sleep(2500);
      const off = await ev(READ), imgOff = await shotPng(path.join(OUT, `n5_${LABEL}_${which}_sculpt-off_handles-off.png`));
      out.rows.push({ which, on: { ...on, lavenderPx: lavender(imgOn) }, off: { ...off, lavenderPx: lavender(imgOff) } });
      if (added.result && added.result.identifier) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: added.result.identifier });
    }
  } catch (e) { out.fatal = String(e && e.stack || e).slice(0, 600); }
  finally {
    try { if (ws) ws.close(); } catch (e) { /* */ }
    try { if (ch) ch.kill(); } catch (e) { /* */ }
    await sleep(800); try { if (dir) fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { out.profileLeft = dir; }
    srv.close();
  }
  out.ended = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, `pic678_${LABEL}${ONLY ? '_' + ONLY.replace(/,/g, '+') : ''}.json`), JSON.stringify(out, null, 1));
  for (const r of out.rows) console.log(JSON.stringify({ which: r.which, on: r.on, off: r.off }, (k, v) => (typeof v === 'number' ? R(v) : v)));
  console.log('errors', out.errors.length, 'titles', [...new Set(out.titles)].join('|'), 'fatal', out.fatal || 'none', 'profileLeft', out.profileLeft || 'none');
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });
