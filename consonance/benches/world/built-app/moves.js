'use strict';
// Runs where run.js starts it, with --moves: opens the built app once, waits until its world stands, then changes the window's size as a drag from full size does, again and again, until the graphics are lost or the moves are
// used up; then tells second by second what the page, the program and the browser do, until the world stands again. With screen his it runs on the player's own screens, and a move is a real drag of the window to the other one (hand.ps1). node moves.js <options file>
const fs = require('fs'), path = require('path'), net = require('net'), { spawn, spawnSync } = require('child_process');
const o = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), P = require(o.puppeteer), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T0 = Date.now(), at = () => ((Date.now() - T0) / 1000).toFixed(1), say = (s) => fs.appendFileSync(path.join(o.out, 'look.log'), `${at()} ${s}\n`);
const NAME = path.basename(o.exe), own = !/^t180-track-builder\.exe$/i.test(NAME), data = path.join(o.out, 'data'), web = path.join(o.out, 'web');
let app = null, b = null, page = null, port = 0, watched = null, hand = null;
const kill = () => { if (app) { spawnSync('taskkill', ['/PID', String(app.pid), '/T', '/F']); if (own) spawnSync('taskkill', ['/IM', NAME, '/T', '/F']); } app = null; };
const lines = (f) => { try { return fs.readFileSync(path.join(data, f), 'utf8').trim().split('\n'); } catch (e) { return []; } };
const end = (code, why) => {
  if (why) say(why);
  for (const l of lines('input-late.log').filter((x) => /device lost|hub back|"hub /.test(x))) say(`   hub's log: ${l.slice(0, 700)}`);
  for (const l of lines('shader-store.log')) say(`   the program: ${l}`);
  const d = path.join(web, 'EBWebView', 'chrome_debug.log'); if (fs.existsSync(d)) { fs.copyFileSync(d, path.join(o.out, 'browser.log')); const s = fs.readFileSync(d, 'utf8').split('\n').filter((x) => /ResizeBuffers|lost|device removed|DXGI/i.test(x)); say(`   the browser: ${s.length} lines of it: ${s.slice(0, 3).map((x) => x.slice(0, 230)).join(' | ')}`); }
  if (hand) { hand.stdin.end(); try { const L = fs.readFileSync(path.join(o.out, 'eye.txt'), 'utf8').trim().split('\n').slice(1).map((l) => l.split(';').map(Number)).filter((r) => Number.isFinite(r[1])), W = L.filter((r) => r[1] >= 60); say(`THE EYE: ${L.length} looks at the screen, the window's place white in ${W.length} of them${W.length ? `, at ${W.slice(0, 12).map((r) => (r[0] / 1000).toFixed(1)).join(' ')} s of its own clock` : ''}`); } catch (e) { say(`   the eye: ${e.message}`); } }
  kill(); process.exit(code);
};
const tell = (line) => new Promise((r) => { const t = setTimeout(() => r('no answer'), 15000); hand.stdout.once('data', (d) => { clearTimeout(t); r(String(d).trim()); }); hand.stdin.write(line + '\n'); });
// one move: the page's own button, or on his screens the window pulled by its bar to the other screen, and every second time made full size first
async function move(i) {
  if (o.fall) { const c = await b.target().createCDPSession(); c.send("Browser.crashGpuProcess").catch(() => null); return say("   the drawing process made to fall"); }
  if (!hand) return Promise.race([page.evaluate(() => window.__TAURI__.window.getCurrentWindow().toggleMaximize()).catch((e) => say(`   move: ${e.message}`)), sleep(3000)]);
  let w = (await tell('where')).split(' ').map(Number); if (!(w.length > 4)) return say('   no window to pull');
  if (!w[4] && i % 4 !== 0) { await page.evaluate(() => window.__TAURI__.window.getCurrentWindow().toggleMaximize()).catch(() => null); await sleep(1500); w = (await tell('where')).split(' ').map(Number); }
  const bar = await page.evaluate(() => { for (let x = innerWidth * 0.75; x > 80; x -= 10) { const e = document.elementFromPoint(x, 14); if (e && e.closest('header') && !e.closest('button, a, select, input') && e.hasAttribute('data-tauri-drag-region')) return Math.round(x); } return null; }).catch(() => null);
  if (bar === null) return say('   no bar to pull it by');
  const [left, wide, many] = (await tell('screens')).split(' ').map(Number), mid = (w[0] + w[2]) / 2, half = left + wide / 2, to = many > 1 ? (mid < half ? left + wide * 0.75 : left + wide * 0.25) : left + wide * (i % 2 ? 0.35 : 0.65); say(`   pulled ${many > 1 ? `from ${mid < half ? 'the left' : 'the right'} screen to the other` : 'on the one screen there is'}, ${w[4] ? 'from full size' : 'as it is'}: ${await tell(`drag ${w[0] + bar} ${w[1] + 14} ${Math.round(to)} 300 700`)}, now ${await tell('where')}`);
}
setTimeout(() => end(2, 'TIME UP'), (o.most - 10) * 1000);
const find = async (s) => {
  b = page = null;
  for (const E = Date.now() + s * 1000; Date.now() < E && !page; await sleep(100)) {
    if (!b || !b.connected) b = await P.connect({ browserURL: `http://127.0.0.1:${port}`, defaultViewport: null }).catch(() => null);
    if (b) page = (await b.pages().catch(() => [])).find((p) => /home\/index\.html/.test(p.url())) || null;
  }
  if (page && page !== watched) { watched = page; page.on('console', (m) => { const x = m.text(); if (/lost|hub is back|did not|could not|graphics|adapter/i.test(x) && !/powerPreference option/.test(x)) say(`   page: ${x.slice(0, 220)}`); }); page.on('load', () => say('   page: loaded anew')); }
  return page;
};
const look = () => page ? Promise.race([page.evaluate(async () => {
  const w = document.querySelector('t180-world'), m = document.querySelector('.world-gone'), win = window.__TAURI__.window.getCurrentWindow();
  return { world: !!(w && w.W && w.W.solar), covered: !!document.querySelector('.intro, .hub-dark'), over: document.getElementById('builder-frame') ? 'builder' : document.body.dataset.mode || '', opening: !!document.querySelector('.intro'), told: m ? m.innerText.replace(/\s+/g, ' ') : '', size: [innerWidth, innerHeight], said: (() => { const f = document.getElementById('builder-frame'), t = f && f.contentDocument && f.contentDocument.body ? f.contentDocument.body.innerText : ''; return (/A track from your last session[^\n]*/.exec(t) || [''])[0]; })(), shown: await win.isVisible().catch(() => null), stood: w && w.stood ? JSON.stringify(w.stood()) : '', tab: document.body.dataset.tab, card: !!(await navigator.gpu.requestAdapter().catch(() => null)) };
}).catch(() => null), sleep(3000).then(() => null)]) : Promise.resolve(null);
let lostOnce = false, toldOpening = false;
const stands = (v) => !!(v && v.world && !v.covered);
const until = async (f, s) => { let v = null; for (const E = Date.now() + s * 1000; Date.now() < E; await sleep(200)) { if (!page || page.isClosed() || !b.connected) { say('   the program or its page went'); if (!await find(25)) return null; say('   a page is there'); } v = await look(); if (v && v.opening && lostOnce && !toldOpening) { toldOpening = true; say('AN OPENING PLAYS after a loss'); } if (f(v)) return v; } return null; };
const shot = async (n) => { if (hand) await tell(`grab ${path.join(o.out, `${n}_screen.jpg`)}`); if (!page) return; const r = await Promise.race([page.screenshot({ path: path.join(o.out, `${n}.jpg`), type: 'jpeg', quality: 80 }).then(() => '', (e) => e.message), sleep(4000).then(() => 'no answer in 4 s')]); if (r) say(`   no picture ${n}: ${r}`); };
(async () => {
  if (/^(acs|t180-track-builder)\.exe/im.test(spawnSync('tasklist', { encoding: 'utf8' }).stdout)) return end(5, 'STOPPED: the game or the builder is open');
  port = await new Promise((r) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
  app = spawn(o.exe, [], { stdio: 'ignore', env: { ...process.env, T180_TEST_APP_DATA: data, WEBVIEW2_USER_DATA_FOLDER: web,
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port} --mute-audio --enable-logging --disable-features=CalculateNativeWinOcclusion --disable-backgrounding-occluded-windows --disable-renderer-backgrounding ${o.args}`.trim() } });
  if (o.screen === 'his') hand = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'hand.ps1'), NAME.replace(/\.exe$/i, ''), path.join(o.out, 'eye.txt')], { windowsHide: true });
  if (!await find(25)) return end(1, 'NO PAGE');
  let v = await until(stands, o.wait); if (!v) return end(1, 'the world never stood');
  say(`the world stands, ${v.size}`);
  if (o.stand) { await page.evaluate(o.stand).catch((e) => say(`   stand: ${e.message}`)); await sleep(1500); v = await look() || v; say(`   he stands: ${v.stood}`); }
  await shot('before');
  const lost = () => lines('input-late.log').filter((x) => /device lost/.test(x)).length;
  let back = 0;
  for (let i = 1, seen = lost(); i <= o.moves; i++) {
    const still = (on) => page.evaluate((v) => { const w = document.querySelector("t180-world"); if (w && w.show) w.show(v); }, on).catch(() => null);
    if (o.calm) { await still(false); await sleep(o.calm); }
    await move(i);
    if (o.calm) { await sleep(400); await still(true); }
    for (let k = 0; k < o.gap / 100 && lost() === seen; k++) await sleep(100);
    if (lost() === seen) continue;
    seen = lost(); lostOnce = true; const t = Date.now(); say(`LOST at move ${i}`);
    await sleep(1000); await shot(`lost_${i}`); say(`   1 s after: ${JSON.stringify(await look())}`);
    v = await until((x) => stands(x) || (x && x.told), o.wait);
    if (!stands(v)) { say(`NOT BACK in ${o.wait} s: ${JSON.stringify(v || await look())}`); await shot(`dead_${i}`); return end(3); }
    back++; say(`BACK after ${((Date.now() - t) / 1000).toFixed(1)} s: ${JSON.stringify(v)}`); await shot(`back_${i}`);
    if (back >= o.backs) break;
  }
  end(0, `moves done, lost and back ${back} times`);
})().catch((e) => end(1, 'FAILED ' + String((e && e.stack) || e).slice(0, 600)));
