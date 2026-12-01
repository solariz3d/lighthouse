// page683.js (pane B, D683 read: page680r.js with PART=7, his closed banked copy used like him: each knob at its ends, each exported by the page's own Export button
// and its kn5 kept per setting (KN5DIR/page-<tag>.kn5), Undo/Redo/Undo after each, then his combination saved and reopened; and U1's narrow flat apron over 1.2 m.
// SPOT from the env (default 3000). The D680 header follows.)
// page680.js (pane B, D680 role 3, Q2 and (b)): the merge USED LIKE HIM on the REAL page (app/index.html) in headless Chrome (muted, never focused, titled
// zz-headless-test before the page's script), served from a worktree. The native side is a stand-in that writes nothing to disk: the autosave (his track restored
// as one, as page271c.js did), Save / Open (kept in the page), and Export (the page's own Export button; the stand-in parses the bytes the page sends
// (app/lib/nativefiles.js packFiles / stage_files) and keeps only each file's SHA-256 and length). The edge worker's answers are TAPPED, read-only: a listener beside
// the runner's own, keeping each chunk's SHA-256 of positions, normals, uvs and indices. Everything the user does goes through real input: mouse clicks on the
// menu bar and its fields, typing, Tab, Ctrl+Z / Ctrl+Y, the Save and Export buttons. Writes shots and page680.json into <out>.
//   node page680.js <branch tree> <base tree> <out dir> <his t02 copy> <his open track copy> <level-end fixture>
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T0, B0, OUT, T02, OPEN, LEVEL] = process.argv.slice(2), T = path.resolve(T0), BASE = path.resolve(B0); fs.mkdirSync(OUT, { recursive: true });
const { chromePath, launchChrome, connect } = require(path.join(T, 'app/test/soundrender.js'));
const D = require(path.join(T, 'src/core/document.js'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const W = 1400, H = 860, SPOT = Number(process.env.SPOT || 3000);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.cjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const out = { started: new Date().toISOString(), steps: [], errors: [], titles: [], consoleErrors: [] };
const step = (name, x) => { const r = { name, t: new Date().toISOString().slice(11, 19), ...x }; out.steps.push(r); console.log(JSON.stringify(r).slice(0, 600)); fs.writeFileSync(path.join(OUT, 'page680.json'), JSON.stringify(out, null, 1)); return r; };

function serve(root) {
  const srv = http.createServer((q, s) => {
    if (q.method === 'POST' && q.url.startsWith('/__upload') && process.env.KN5DIR) { const tag = (q.url.split('?')[1] || 'page').replace(/[^a-z0-9.-]/gi, ''); const out = fs.createWriteStream(path.join(process.env.KN5DIR, `page-${tag}.kn5`)); q.pipe(out); out.on('finish', () => { s.writeHead(200); s.end('ok'); }); return; }   // PART 3 only: the page's kn5, written where the env says
    const rel = decodeURIComponent(q.url.split('?')[0]), p = path.normalize(path.join(root, rel));
    if (!p.startsWith(root)) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(b); });
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}
// the stand-in native side and the tap, before the page's own script; `auto` the autosave text the page opens with (or null), `saved` the tracks saved so far
const pre = (auto, saved) => `(() => {
  document.title = 'zz-headless-test';
  let left = ${JSON.stringify(auto)};
  window.__saved = null; window.__savedTracks = ${JSON.stringify(saved || {})}; window.__exported = []; window.__stage = {}; window.__cmds = []; window.__edge = []; window.__posts = [];
  const hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
  const h = async (a) => (a ? hex(await crypto.subtle.digest('SHA-256', new Uint8Array(a.buffer, a.byteOffset, a.byteLength))) : 'none');
  const W0 = window.Worker;
  window.Worker = class extends W0 { postMessage(m, t) { if (m && m.doc) window.__posts.push({ id: m.id, at: performance.now(), textures: !!m.textures, closed: !!m.doc.closed, n: m.textures && m.textures.textures ? m.textures.textures.length : 0 }); return super.postMessage(m, t); } constructor(u, o) { super(u, o); const url = String(u); this.addEventListener('message', (e) => {
    const m = e.data; if (!m || !m.ok || !m.result || !Array.isArray(m.result.chunks)) return;
    const rec = { url, at: performance.now(), id: m.id, n: m.result.chunks.length, lane: m.result.lane || null, ms: m.result.ms, timing: m.timing || null, hashes: null };
    window.__edge.push(rec); window.__chunks = m.result.chunks;
    Promise.all(m.result.chunks.map(async (c) => [c.cls, c.material, c.positions.length / 3, await h(c.positions), await h(c.normals), await h(c.uvs), await h(c.indices)].join(' '))).then((x) => { rec.hashes = x; }, (err) => { rec.hashErr = String(err); });
  }); } };
  const parsePack = async (u8) => {
    const n = new DataView(u8.buffer, u8.byteOffset, 4).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + n)));
    let at = 4 + n; const files = [];
    for (const f of head.files) { files.push({ path: f.path, len: f.len, sha: hex(await crypto.subtle.digest('SHA-256', u8.subarray(at, at + f.len))) }); if (/.kn5$/i.test(f.path) && window.__upload) { await fetch('/__upload?' + (window.__kn5tag || 'page'), { method: 'POST', body: u8.subarray(at, at + f.len) }); window.__kn5done = f.len; } at += f.len; }
    return { files, total: u8.length, folderLen: String(head.folder || '').length };
  };
  const ok = (v) => Promise.resolve(v);
  window.__TAURI__ = { core: { invoke: (cmd, args, options) => {
    window.__cmds.push(cmd);
    if (cmd === 'open_autosave') { const t = left; left = null; return ok(t); }
    if (cmd === 'save_autosave') { window.__saved = args.text; return ok(); }
    if (cmd === 'test_export_folder') return ok('C:/zz-headless-export/none');
    if (cmd === 'stage_files') { const u = args, n = new DataView(u.buffer, u.byteOffset, 4).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n)));
      const st = window.__stage[j.id] || (window.__stage[j.id] = { buf: new Uint8Array(j.total) }); st.buf.set(u.subarray(4 + n), j.at); return ok(); }
    if (cmd === 'write_export') { const id = options && options.headers && options.headers['T180-Staged']; const u8 = id ? window.__stage[id].buf : args; if (id) delete window.__stage[id];
      return parsePack(u8).then((r) => { window.__exported.push(r); }); }
    if (cmd === 'save_track') { window.__savedTracks[args.name] = args.text; return ok(); }
    if (cmd === 'list_tracks') return ok(Object.keys(window.__savedTracks));
    if (cmd === 'open_track') return ok(window.__savedTracks[args.name] || null);
    if (/^list_/.test(cmd)) return ok([]);
    return ok(null);
  } } };
})();`;

(async () => {
  const CH = chromePath(); if (!CH) throw new Error('no Chrome');
  const srv = { tip: await serve(T), base: await serve(BASE) };
  const { ch, dir, tgt } = await launchChrome(CH, [`--window-size=${W},${H}`], 't180b680-');
  out.chromePid = ch.pid;
  const { ws, send } = await connect(tgt.webSocketDebuggerUrl, (d) => {
    if (d.method === 'Runtime.exceptionThrown') out.errors.push(String(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text).slice(0, 300));
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') out.consoleErrors.push(d.params.args.map((a) => a.value || a.description || '').join(' ').slice(0, 300));
  });
  const ev = async (expr, timeout = 600000) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true, timeout }); if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result ? d.result.exceptionDetails : d).slice(0, 500)}`); return d.result.result.value; };
  const mouse = (type, x, y, o = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: o.button || 'none', buttons: o.buttons || 0, clickCount: o.clickCount || 0 });
  const click = async (x, y) => { await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y, { button: 'left', buttons: 1, clickCount: 1 }); await mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 }); };
  const key = (type, k, code, vk, modifiers = 0, text) => send('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, modifiers, ...(text ? { text } : {}) });
  const tap = async (k, code, vk, modifiers = 0) => { await key('rawKeyDown', k, code, vk, modifiers); await key('keyUp', k, code, vk, modifiers); };
  const shot = async (name, clip) => { const d = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 2 } } : {}) }); fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(d.result.data, 'base64')); return `${name}.png`; };
  const probe = () => ev("let v = null; document.dispatchEvent(new CustomEvent('t180-probe', { detail: { reply: (x) => { v = x; } } })); return v && { stats: v.stats, error: v.error, mode: v.mode };");
  const hud = () => ev("const h = document.querySelector('.preview-hud'); return h ? h.textContent : null;");
  const status = () => ev("const s = document.getElementById('status'); return s ? s.textContent : null;");
  const edges = () => ev('return window.__edge.map((r) => ({ id: r.id, n: r.n, lane: r.lane, ms: r.ms, timing: r.timing, hashed: !!r.hashes }));');
  const lastHashes = () => ev('const r = window.__edge[window.__edge.length - 1]; return r ? r.hashes : null;');
  const docNow = async () => { const t = await ev('return window.__saved;'); if (!t) return null; const w = JSON.parse(t); return w.doc ? D.parse(w.doc) : null; };
  const fields = (d) => (d ? { edgeApronM: d.edgeApronM, edgeApronSlopeDeg: d.edgeApronSlopeDeg, undersideDepthM: d.undersideDepthM } : null);
  /** wait until the tap holds more than `n` answers, the last one hashed, and the preview draws edge chunks; returns ms waited */
  const waitEdge = async (n, ms = 240000) => {
    const t0 = Date.now();
    for (;;) {
      const k = await ev('return [window.__edge.length, window.__edge.length ? !!window.__edge[window.__edge.length - 1].hashes : false];');
      if (k[0] > n && k[1]) { await sleep(600); const p = await probe(); if (p && p.stats && p.stats.edge > 0) return Date.now() - t0; }
      if (Date.now() - t0 > ms) return null;
      await sleep(250);
    }
  };
  const edgeCount = () => ev('return window.__edge.length;');
  const load = async (server, auto, saved, tag) => {
    const base = `http://127.0.0.1:${srv[server].address().port}`;
    await send('Page.navigate', { url: `${base}/app/lib/cjs.js` }); await sleep(800);
    await ev("localStorage.clear(); localStorage.setItem('t180.guide.done', '1'); return true;");
    const id = (await send('Page.addScriptToEvaluateOnNewDocument', { source: pre(auto, saved) })).result.identifier;
    const t0 = Date.now();
    await send('Page.navigate', { url: `${base}/app/index.html` });
    let up = false;
    for (let i = 0; i < 300 && !up; i++) { await sleep(200); try { up = await ev(`return !!document.querySelector('#palette input[aria-label]') && document.querySelectorAll('#stage canvas').length >= 2${auto ? " && [...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Restore it')" : ''};`); } catch (e) { /* loading */ } }
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: id });
    await ev("document.title = 'zz-headless-test'; return true;"); out.titles.push(await ev('return document.title;'));
    await ev("const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Skip'); if (b && b.offsetParent) b.click(); return true;");
    let restored = null;
    if (auto) { const r = await ev("const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Restore it'); if (!b) return null; const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2];"); if (r) { await click(r[0], r[1]); restored = Date.now(); } }
    await sleep(1500);
    await ev("[...document.querySelectorAll('button')].filter((x) => x.textContent.trim() === '✕' && x.offsetParent).forEach((b) => b.click()); return true;");
    return { up, restoredAt: restored, loadMs: Date.now() - t0, tag };
  };
  const focus = async (s) => { await ev(`document.activeElement && document.activeElement.blur && document.activeElement.blur(); document.dispatchEvent(new CustomEvent('t180-camera-focus', { detail: { s: ${s} } })); return true;`); await sleep(2500); };
  const zoom = { x: W / 2 - 260, y: H / 2 - 150, width: 520, height: 300 };
  const shots = async (name) => [await shot(`${name}`), await shot(`${name}-zoom`, zoom)];
  // the Track menu, opened with a real click, and a field of the Edge apron row typed into: click, Ctrl+A, the text, Tab
  // a menu of the bar (a <details class="more">), opened by a real click on its summary when it is closed
  const openMenu = async (id) => {
    const r = await ev(`const d = document.getElementById('${id}'); if (!d) return null; if (d.open) return 'open'; const s = d.querySelector('summary'); const q = s.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2];`);
    if (r === 'open') return true; if (!r) return false;
    await click(r[0], r[1]); await sleep(600);
    return ev(`return !!document.getElementById('${id}').open;`);
  };
  const openTrack = async () => {
    if (!(await openMenu('m-track'))) return false;
    return ev("const i = document.querySelector('input[aria-label=\"edge apron slope in degrees\"]'); return !!(i && i.offsetParent);");
  };
  const clickId = async (id) => { const r = await ev(`const b = document.getElementById('${id}'); if (!b || !b.offsetParent) return null; const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2];`); if (!r) return false; await click(r[0], r[1]); return true; };
  const typeInto = async (aria, text) => {
    if (!(await openTrack())) return { menu: false };
    const r = await ev(`const i = document.querySelector('input[aria-label="${aria}"]'); if (!i || !i.offsetParent) return null; i.scrollIntoView({ block: 'center' }); const q = i.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, i.value];`);
    if (!r) return { field: false };
    const hit = await ev(`const e = document.elementFromPoint(${r[0]}, ${r[1]}); return e ? (e.getAttribute('aria-label') || e.tagName + '.' + e.className) : null;`);
    await click(r[0], r[1]); await sleep(150);
    const focused = await ev("const e = document.activeElement; return e ? (e.getAttribute('aria-label') || e.tagName) : null;");
    await tap('a', 'KeyA', 65, 2); await send('Input.insertText', { text }); await sleep(100); await tap('Tab', 'Tab', 9); await sleep(400);
    const after = await ev(`const i = document.querySelector('input[aria-label="${aria}"]'); return i ? i.value : null;`);
    const help = await ev("return [...document.querySelectorAll('.apron-help')].filter((x) => x.offsetParent).map((x) => x.textContent);");
    return { before: r[2], typed: text, after, help, at: [Math.round(r[0]), Math.round(r[1])], hit, focused };
  };
  // every open menu closed by a real click on its summary, as a person closes it
  const closeMenu = async () => {
    const open = await ev("return [...document.querySelectorAll('details.more')].filter((d) => d.open).map((d) => { const q = d.querySelector('summary').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });");
    for (const r of open) { await click(r[0], r[1]); await sleep(300); }
    await ev('document.activeElement && document.activeElement.blur && document.activeElement.blur(); return true;');
  };
  /** a knob change watched: the HUD and the edge 1 s after, then the wait for the new edge, then shots */
  const knob = async (name, aria, text, expectJob = true) => {
    const n = await edgeCount(), t = await typeInto(aria, text);
    await closeMenu();
    await sleep(700);
    const soon = { hud: await hud(), probe: await probe(), status: await status() };
    const waited = expectJob ? await waitEdge(n) : null;
    if (!expectJob) await sleep(4000);
    const d = await docNow();
    await focus(SPOT);
    return step(name, { field: t, soon: { hud: soon.hud, edgeDrawn: soon.probe && soon.probe.stats.edge, status: soon.status }, waitedMs: waited, jobsSince: (await edgeCount()) - n, fields: fields(d), hud: await hud(), probe: (await probe()).stats, hashes: (await lastHashes() || []).length, shots: await shots(name) });
  };
  const undoRedo = async (name, redo) => {
    const n = await edgeCount();
    await ev('document.activeElement && document.activeElement.blur && document.activeElement.blur(); return true;');
    if (redo) await tap('y', 'KeyY', 89, 2); else await tap('z', 'KeyZ', 90, 2);
    await sleep(700);
    const waited = await waitEdge(n, 120000);
    const d = await docNow();
    return step(name, { waitedMs: waited, jobsSince: (await edgeCount()) - n, fields: fields(d), hud: await hud(), status: await status() });
  };
  const leftovers = (tag) => { const r = require('child_process').spawnSync(process.execPath, ['C:/Users/nname/Desktop/lighthouse/consonance/tools/leftovers.js', '--json'], { encoding: 'utf8' }); fs.writeFileSync(path.join(OUT, `leftovers-${tag}.json`), r.stdout + r.stderr); };

  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  const auto = (file) => JSON.stringify({ schema: 1, kind: 'core', name: null, doc: fs.readFileSync(file, 'utf8') });
  try {
    if (process.env.PART === '8') {
      // D683 item 4: the crest of t16's 30-degree bank at s CREST_S, shot from outside, above and behind the HIGH edge, for each setting PART 7 saved (its autosave text).
      // The camera is put there with his own controls: focus(s) (above and behind the station), a right-button drag to aim (0.004 rad a pixel, preview.js onMove),
      // wheel notches to fly in (4 m each along the view, cameras.js zoom/move), a second drag to aim at the crest. The aim is computed in node from the path.
      const P7 = JSON.parse(fs.readFileSync(process.env.P7JSON, 'utf8'));
      const DOCR = require(path.join(T, 'src/core/document.js')), { resolveDoc } = require(path.join(T, 'app/core/overlapjob.js')), PTH = require(path.join(T, 'src/geom/path.js')), PR = require(path.join(T, 'src/geom/profile.js'));
      const CS = Number(process.env.CREST_S || 3000);
      const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k], unit3 = (a) => mul3(a, 1 / Math.hypot(a[0], a[1], a[2]));
      const yp = (d) => [Math.atan2(d[0], d[2]), Math.asin(Math.max(-1, Math.min(1, d[1])))];
      const geom = (txt) => {
        const doc = DOCR.parse(JSON.parse(txt).doc), r = resolveDoc(doc), p0 = PTH.buildPath(r.segments, { start: r.start, closed: r.closed }), p = r.lift ? r.lift(p0) : p0;
        const m = p.samples.reduce((b, x) => (Math.abs(x.s - CS) < Math.abs(b.s - CS) ? x : b)), prof = PR.normalize(r.segments[m.seg].profile);
        const uMax = Math.max(...prof.u), [X, Y] = PR.offsetAt(prof, uMax), hiSign = m.L[1] >= 0 ? 1 : -1;   // the high side: +L when L rises
        const edge = add3(add3(m.pos, mul3(m.L, hiSign * X)), mul3(m.U, Y));
        const out3 = unit3([hiSign * m.L[0], 0, hiSign * m.L[2]]);   // outward, level
        const eye0 = add3(add3(m.pos, mul3(m.U, 35)), mul3(m.T, -45));   // preview.js focus(s)
        const A = add3(add3(add3(edge, mul3(out3, 4)), [0, 6, 0]), mul3(m.T, -12)), look = add3(edge, mul3(m.T, 8));
        return { edge, eye0, A, look, roll: m.roll, uMax };
      };
      const drag = async (dYaw, dPitch) => {   // look(): yaw -= dYaw (dYaw + turns right), pitch += dPitch; a drag dx px gives dYaw = 0.004 dx, dy px gives dPitch = -0.004 dy
        const dx = dYaw / 0.004, dy = -dPitch / 0.004, x0 = W / 2, y0 = H / 2, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 20));
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0, y: y0, button: 'none' });
        await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x0, y: y0, button: 'right', buttons: 2, clickCount: 1 });
        for (let i = 1; i <= n; i++) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + dx * i / n, y: y0 + dy * i / n, button: 'right', buttons: 2 });
        await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x0 + dx, y: y0 + dy, button: 'right', buttons: 0, clickCount: 1 });
        await sleep(300);
        await tap('Escape', 'Escape', 27); await sleep(200);   // the look's menu flag, if any, let go
      };
      const wheel = async (k) => { for (let i = 0; i < k; i++) { await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: W / 2, y: H / 2, deltaX: 0, deltaY: -100 }); await sleep(60); } };
      out.crest = {};
      for (const tag of (process.env.TAGS || 'default,slope-0,slope-30,combo,u1').split(',')) {
        const txt = P7.docs && P7.docs[tag]; if (!txt) { step('p8-skip', { tag, why: 'no document saved for it' }); continue; }
        const g = geom(txt);
        step('p8-load', { tag, ...(await load('tip', txt, null, 'crest-' + tag)) });
        const w = await waitEdge(0); await sleep(1500);
        await focus(CS); await sleep(800);
        // focus's own view: from eye0 at the station's centre (not the edge)
        const centre = (() => { const doc = DOCR.parse(JSON.parse(txt).doc), r = resolveDoc(doc), p0x = PTH.buildPath(r.segments, { start: r.start, closed: r.closed }), px = r.lift ? r.lift(p0x) : p0x; return px.samples.reduce((b, x) => (Math.abs(x.s - CS) < Math.abs(b.s - CS) ? x : b)).pos; })();
        const [yF, pF] = yp(unit3(sub3(centre, g.eye0))), toA = sub3(g.A, g.eye0), distA = Math.hypot(...toA), [yA, pA] = yp(unit3(toA));
        await drag(yF - yA, pA - pF);
        const notches = Math.round(distA / 4); await wheel(notches); await sleep(500);
        const eye1 = add3(g.eye0, mul3(unit3(toA), notches * 4)), [yL, pL] = yp(unit3(sub3(g.look, eye1)));
        await drag(yA - yL, pL - pA); await sleep(1200);
        const sh = [await shot(`p8-crest-${tag}`)];
        step('p8-crest', { tag, waited: w, rollDeg: +(g.roll * 180 / Math.PI).toFixed(2), uMax: g.uMax, notches, fields: fields(await docNow()), hud: await hud(), shots: sh });
      }
      throw new Error('PART 8 done');
    }
    if (process.env.PART === '7') {
      const KD = process.env.KN5DIR; fs.mkdirSync(KD, { recursive: true });
      const KEY = { 'edge apron width in metres': 'edgeApronM', 'edge apron slope in degrees': 'edgeApronSlopeDeg', 'underside depth in metres': 'undersideDepthM' };
      const hashesReady = async () => { for (let i = 0; i < 120; i++) { const h = await lastHashes(); if (h) return h; await sleep(500); } return null; };
      out.hashes = {}; out.docs = {}; out.exports = {};
      const save7 = () => fs.writeFileSync(path.join(OUT, 'page683-p7.json'), JSON.stringify(out));
      step('p7-load', await load('tip', auto(T02), null, 'track'));
      const w0 = await waitEdge(0); const h0 = await hashesReady(); out.hashes.default = h0; out.docs.default = await ev('return window.__saved;');
      await focus(SPOT); step('p7-first-edge', { waitedMs: w0, edges: await edges(), hud: await hud(), posts: await ev('return window.__posts;'), shots: await shots('p7-default') });
      const exportTagged = async (tag) => {
        await ev(`window.__upload = true; window.__kn5done = 0; window.__kn5tag = ${JSON.stringify(tag)}; return true;`);
        const ex0 = await ev('return window.__exported.length;'); await closeMenu(); const fo = await openMenu('m-file'); const t0 = Date.now(); const clicked = fo && await clickId('export');
        for (let i = 0; i < 600; i++) { await sleep(500); if ((await ev('return window.__exported.length;')) > ex0) break; const st = await status(); if (i > 6 && /not exported|export failed|nothing written|refus|red:/i.test(st || '')) break; }
        await sleep(800);
        const r = { clicked, ms: Date.now() - t0, exportedNow: (await ev('return window.__exported.length;')) > ex0, kn5Bytes: await ev('return window.__kn5done || 0;'), status: await status(), banner: await ev("const b = document.getElementById('exportbanner'); return b ? b.textContent.slice(0, 300) : null;") };
        await closeMenu(); out.exports[tag] = r; save7(); return r;
      };
      const setOne = async (tag, aria, val) => {
        const n = await edgeCount(), t = await typeInto(aria, val); await closeMenu(); await sleep(1500);
        const f = fields(await docNow()), took = !!f && Math.abs((f[KEY[aria]] ?? NaN) - Number(val)) < 1e-9;
        const waited = took ? await waitEdge(n, 180000) : null; const h = took ? await hashesReady() : null;
        return { tag, typed: t, fields: f, took, waited, jobsSince: (await edgeCount()) - n, status: await status(), hud: await hud(), h };
      };
      const back = async (tag, want, h) => {   // Undo, Redo, Undo: each must give back its edge bit for bit
        await undoRedo(`undo-${tag}`, false); const hu = await hashesReady();
        await undoRedo(`redo-${tag}`, true); const hr = await hashesReady();
        await undoRedo(`undo2-${tag}`, false); const hu2 = await hashesReady();
        return { undoSameAsBefore: JSON.stringify(hu) === JSON.stringify(want), redoSameAsSet: JSON.stringify(hr) === JSON.stringify(h), undoAgainSameAsBefore: JSON.stringify(hu2) === JSON.stringify(want), fieldsAfter: fields(await docNow()) };
      };
      // the default's own export first (the control: the page's Export with no knob touched)
      step('p7-export', { tag: 'default', ...(await exportTagged('default')) });
      const SET = [['slope-0', 'edge apron slope in degrees', '0'], ['slope-30', 'edge apron slope in degrees', '30'], ['depth-1.2', 'underside depth in metres', '1.2'], ['depth-3', 'underside depth in metres', '3'],
        ['width-0', 'edge apron width in metres', '0'], ['width-10', 'edge apron width in metres', '10']];
      for (const [tag, aria, val] of SET) {
        const r = await setOne(tag, aria, val);
        if (!r.took) { await focus(SPOT); step('p7-set', { ...r, h: undefined, refused: true, shots: await shots('p7-' + tag + '-refused') }); continue; }
        out.hashes[tag] = r.h; out.docs[tag] = await ev('return window.__saved;');
        await focus(SPOT); const sh = await shots('p7-' + tag);
        step('p7-set', { ...r, h: undefined, edges: (await edges()).slice(-1), shots: sh });
        step('p7-export', { tag, ...(await exportTagged(tag)) });
        step('p7-back', { tag, ...(await back(tag, h0, r.h)) });
        save7();
      }
      // his combination: flat on the crest of the banking with a deeper underside (slope 0, depth 3), shot at the crest, exported, saved and reopened
      const c1 = await setOne('combo-slope-0', 'edge apron slope in degrees', '0'), c2 = await setOne('combo-depth-3', 'underside depth in metres', '3');
      out.hashes.combo = c2.h; out.docs.combo = await ev('return window.__saved;');
      await focus(SPOT); step('p7-combo', { c1: { ...c1, h: undefined }, c2: { ...c2, h: undefined }, shots: await shots('p7-combo-crest') });
      step('p7-export', { tag: 'combo', ...(await exportTagged('combo')) });
      const nm = await ev("const i = document.getElementById('name'); if (!i) return null; const q = i.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, !!i.offsetParent];");
      let saveStep = { nameField: nm };
      if (nm && nm[2]) {
        await click(nm[0], nm[1]); await tap('a', 'KeyA', 65, 2); await send('Input.insertText', { text: 'zz-b-d683' }); await sleep(200);
        saveStep.fileMenu = await openMenu('m-file'); saveStep.clicked = await clickId('save'); await sleep(2500); await closeMenu();
        const saved = await ev('return window.__savedTracks;'), key = Object.keys(saved)[0]; out.savedKey = key; out.savedText = saved[key];
        let f = null; try { f = fields(D.parse(saved[key])); } catch (e) { f = { parseError: e.message }; } saveStep = { ...saveStep, savedKey: key, fields: f, status: await status() };
      }
      step('p7-save', saveStep); save7();
      if (out.savedText) {
        step('p7-reopen-load', await load('tip', null, { [out.savedKey]: out.savedText }, 'reopen'));
        const fm = await openMenu('m-file');
        const opened = await ev("const h = document.querySelector('#open .menu-list-head'); if (!h) return null; const q = h.getBoundingClientRect(); return { at: [q.left + q.width / 2, q.top + q.height / 2], visible: !!h.offsetParent };");
        const how = { fileMenu: fm, list: !!opened };
        if (opened && opened.visible) {
          await click(opened.at[0], opened.at[1]); await sleep(1200);
          const item = await ev(`const it = [...document.querySelectorAll('#open *')].find((x) => x.children.length === 0 && [${JSON.stringify(String(out.savedKey))}, ${JSON.stringify(String(out.savedKey).replace(/^eq-/, ''))}].includes(x.textContent.trim()) && x.offsetParent); if (!it) return null; const q = it.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2];`);
          how.item = !!item;
          if (item) { const n = await edgeCount(); await click(item[0], item[1]); await sleep(1500); how.waitedMs = await waitEdge(n); }
          await closeMenu();
        }
        const hh = await hashesReady(); const d = await docNow(); await focus(SPOT);
        await openTrack(); const vals = await ev("return ['edge apron width in metres', 'edge apron slope in degrees', 'underside depth in metres'].map((a) => { const i = document.querySelector('input[aria-label=\"' + a + '\"]'); return i ? i.value : null; });"); await closeMenu();
        step('p7-reopened', { how, fields: fields(d), menuValues: vals, sameEdgeAsCombo: JSON.stringify(hh) === JSON.stringify(out.hashes.combo), hud: await hud(), shots: await shots('p7-reopened') });
      }
      // U1 (A section 7): a narrow flat apron over the shallowest underside, width 0.86, slope 0 (kept from the combination), depth 1.2
      const u = [await setOne('u1-width', 'edge apron width in metres', '0.86'), await setOne('u1-depth', 'underside depth in metres', '1.2')];
      out.hashes.u1 = u[1].h; out.docs.u1 = await ev('return window.__saved;');
      await focus(500); const flatShots = await shots('p7-u1-flat-s500'); await focus(SPOT); const bankShots = await shots('p7-u1-bank');
      step('p7-u1', { set: u.map((x) => ({ ...x, h: undefined })), shots: [...flatShots, ...bankShots] });
      step('p7-export', { tag: 'u1', ...(await exportTagged('u1')) });
      save7();
      throw new Error('PART 7 done');
    }
    // ---- Q1 on the page: t02 on the BASE build (no edge), then on the branch; the same pose, the HUD and the road's own draw counts
    const P5 = process.env.PART === '5', P2 = process.env.PART === '2', P3 = process.env.PART === '3' || P5;
    if (!P2 && !P3) { step('base-load', await load('base', auto(T02), null, 'base'));
    await sleep(8000); await focus(SPOT); }
    if (!P2 && !P3) step('base-t02', { hud: await hud(), probe: (await probe()).stats, cmds: await ev('return [...new Set(window.__cmds)];'), shots: await shots('q1-base-t02') });
    // ---- Q2: t02 on the branch
    const P4 = process.env.PART === '4';
    if (P4) { const prev = JSON.parse(fs.readFileSync(process.env.SAVED, 'utf8')); out.savedKey = prev.savedKey; out.savedText = prev.savedText; out.h3 = prev.h3; } else {
    const L = step('t02-load', await load('tip', auto(T02), null, 'tip'));
    const menuButtons = await ev("return [...document.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => b.textContent.trim()).filter((x) => x && x.length < 30).slice(0, 60);");
    await focus(SPOT);
    const early = { hud: await hud(), probe: (await probe()).stats };
    const w0 = await waitEdge(0);
    await focus(SPOT);
    const k0 = step('t02-first-edge', { early, waitedMsAfterRestore: w0, edges: await edges(), hud: await hud(), probe: (await probe()).stats, menuButtons, shots: await shots('k0-t02-default') });
    const h0 = await lastHashes(); out.h0 = h0;
    if (P5) {
      // D680 role-4 re-read: keep waiting until an edge built from a job that carried the texture set has landed; then the drawn underside's triangles, by class
      const t5 = Date.now(); let textured = null;
      for (let i = 0; i < 400 && !textured; i++) {
        const k = await ev('const p = new Map(window.__posts.map((x) => [x.id, x])); const e = window.__edge.filter((r) => p.get(r.id) && p.get(r.id).textures); return e.length;');
        if (k) textured = true; else await sleep(1000);
      }
      await sleep(1500); await focus(SPOT);
      const tri = await ev("const o = {}; for (const c of window.__chunks) { const t = o[c.cls] || (o[c.cls] = { chunks: 0, tris: 0, verts: 0 }); t.chunks++; t.tris += c.indices.length / 3; t.verts += c.positions.length / 3; } return o;");
      step('p5-textured-edge', { waitedMs: Date.now() - t5, posts: await ev('return window.__posts;'), edges: await edges(), byClass: tri, hud: await hud(), probe: (await probe()).stats, shots: await shots('p5-t02') });
      out.h5 = await lastHashes();
      throw new Error('PART 5 done');
    }
    if (P3) {
      // the page's own normals of every chunk, and the kn5 its Export button sends, to node in pieces
      const KD = process.env.KN5DIR; fs.mkdirSync(KD, { recursive: true });
      const nN = await ev('return window.__chunks.length;');
      const b64 = "const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s);";
      for (let i = 0; i < nN; i++) { fs.writeFileSync(path.join(KD, `chunk${i}.nrm`), Buffer.from(await ev(`const a = window.__chunks[${i}].normals; ${b64}`), 'base64')); fs.writeFileSync(path.join(KD, `chunk${i}.pos`), Buffer.from(await ev(`const a = window.__chunks[${i}].positions; ${b64}`), 'base64')); }
      await ev('window.__upload = true; return true;');
      await closeMenu(); const fo = await openMenu('m-file'); const t0 = Date.now(); const clicked = fo && await clickId('export');
      for (let i = 0; i < 1200; i++) { await sleep(500); if (await ev('return !!window.__kn5done;')) break; }
      await sleep(1000); const n = await ev('return window.__kn5done || 0;');
      step('p3-export', { clicked, ms: Date.now() - t0, kn5Bytes: n, chunks: nN, status: await status(), ua: await ev('return navigator.userAgent;') });
      throw new Error('PART 3 done');
    }
    const k1 = await knob('k1-slope-30', 'edge apron slope in degrees', '30');
    const k2 = await knob('k2-depth-1.2', 'underside depth in metres', '1.2');
    const k3 = await knob('k3-width-3', 'edge apron width in metres', '3');
    const h3 = await lastHashes(); out.h3 = h3;
    if (!P2) {
    await knob('k4-slope-40-out-of-range', 'edge apron slope in degrees', '40', false);
    await knob('k5-depth-1.0-out-of-range', 'underside depth in metres', '1.0', false);
    for (let i = 1; i <= 3; i++) await undoRedo(`undo-${i}`, false);
    const hu = await lastHashes(); await focus(SPOT); step('after-3-undos', { sameAsFirstEdge: JSON.stringify(hu) === JSON.stringify(h0), shots: await shots('k6-after-undo') });
    for (let i = 1; i <= 3; i++) await undoRedo(`redo-${i}`, true);
    const hr = await lastHashes(); step('after-3-redos', { sameAsK3: JSON.stringify(hr) === JSON.stringify(h3) });
    }
    out.pageDocText = await ev('return window.__saved;');
    if (!P2) {
    // Export: the page's own button
    const ex0 = await ev('return window.__exported.length;');
    await closeMenu(); const fileOpen = await openMenu('m-file');
    let exportStep = { fileMenu: fileOpen };
    if (fileOpen && await clickId('export')) {
      const t0 = Date.now();
      for (let i = 0; i < 1200; i++) { await sleep(500); const k = await ev('return window.__exported.length;'); const s = await status(); if (k > ex0 || /export failed|not exported|nowhere/i.test(s || '')) break; }
      await sleep(1500);
      exportStep = { ...exportStep, clicked: true, ms: Date.now() - t0, status: await status(), exported: await ev('return window.__exported;'), banner: await ev("const b = document.getElementById('exportbanner'); return b ? b.textContent.slice(0, 300) : null;") };
    }
    await closeMenu();
    step('export', exportStep);
    }
    // Save under a new name, with real typing in the name field and the Save button (File ▸ Save)
    const nm = await ev("const i = document.getElementById('name'); if (!i) return null; const q = i.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, !!i.offsetParent];");
    let saveStep = { nameField: nm };
    if (nm && nm[2]) {
      await click(nm[0], nm[1]); await tap('a', 'KeyA', 65, 2); await send('Input.insertText', { text: 'zz-b-d680' }); await sleep(200);
      saveStep.fileMenu = await openMenu('m-file'); saveStep.clicked = await clickId('save'); await sleep(2500); await closeMenu();
      const saved = await ev('return window.__savedTracks;'), key = Object.keys(saved)[0], txt = saved[key]; out.savedKey = key; saveStep.savedKey = key; saveStep.textType = typeof txt;
      let f = null; try { f = fields(D.parse(txt)); } catch (e) { f = { parseError: e.message }; }
      saveStep = { ...saveStep, savedNames: Object.keys(saved).length, fields: f, status: await status() };
      out.savedText = txt;
    }
    step('save', saveStep);
    }
    // Reopen: a fresh page with no autosave, the track opened from the Open list
    if (out.savedText) {
      step('reopen-load', await load('tip', null, { [out.savedKey]: out.savedText }, 'reopen'));
      const fm = await openMenu('m-file');
      const opened = await ev("const h = document.querySelector('#open .menu-list-head'); if (!h) return null; const q = h.getBoundingClientRect(); return { text: h.textContent.slice(0, 80), at: [q.left + q.width / 2, q.top + q.height / 2], visible: !!h.offsetParent };");
      let how = { fileMenu: fm, list: opened };
      if (opened && opened.visible) {
        await click(opened.at[0], opened.at[1]); await sleep(1200);
        const item = await ev(`const it = [...document.querySelectorAll('#open *')].find((x) => x.children.length === 0 && [${JSON.stringify(String(out.savedKey))}, ${JSON.stringify(String(out.savedKey).replace(/^eq-/, ""))}].includes(x.textContent.trim()) && x.offsetParent); if (!it) return null; const q = it.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2];`);
        how.item = item;
        if (item) { const n = await edgeCount(); await click(item[0], item[1]); await sleep(1500); how.waitedMs = await waitEdge(n); }
        await closeMenu();
      }
      const d = await docNow(); await focus(SPOT);
      const menu = await openTrack(); const vals = await ev("return ['edge apron width in metres', 'edge apron slope in degrees', 'underside depth in metres'].map((a) => { const i = document.querySelector(`input[aria-label=\"${a}\"]`); return i ? i.value : null; });");
      await closeMenu();
      step('reopened', { how, fields: fields(d), menuOpened: menu, menuValues: vals, sameEdgeAsK3: JSON.stringify(await lastHashes()) === JSON.stringify(out.h3), hud: await hud(), shots: await shots('k7-reopened') });
    }
    if (P2 || P4) throw new Error('PART 2 done');
    // an OPEN track of his: the edge, one knob, the shots
    step('open-load', await load('tip', auto(OPEN), null, 'open'));
    await focus(200); const wo = await waitEdge(0); await focus(200);
    step('open-first-edge', { waitedMs: wo, edges: await edges(), hud: await hud(), probe: (await probe()).stats, shots: await shots('o0-open-default') });
    await knob('o1-open-slope-28', 'edge apron slope in degrees', '28');
    // (b): the level-end fixture with its lane laid on the road
    const lv = D.parse(fs.readFileSync(LEVEL, 'utf8')), onRoad = D.setPitLane(lv, { ...lv.pitLane, offsetM: 0 });
    step('b-load', await load('tip', JSON.stringify({ schema: 1, kind: 'core', name: null, doc: D.serialize(onRoad) }), null, 'b'));
    const wb = await waitEdge(0); await sleep(1500); await focus(500);
    step('b-lane-reds', { waitedMs: wb, edges: await edges(), hud: await hud(), probe: (await probe()).stats, status: await status(), shots: await shots('b-lane-reds') });
    out.bDocText = D.serialize(onRoad);
  } catch (e) { out.errors.push('driver: ' + String(e && e.stack || e).slice(0, 600)); console.error(e); }
  finally {
    fs.writeFileSync(path.join(OUT, 'page680.json'), JSON.stringify(out, null, 1));
    try { ws.close(); } catch (e) { /* */ }
    try { ch.kill(); } catch (e) { /* */ }
    await sleep(1500);
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { out.profileLeft = true; }
    srv.tip.close(); srv.base.close();
    fs.writeFileSync(path.join(OUT, 'page680.json'), JSON.stringify(out, null, 1));
  }
})().catch((e) => { console.error(e); process.exit(1); });
