// O L329 addendum 2 (B's L333 BLOCKING): WHEN the race mode releases the world, in the hub page as built (app/home/index.html, served from the worktree), in
// HEADLESS Chrome on demo.js's stand-in answers (?demo=ok: the result comes back on the second read) and its stand-in world. The stand-in world's dispose
// is wrapped in the page to note, at the moment it is called: the start lights on or not, the wipe's lines on or not, the Drive page's animations running,
// and the loading screen up. FX on (the default) and FX off (prefers-reduced-motion: reduce). B's falsifier, for the page: with the FX on, a release while
// the lights or the wipe are on screen.   node release.cjs <out.json>
'use strict';
require('C:/Consonance/lighthouse/consonance/tools/heavy-run.js').hold({ cmd: 'O L329 addendum 2: release timing in the hub page (headless Chrome, stand-in world, no GPU world)' });
const http = require('http'), fs = require('fs'), path = require('path');
const puppeteer = require('C:/consonance-scratch/a-l318/node_modules/puppeteer-core');
const TREE = 'C:/consonance-scratch/o-l329/wt';
const OUT = process.argv[2]; if (!OUT) throw new Error('usage: node release.cjs <out.json>');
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
      await page.goto(`http://127.0.0.1:${port}/app/home/index.html?demo=ok&world=0&n=release${fx ? 'fx' : 'nofx'}${round}#drive`);
      await page.waitForFunction(() => window.__home && window.__home.state.scan.status === 'done', { timeout: 20000 });
      await wait(4500);   // the intro (its cap 4 s) and the first paint
      const before = await page.evaluate(() => {
        const w = window.__world, d0 = w.dispose.bind(w), t0 = { at: null };
        window.__rel = null; window.__t0 = t0;
        const ld = () => document.querySelector('.ld');
        w.dispose = () => {
          const page = document.querySelector('.page[data-tab="drive"]');
          window.__rel = { ms: +(performance.now() - t0.at).toFixed(0), lights: document.getElementById('lights').classList.contains('on'), wipeLines: document.getElementById('lines').classList.contains('on'),
            pageAnimating: page.getAnimations().filter((a) => a.playState === 'running').length, ldUp: !!(ld() && !ld().hidden), ldAnimating: ld() ? ld().getAnimations().filter((a) => a.playState === 'running').length : null,
            launch: window.__home.state.launch.status };
          return d0();
        };
        return { fxOn: window.__home.fxOn(matchMedia('(prefers-reduced-motion: reduce)').matches), worldId: w.id, stub: !!w.stub };
      });
      await page.evaluate(() => { window.__t0.at = performance.now(); });
      await page.click('#drive');
      await page.waitForFunction(() => window.__rel || window.__home.state.launch.status === 'done', { timeout: 20000, polling: 5 });
      const rel = await page.evaluate(() => window.__rel);
      await page.waitForFunction(() => window.__home.state.launch.status === 'done', { timeout: 20000 });
      await wait(2500);
      const after = await page.evaluate(() => ({ worldId: window.__world.id || null, stub: !!window.__world.stub, placeholder: document.getElementById('drive-world').dataset.placeholder, ldHidden: document.querySelector('.ld').hidden }));
      const bad = !rel ? 'never released' : fx && (rel.lights || rel.wipeLines || rel.pageAnimating || rel.ldAnimating || !rel.ldUp) ? 'released with the lights or the wipe on screen, or the stage not covered' : null;
      if (bad) fail++;
      report.push({ fx, round, before, release: rel, after, verdict: bad || 'ok', errs });
      console.log(`FX ${fx ? 'on ' : 'off'} round ${round}: before ${JSON.stringify(before)} | release ${JSON.stringify(rel)} | after ${JSON.stringify(after)} | ${bad || 'ok'}${errs.length ? ' | ERRS ' + errs.join(' | ') : ''}`);
      await page.close();
    }
  } finally { await browser.close(); srv.close(); fs.writeFileSync(OUT, JSON.stringify(report, null, 1)); }
  console.log(fail ? `FAIL: ${fail}` : 'PASS'); process.exitCode = fail ? 1 : 0;
})().catch((e) => { console.error(e && e.stack || e); process.exit(2); });
