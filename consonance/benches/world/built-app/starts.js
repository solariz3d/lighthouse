'use strict';
// Runs on the hidden desktop (run.js starts it there, with --starts): opens the built app again and again, each time on a new folder, and tells for each opening whether its world came, what the graphics said, and where
// it did not come what brings it back. node starts.js <options file>
const fs = require('fs'), path = require('path'), net = require('net'), { spawn, spawnSync } = require('child_process');
const o = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), P = require(o.puppeteer), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const say = (s) => fs.appendFileSync(path.join(o.out, 'look.log'), s + '\n'), count = {};
let app = null;
const NAME = path.basename(o.exe), own = !/^t180-track-builder\.exe$/i.test(NAME);
const kill = () => { if (app) { spawnSync('taskkill', ['/PID', String(app.pid), '/T', '/F']); if (own) spawnSync('taskkill', ['/IM', NAME, '/T', '/F']); } app = null; };   // (the program may have started itself again)
const end = (code, why) => { if (why) say(why); say('COUNT ' + JSON.stringify(count)); kill(); process.exit(code); };
setTimeout(() => end(2, 'TIME UP'), (o.most - 10) * 1000);
// in the page: does the browser give a graphics adapter now, and a WebGL drawing
const ask = async () => {
  const t = performance.now(), said = [];
  for (const q of [{}, { powerPreference: 'high-performance', featureLevel: 'compatibility' }]) {
    const a = navigator.gpu ? await navigator.gpu.requestAdapter(q).catch((e) => e.message) : 'no navigator.gpu';
    said.push(a && a.info ? a.info.vendor + (a.info.isFallbackAdapter ? ' (fallback)' : '') : String(a));
  }
  const g = document.createElement('canvas').getContext('webgl2'), x = g && g.getExtension('WEBGL_debug_renderer_info');
  return `adapter ${said.join(', ')}; webgl2 ${g ? (x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'yes') : 'none'}; ${Math.round(performance.now() - t)} ms`;
};
const state = async () => {
  const win = window.__TAURI__ && window.__TAURI__.window ? window.__TAURI__.window.getCurrentWindow() : null, shown = win ? await win.isVisible().catch(() => null) : null;
  const w = document.querySelector('t180-world'), m = document.querySelector('.world-gone');
  return { shown, card: (w && w.W && w.W.backend) || '', world: !!(w && w.W && w.W.solar), opening: !!document.body.dataset.opening, told: m ? m.innerText.replace(/\s+/g, ' ') : '' };
};
// the fault made on purpose, in the page of the first start alone: from here on it is refused the card, and asks as it does by itself
const lose = () => { navigator.gpu.requestAdapter = async () => null; HTMLCanvasElement.prototype.getContext = () => null; if (window.T180Card) window.T180Card.look(); };
async function opening(i, store) {
  const n = `${i}-${store}`, d = path.join(o.out, n), data = path.join(d, 'data'), notes = [];
  fs.mkdirSync(data, { recursive: true });
  // a last start that never drew the hub: this one goes without the switches of the large store
  if (store === 'small') fs.writeFileSync(path.join(data, 'shader-store.json'), JSON.stringify({ browser: '', large: true, waiting: true, misses: 0, faults: 0 }));
  const port = await new Promise((r) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
  const T = Date.now(), at = () => ((Date.now() - T) / 1000).toFixed(1);
  app = spawn(o.exe, [], { stdio: 'ignore', env: { ...process.env, T180_TEST_APP_DATA: data, WEBVIEW2_USER_DATA_FOLDER: path.join(d, 'web'),
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port} --mute-audio --disable-features=CalculateNativeWinOcclusion --disable-backgrounding-occluded-windows --disable-renderer-backgrounding ${o.args}`.trim() } });
  let b = null, page = null;
  const find = async (s) => {   // (again where the program began itself anew)
    b = page = null;
    for (const E = Date.now() + s * 1000; Date.now() < E && !page; await sleep(100)) {
      if (!b || !b.connected) b = await P.connect({ browserURL: `http://127.0.0.1:${port}`, defaultViewport: null }).catch(() => null);
      if (b) page = (await b.pages().catch(() => [])).find((p) => /home\/index\.html/.test(p.url())) || null;
    }
    if (page) page.on('console', (m) => { const x = m.text(); if (/did not start|adapter|GPU|graphics|hub is back/i.test(x) && !/powerPreference option/.test(x)) notes.push(`{${at()} ${x.slice(0, 170)}}`); });
    return page;
  };
  let res = '', failed = '', shown = '', lost = o.lose !== 'yes';
  if (!await find(20)) res = 'NO PAGE';
  while (!res && Date.now() - T < o.wait * 1000) {
    if (!lost && page) { lost = true; await page.evaluate(lose).catch(() => null); notes.push(`{${at()} the card taken away}`); }
    const v = await page.evaluate(state).catch(() => null);
    if (v && v.shown && !shown) { shown = at(); notes.push(`{${shown} the window shows}`); }
    if (v && v.told) res = 'TOLD: ' + v.told;
    else if (v && (o.until === 'card' ? v.card === 'webgpu' : v.world && !v.opening)) res = 'STARTED';
    else if (!failed && notes.some((x) => /did not start/.test(x))) { failed = at(); if (o.until === 'card') res = 'FAILED'; }
    if (!v && (page.isClosed() || !b.connected)) { notes.push(`{${at()} the program went${shown ? ', from a window that showed' : ', no window shown'}}`); shown = ''; await find(20); }
    if (!page) res = 'NO PAGE'; else if (!res) await sleep(150);
  }
  res = res || `NEITHER in ${o.wait} s`;
  const key = `${store} ${res.split(':')[0]}${failed && res === 'STARTED' ? ' after a failed try' : ''}`;
  count[key] = (count[key] || 0) + 1;
  const cdp = page && !page.isClosed() ? await b.target().createCDPSession().catch(() => null) : null, g = cdp ? (await cdp.send('SystemInfo.getInfo').catch(() => ({ gpu: {} }))).gpu : {}, F = g.featureStatus || {}, A = g.auxAttributes || {};
  say(`${n}: ${res} at ${at()} s; graphite ${F.skia_graphite}, direct composition ${A.directComposition}, webgpu ${F.webgpu} ${notes.join(' ')}`);
  const kept = path.join(data, 'shader-store.log'); if (fs.existsSync(kept)) { const l = fs.readFileSync(kept, 'utf8').trim().split('\n').filter((x) => /again|card/.test(x)); if (l.length) say('   the program: ' + l.join(' | ')); }
  if (page && !page.isClosed()) await page.screenshot({ path: path.join(o.out, `${n}.jpg`), type: 'jpeg', quality: 80 }).catch((e) => say(`   no picture: ${e.message}`));
  if (page && !page.isClosed() && /^TOLD/.test(res)) {   // the button does what it says
    const t0 = Date.now(), clear = await page.waitForFunction(() => !document.querySelector('.intro'), { timeout: 15000 }).then(() => true, () => false); say(`   the intro was off the message ${clear ? `${((Date.now() - t0) / 1000).toFixed(1)} s later` : 'never, in 15 s'}`); await page.screenshot({ path: path.join(o.out, `${n}_message.jpg`), type: 'jpeg', quality: 80 }).catch(() => null);
    const t = Date.now(); await page.click('.world-gone button').catch((e) => say(`   the button: ${e.message}`)); while (b.connected && Date.now() - t < 9000) await sleep(100);
    say(`   the button pressed: ${b.connected ? 'the program stayed' : `the program began itself again after ${((Date.now() - t) / 1000).toFixed(1)} s, ${await find(15) ? 'and its page is there' : 'and no page came'}`}`);
  } else if (page && !page.isClosed() && res !== 'STARTED') {   // what the browser itself says of its graphics, and what brings them back
    say(`   the browser: ${JSON.stringify(F)} ${(g.devices || []).map((x) => x.deviceString || x.deviceId).join(', ')}`);
    for (const s of [0, 2, 5]) { await sleep(s * 1000); say(`   asked in the page at ${at()} s: ${await page.evaluate(ask).catch((e) => e.message)}`); }
    // a second page of the same browser has a process of its own: is it the browser that has no graphics, or only this page's process?
    const url = page.url(), other = await b.newPage().catch((e) => { say(`   no second page: ${e.message}`); return null; });
    const pids = async () => (await cdp.send('SystemInfo.getProcessInfo').catch(() => ({ processInfo: [] }))).processInfo.filter((x) => x.type === 'renderer').map((x) => x.id).join(' ');
    if (other) { await other.goto(new URL('boot.js', url).href, { timeout: 10000 }).catch((e) => say(`   the second page: ${e.message}`)); say(`   asked in a second page at ${at()} s: ${await other.evaluate(ask).catch((e) => e.message)}; page processes ${await pids()}`); await other.close().catch(() => null); }
    await page.reload({ waitUntil: 'load', timeout: 15000 }).catch((e) => say(`   the new page: ${e.message}`)); await sleep(3000);
    say(`   asked in a new page at ${at()} s: ${await page.evaluate(ask).catch((e) => e.message)}`);
    // the page's process ended and begun anew
    const c = await page.createCDPSession().catch(() => null); if (c) c.send('Page.crash').catch(() => null); await sleep(1500); const f = page; await f.goto(url, { waitUntil: 'load', timeout: 15000 }).catch((e) => say(`   after its process ended: ${e.message}`)); await sleep(3000);
    say(`   asked in the page with a new process at ${at()} s: ${await Promise.race([f.evaluate(ask), sleep(5000).then(() => 'no answer')]).catch((e) => e.message)}; page processes ${await pids()}`);
  }
  if (b) b.disconnect(); kill(); await sleep(700);
  const l = path.join(d, 'web', 'EBWebView', 'chrome_debug.log'); if (fs.existsSync(l)) fs.copyFileSync(l, path.join(o.out, `${n}.browser.log`));   // where args ask for one: --enable-logging
  // the browser may hold its folder a while longer: what stays is told, and stops nothing
  try { fs.rmSync(path.join(d, 'web'), { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch (e) { say(`   its browser folder stays: ${e.code}`); }
}
(async () => {
  for (let i = 1; i <= o.starts; i++) for (const s of o.stores) {
    if (/^(acs|t180-track-builder)\.exe/im.test(spawnSync('tasklist', { encoding: 'utf8' }).stdout)) return end(5, 'STOPPED: the game or the builder is open');
    await opening(i, s);
  }
  end(0);
})().catch((e) => end(1, 'FAILED ' + String((e && e.stack) || e).slice(0, 600)));
