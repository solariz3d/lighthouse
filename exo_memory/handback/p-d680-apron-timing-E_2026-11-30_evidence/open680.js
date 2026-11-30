// open680.js (pane E, D680 role: time the apron preview): ONE open of one track on the real page (app/index.html) of one tree, in headless Chrome (soundrender.js
// launchChrome: --headless=new --mute-audio, its own profile folder, removed after), the page titled zz-headless-test before its own script. B's page680r.js
// (handback/p-d680-apron-role3-B_2026-11-30_evidence/) cut down to the open: the native side is a stand-in that writes nothing (the autosave holds the track, and
// "Restore it" is clicked with a real mouse event), and three read-only taps run before the page's script:
//   posts    every Worker postMessage carrying a doc: { id, at, textures (a set came with it), n (its images), url (the worker's script) }; an EDGE JOB is a post to
//            the edge worker (url matching edgeworker): the smoke run found a post with no id from another worker, as B's §4.5 did
//   answers  every worker answer carrying chunks: { id, at, ms, tris by chunk class }  (B's listener, with no hashing, so the tap costs the page almost nothing)
//   tex      each 't180:textures' event the page dispatches on document (the set announced), by page time
// Times are the page's own clock (performance.now, 0 at navigation). Polled every 250 ms: the probe's renderer stats (t180-probe: chunks, edge, triangles) and the HUD.
//   ROAD READY   the first poll with the placed road drawn (stats.chunks > 0) and no "building the road" on the HUD
//   EDGE RIGHT   (trees with app/preview/edgelayer.js) the first answer to a post that CARRIED the set; DRAWN the first poll after it with stats.edge > 0 and no
//                "building the apron" on the HUD. Polling goes on 12 s past DRAWN, so a post that comes later (a second job, the 10 s fallback) is seen.
//   a tree with no edge layer (0ba1da9): ROAD READY, then 5 s more.
// Memory: os.freemem every 2 s; under 8 GB my Chrome is ended and the open is written as aborted (O's r4guard.js rule). Nothing of anyone else's is touched.
// usage: node open680.js <tree> <label> <track file> <out json> [max seconds, default 180]
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), { spawnSync } = require('child_process');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T0, LABEL, TRACK, OUTF, MAXS] = process.argv.slice(2);
if (!T0 || !LABEL || !TRACK || !OUTF) { console.error('usage: node open680.js <tree> <label> <track file> <out json> [max seconds]'); process.exit(2); }
const T = path.resolve(T0), MAX_MS = (Number(MAXS) || 180) * 1000, FLOOR = 8 * 1024 ** 3;
const { chromePath, launchChrome, connect } = require(path.join(T, 'app/test/soundrender.js'));
const hasEdge = fs.existsSync(path.join(T, 'app/preview/edgelayer.js'));
const sha = spawnSync('git', ['-C', T, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim().slice(0, 7);
const EDGE = /edgeworker/;   // the edge worker's script (app/preview/edgerunner.js starts app/preview/edgeworker.js); every other worker's post is listed apart
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const W = 1400, H = 860;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.cjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const out = { label: LABEL, sha, track: path.basename(TRACK), hasEdge, started: new Date().toISOString(), errors: [], consoleErrors: [], minFreeGB: os.freemem() / 1024 ** 3, aborted: null };
const write = () => fs.writeFileSync(OUTF, JSON.stringify(out, null, 1));

const pre = (auto) => `(() => {
  document.title = 'zz-headless-test';
  let left = ${JSON.stringify(auto)};
  window.__posts = []; window.__ans = []; window.__tex = [];
  document.addEventListener('t180:textures', () => { window.__tex.push(performance.now()); });
  const W0 = window.Worker;
  window.Worker = class extends W0 { postMessage(m, t) { if (m && m.doc) window.__posts.push({ id: m.id, at: performance.now(), textures: !!m.textures, n: m.textures && m.textures.textures ? m.textures.textures.length : 0, url: this.__u }); return super.postMessage(m, t); } constructor(u, o) { super(u, o); this.__u = String(u); this.addEventListener('message', (e) => {
    const m = e.data; if (!m || !m.ok || !m.result || !Array.isArray(m.result.chunks)) return;
    const tris = {}; for (const c of m.result.chunks) tris[c.cls] = (tris[c.cls] || 0) + (c.indices ? c.indices.length / 3 : 0);
    window.__ans.push({ id: m.id, at: performance.now(), ms: m.result.ms, n: m.result.chunks.length, tris, url: this.__u });
  }); } };
  const ok = (v) => Promise.resolve(v);
  window.__TAURI__ = { core: { invoke: (cmd) => {
    if (cmd === 'open_autosave') { const t = left; left = null; return ok(t); }
    if (/^list_/.test(cmd)) return ok([]);
    return ok(null);
  } } };
})();`;

(async () => {
  let ch = null, dir = null, ws = null, srv = null, guard = null;
  const end = async () => { clearInterval(guard); try { ws && ws.close(); } catch (e) { /* */ } if (ch) ch.kill(); if (srv) srv.close(); await sleep(400); try { dir && fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* Chrome may hold it */ } };
  guard = setInterval(() => { const f = os.freemem(); out.minFreeGB = Math.min(out.minFreeGB, f / 1024 ** 3); if (f < FLOOR && !out.aborted) { out.aborted = `free memory ${(f / 1024 ** 3).toFixed(1)} GB, under 8 GB: my Chrome ended`; write(); if (ch) ch.kill(); process.exit(3); } }, 2000);
  try {
    srv = http.createServer((q, s) => {
      const p = path.normalize(path.join(T, decodeURIComponent(q.url.split('?')[0])));
      if (!p.startsWith(T)) { s.writeHead(403); s.end(); return; }
      fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(b); });
    });
    await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    const base = `http://127.0.0.1:${srv.address().port}`;
    const CH = chromePath(); if (!CH) throw new Error('no Chrome');
    let tgt; ({ ch, dir, tgt } = await launchChrome(CH, [`--window-size=${W},${H}`], 'e680-'));
    out.chromePid = ch.pid;
    let send; ({ ws, send } = await connect(tgt.webSocketDebuggerUrl, (d) => {
      if (d.method === 'Runtime.exceptionThrown') out.errors.push(String(d.params.exceptionDetails.exception ? d.params.exceptionDetails.exception.description : d.params.exceptionDetails.text).slice(0, 300));
      if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') out.consoleErrors.push(d.params.args.map((a) => a.value || a.description || '').join(' ').slice(0, 300));
    }));
    const ev = async (expr) => { const d = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true }); if (!d.result || d.result.exceptionDetails) throw new Error(`page: ${JSON.stringify(d.result ? d.result.exceptionDetails : d).slice(0, 400)}`); return d.result.result.value; };
    const mouse = (type, x, y, o = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: o.button || 'none', buttons: o.buttons || 0, clickCount: o.clickCount || 0 });
    await send('Runtime.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${base}/app/lib/cjs.js` }); await sleep(800);
    await ev("localStorage.clear(); localStorage.setItem('t180.guide.done', '1'); return true;");
    const auto = JSON.stringify({ schema: 1, kind: 'core', name: null, doc: fs.readFileSync(TRACK, 'utf8') });
    const id = (await send('Page.addScriptToEvaluateOnNewDocument', { source: pre(auto) })).result.identifier;
    await send('Page.navigate', { url: `${base}/app/index.html` });
    let up = false;
    for (let i = 0; i < 300 && !up; i++) { await sleep(200); try { up = await ev("return !!document.querySelector('#palette input[aria-label]') && document.querySelectorAll('#stage canvas').length >= 2 && [...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Restore it');"); } catch (e) { /* loading */ } }
    if (!up) throw new Error('the page did not come up with "Restore it" within 60 s');
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: id });
    await ev("document.title = 'zz-headless-test'; return true;"); out.title = await ev('return document.title;');
    await ev("const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Skip'); if (b && b.offsetParent) b.click(); return true;");
    const r = await ev("const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Restore it'); if (!b) return null; const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, performance.now()];");
    if (!r) throw new Error('no "Restore it" button');
    await mouse('mouseMoved', r[0], r[1]);
    out.clickAt = await ev('return performance.now();');
    await mouse('mousePressed', r[0], r[1], { button: 'left', buttons: 1, clickCount: 1 }); await mouse('mouseReleased', r[0], r[1], { button: 'left', clickCount: 1 });
    const poll = () => ev("let v = null; document.dispatchEvent(new CustomEvent('t180-probe', { detail: { reply: (x) => { v = x; } } })); const h = document.querySelector('.preview-hud'); return { now: performance.now(), stats: v && v.stats, hud: h ? h.textContent : null, posts: window.__posts, ans: window.__ans, tex: window.__tex };");
    const w0 = Date.now(); let p = null, until = null;
    out.roadAt = null; out.drawnAt = null; out.polls = 0;
    while (Date.now() - w0 < MAX_MS) {
      await sleep(250); p = await poll(); out.polls++;
      const s = p.stats || {}, hud = p.hud || '';
      if (out.roadAt === null && s.chunks > 0 && !/building the road/.test(hud)) { out.roadAt = p.now; if (!hasEdge) until = Date.now() + 5000; }
      if (hasEdge && out.drawnAt === null) {
        const dressed = new Set(p.posts.filter((x) => EDGE.test(x.url || '') && x.textures).map((x) => x.id)), a = p.ans.find((x) => EDGE.test(x.url || '') && dressed.has(x.id));
        if (a && s.edge > 0 && !/building the apron/.test(hud)) { out.drawnAt = p.now; out.dressedAnswer = a; out.statsAtDrawn = s; out.hudAtDrawn = hud; until = Date.now() + 12000; }
      }
      if (until !== null && Date.now() >= until) break;
    }
    out.timedOut = until === null || Date.now() < until ? (until === null) : false;
    Object.assign(out, { posts: p && p.posts, answers: p && p.ans, tex: p && p.tex, statsEnd: p && p.stats, hudEnd: p && p.hud });
    // derived, ms on the page's clock
    out.edgePosts = (out.posts || []).filter((x) => EDGE.test(x.url || '')); out.otherPosts = (out.posts || []).filter((x) => !EDGE.test(x.url || '')).map((x) => ({ at: x.at, url: x.url, id: x.id === undefined ? null : x.id }));
    const first = out.edgePosts[0];
    out.derived = {
      roadFromClick: out.roadAt !== null ? +(out.roadAt - out.clickAt).toFixed(0) : null,
      dressedAnswerFromClick: out.dressedAnswer ? +(out.dressedAnswer.at - out.clickAt).toFixed(0) : null,
      dressedAnswerFromNav: out.dressedAnswer ? +out.dressedAnswer.at.toFixed(0) : null,
      drawnFromClick: out.drawnAt !== null ? +(out.drawnAt - out.clickAt).toFixed(0) : null,
      jobs: out.edgePosts.length,
      undressedPosts: out.edgePosts.filter((x) => !x.textures).length,
      firstPostFromClick: first ? +(first.at - out.clickAt).toFixed(0) : null,
      firstPostDressed: first ? first.textures : null,
      texFirstAt: out.tex && out.tex.length ? +out.tex[0].toFixed(0) : null,
      undersideTris: out.dressedAnswer ? (out.dressedAnswer.tris.UNDERSKIN_ || 0) : null,
    };
    out.ended = new Date().toISOString(); write();
    console.log(JSON.stringify({ label: LABEL, sha, track: out.track, ...out.derived, timedOut: out.timedOut, errors: out.errors.length, minFreeGB: +out.minFreeGB.toFixed(1) }));
  } catch (e) { out.failed = String(e && e.stack || e).slice(0, 800); write(); console.error(out.failed); process.exitCode = 1; }
  finally { await end(); }
})();
