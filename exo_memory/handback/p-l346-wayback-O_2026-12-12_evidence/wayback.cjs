// O L346 (the way back, E's L345 NIT): THE STAGE LOG on the way back from a race. The hub page as built (app/home/index.html, served from the worktree),
// in HEADLESS Chrome on demo.js's answers (?demo=ok: the result comes back on the second read) and its stand-in world, made slow to load (&world=<ms>,
// as a world read again from disk is). Each animation frame from DRIVE to 3 s after the new world is in, the page notes: the launch, the loading screen
// up and still (shown, no animation running on it), the world slot's placeholder ('true': no world in it). An EMPTY-STAGE frame is one where the slot
// shows its placeholder on the Drive tab and the loading screen does not cover it (hidden, or moving). FX on and off. FAIL on any empty-stage frame
// after the race ends.   node wayback.cjs <out.json> [worldMs]
'use strict';
require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: 'O L346 way-back stage log (headless Chrome, stand-in world, no GPU world)' });
const http = require('http'), fs = require('fs'), path = require('path');
const puppeteer = require('C:/consonance-scratch/a-l318/node_modules/puppeteer-core');
const TREE = 'C:/consonance-scratch/o-l329/wt';
const [OUT, wms] = process.argv.slice(2); if (!OUT) throw new Error('usage: node wayback.cjs <out.json> [worldMs]');
const WORLD_MS = +wms || 1200;
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function serve() {
  return new Promise((res) => {
    const srv = http.createServer((q, s) => {
      const u = new URL(q.url, 'http://x'), f = path.resolve(TREE, decodeURIComponent(u.pathname.slice(1)));
      if (path.relative(TREE, f).startsWith('..') || !fs.existsSync(f) || !fs.statSync(f).isFile()) { s.writeHead(404); s.end(); return; }
      s.writeHead(200, { 'content-type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(fs.readFileSync(f));
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}
(async () => {
  const srv = await serve(), port = srv.address().port;
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--mute-audio', '--hide-scrollbars', '--window-size=1400,860'] });
  const report = []; let fail = 0;
  try {
    for (const fx of [true, false]) for (let round = 1; round <= 2; round++) {
      const page = await browser.newPage(); await page.setViewport({ width: 1400, height: 860 });
      if (!fx) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 240)); });
      await page.goto(`http://127.0.0.1:${port}/app/home/index.html?demo=ok&world=${WORLD_MS}&n=wayback${fx ? 'fx' : 'nofx'}${round}#drive`);
      await page.waitForFunction(() => window.__home && window.__home.state.scan.status === 'done', { timeout: 20000 });
      await wait(4500 + WORLD_MS);   // the intro (its cap 4 s), the first world in
      await page.evaluate(() => {
        const log = window.__log = [], t0 = performance.now(); let stop = false; window.__stopLog = () => { stop = true; };
        const ld = () => document.querySelector('.ld'), slot = () => document.getElementById('drive-world');
        const f = () => {
          const r = ld(), up = !!(r && !r.hidden), still = up && r.getAnimations().filter((a) => a.playState === 'running').length === 0;
          log.push({ t: +(performance.now() - t0).toFixed(0), launch: window.__home.state.launch.status, ldUp: up, ldStill: still, placeholder: slot().dataset.placeholder, tab: document.body.dataset.tab, worldId: window.__world && window.__world.id || null });
          if (!stop) requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      });
      await page.click('#drive');
      await page.waitForFunction(() => window.__home.state.launch.status === 'done', { timeout: 20000 });
      await page.waitForFunction(() => document.getElementById('drive-world').dataset.placeholder === 'false' && document.querySelector('.ld').hidden, { timeout: 20000 });
      await wait(3000);
      const log = await page.evaluate(() => { window.__stopLog(); return window.__log; });
      const endAt = (log.find((x) => x.launch === 'done') || {}).t;
      const empty = log.filter((x) => x.t >= endAt && x.tab === 'drive' && x.placeholder === 'true' && !x.ldStill);
      const back = log.find((x) => x.t >= endAt && x.placeholder === 'false');
      const out = { fx, round, worldMs: WORLD_MS, frames: log.length, raceEndAt: endAt, worldBackAt: back ? back.t : null, emptyFrames: empty.length, emptyFirstLast: empty.length ? [empty[0].t, empty[empty.length - 1].t] : null, errs };
      if (empty.length) fail++;
      report.push({ ...out, log });
      console.log(`FX ${fx ? 'on ' : 'off'} round ${round}: race end at ${endAt} ms, world back at ${out.worldBackAt} ms, empty-stage frames ${empty.length}${empty.length ? ` (${out.emptyFirstLast.join('-')} ms)` : ''}, ${log.length} frames logged${errs.length ? ' | ERRS ' + errs.join(' | ') : ''}`);
      await page.close();
    }
  } finally { await browser.close(); srv.close(); fs.writeFileSync(OUT, JSON.stringify(report, null, 1)); }
  console.log(fail ? `FAIL: ${fail} of 4 had an empty stage on the way back` : 'PASS: no empty-stage frame on the way back'); process.exitCode = fail ? 1 : 0;
})().catch((e) => { console.error(e && e.stack || e); process.exit(2); });
