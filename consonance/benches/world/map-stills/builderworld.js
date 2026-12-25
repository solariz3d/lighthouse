'use strict';
/* builderworld.js: opens a T-180 checkout's track builder with the world under the road, headless and muted, for the benches that look at it or time it.
 *
 *   const b = await openBuilder({ root, px: [w, h], world: true, land: true, flags, log })
 *   inject: a script put in before the page's own; before(page): awaited before the address is opened (a profile begun there holds the whole opening)
 *     b.page      the puppeteer page: the builder up, and (land) the world's land on the screen. In the page: __shell (the document), __pv (the preview), __view (the world), and
 *                 __rec: every frame's own script, [when, ms, world draws so far], while __rec is a list
 *     b.landS     seconds from the address to the land; b.errors, b.missing as lib/hubworld.js
 *     b.road()    lays three pieces of road high past a butte; b.look(eye, at, fov) a free camera; b.stand(eye, at, fov) the same with y over the ground there
 *     b.whole(s)  waits until all that this camera calls for is in and the world is drawn no more: seconds waited, or null when it was not so in s
 *     b.close()
 */
const fs = require('fs'), path = require('path'), http = require('http');
const { launch } = require('../../lib/hubworld.js'), { refuse } = require('../../lib/tree.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.wasm': 'application/wasm' };
// what the page shows a bench, in the served copy only. The world is shown by the first of the two lines the page has: a page that tells how the places come in shows it with that note
const HELD = '{ const draw = view.draw; view.draw = (...a) => { if (!window.__held) draw(...a); }; window.__view = view; window.__viewAt = performance.now(); ';
const SHOWN = [
  ['/app/index.html', 'closeDirty = () => !!shell.getState().dirty;', 'window.__shell = shell; closeDirty = () => !!shell.getState().dirty;'],
  ['/app/preview/index.js', 'return { preview: p, unmount()', 'win.__pv = p; return { preview: p, unmount()'],
  ['/app/preview/index.js', ['preview.setWorld(view, COMING);', HELD + 'preview.setWorld(view, COMING); }'], ['preview.setWorld(view);', HELD + 'preview.setWorld(view); }']],
];
const FRAMES = `(() => { document.title = 'zz-headless-test'; try { localStorage.setItem('t180.guide.done', '1'); } catch (e) {}
  const raf = window.requestAnimationFrame.bind(window); let at = 0, sum = 0;
  window.requestAnimationFrame = (f) => raf((t) => { if (t !== at) { if (window.__rec) window.__rec.push([at, sum, window.__view && window.__view.state ? window.__view.state().draws : 0]); at = t; sum = 0; } const a = performance.now(); try { f(t); } finally { sum += performance.now() - a; } }); })();`;

async function openBuilder({ root, px = [1600, 900], world = true, flags = [], inject = '', before = null, log = () => {} }) {
  if (!fs.existsSync(path.join(root, 'app/preview/worldview.js'))) throw refuse(root + ' has no world in its builder: no app/preview/worldview.js there');
  const errors = [], missing = [], missed = new Set();
  const srv = http.createServer((q, s) => { const url = decodeURIComponent(q.url.split('?')[0]), p = path.resolve(root, '.' + url), rel = path.relative(root, p);
    if (rel.startsWith('..') || path.isAbsolute(rel)) { s.writeHead(403); s.end(); return; }
    fs.readFile(p, (e, b) => { if (e) { missing.push(url); s.writeHead(404); s.end(); return; }
      for (const [file, ...ways] of SHOWN) if (url === file) { const t = b.toString(), way = (Array.isArray(ways[0]) ? ways : [ways]).find(([from]) => t.split(from).length === 2); if (!way) { missed.add(`${file}: ${[ways[0]].flat()[0]}`); continue; } const [from, to] = way; b = Buffer.from(t.replace(from, () => to)); }
      s.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(b); }); });
  await new Promise((ok, no) => { srv.once('error', no); srv.listen(0, '127.0.0.1', ok); });
  let browser = null; const close = async () => { try { if (browser) await browser.close(); } finally { srv.close(); srv.closeAllConnections(); } };
  try {
    browser = await launch(px, flags); const page = await browser.newPage(); await page.setViewport({ width: px[0], height: px[1], deviceScaleFactor: 1 });
    page.on('pageerror', (e) => errors.push('threw: ' + String((e && e.message) || e).slice(0, 400)));
    page.on('console', (m) => { if (/^Failed to load resource.*404/.test(m.text())) return; if (m.type() === 'error') errors.push(m.text().slice(0, 400)); else if (/^warn/.test(m.type())) errors.push('warn ' + m.text().slice(0, 300)); });
    await page.evaluateOnNewDocument(FRAMES); if (inject) await page.evaluateOnNewDocument(inject); if (before) await before(page);
    const t0 = Date.now(); await page.goto(`http://127.0.0.1:${srv.address().port}/app/index.html${world ? '?world=1' : ''}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__pv && window.__shell, { timeout: 60000, polling: 100 }).catch(() => { throw new Error('the builder did not come up; not found in the served files: ' + ([...missed].join('; ') || 'nothing')); });
    const drawS = (Date.now() - t0) / 1000;
    if (world) await page.waitForFunction(() => { document.title = 'zz-headless-test'; if (window.__view) return true; const h = document.querySelector('.preview-hud'), m = h && /the (world|desert) (could not|stopped)[^·]*/.exec(h.textContent); if (m) throw new Error(m[0]); return false; }, { timeout: 90000, polling: 100 });
    const landS = (Date.now() - t0) / 1000;
    const look = (eye, at, fov = null) => page.evaluate(([e, t, f]) => { const p = window.__pv; p.setMode('free'); if (f) p.rig.setFov ? p.rig.setFov(f) : (p.rig.fov = f); p.rig.free.lookFrom(e, t); }, [eye, at, fov]);
    return { browser, page, errors, missing, drawS, landS, t0, close, look,
      stand: async (eye, at, fov) => { const [e, t] = await page.evaluate((l) => l.map(([x, z, up]) => [x, window.__view.land().at(x, z) + up, z]), [eye, at]); await look(e, t, fov); return [e, t]; },
      road: (start = { pos: [-500, 45, -760], heading: Math.PI / 2, pitch: 0 }) => page.evaluate((st) => { const s = window.__shell, d = structuredClone(s.getState().history.present); d.start = st; s.adopt(d); for (let i = 0; i < 3; i++) s.extend({ length: 250 }); return s.getState().history.present.pieces ? s.getState().history.present.pieces.length : 0; }, start),
      state: () => page.evaluate(() => (window.__view && window.__view.state ? JSON.parse(JSON.stringify(window.__view.state())) : null)),
      whole: async (s) => { const a = Date.now(); const ok = await page.waitForFunction(() => { const h = document.querySelector('.preview-hud'), m = h && /the (world|desert) (could not|stopped)[^·]*/.exec(h.textContent); if (m) throw new Error(m[0]); const v = window.__view; return !v || !v.state || v.state().settled; }, { timeout: s * 1000, polling: 250 }).then(() => true, (e) => { if (/the (world|desert) /.test(e.message)) throw e; return false; }); return ok ? (Date.now() - a) / 1000 : null; } };
  } catch (e) { errors.slice(0, 8).forEach((x) => log('page: ' + x)); await close(); throw e; }
}
module.exports = { openBuilder };
