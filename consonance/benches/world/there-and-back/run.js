'use strict';
/* there-and-back: the hub's own page through a race that a stand-in plays. DRIVE is pressed, the race lasts as long as asked, a result comes in; what the hub holds on the card before,
 * during and after is Windows' own count, and how long until the hub is seen again is read off the page's frames. The checkout is served on this machine only and never written. */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { launch } = require('../../lib/hubworld.js'), { refuse } = require('../../lib/tree.js'), { serve, gameCars, carsOf } = require('../../pictures/app-page/run.js'), { memory } = require('../frame-times/tour.js');
const OPENS = Number(process.env.THERE_OPENS) || 100;   // s: the longest the hub may take to open
const DRAWS = Number(process.env.THERE_DRAWS) || 60;    // s: the longest the builder may take to draw the hub's world
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- what is changed in files as they are served ----
const TOLD = { file: '/world/outside/desert.js', from: '  return { group, areas, land,', to: "  if (typeof window !== 'undefined') window.__desert = { areas };\n  return { group, areas, land," };
const BARE = [{ file: '/world/areas/index.js', from: 'for (const name of order) { if (closed) break;', to: 'for (const name of []) { if (closed) break;' }, { file: '/world/areas/index.js', from: 'const left = [...order];', to: 'const left = [];' }];   // (the loader as it was, and as it is)
const changer = (list, seen) => (url, b) => { for (const c of list) if (url.endsWith(c.file)) { const t = b.toString().replace(/\r\n/g, '\n'); if (t.split(c.from).length === 2) { seen.add(c.file); b = Buffer.from(t.replace(c.from, () => c.to)); } } return b; };

/** Runs in the page before its own scripts: the stand-in race goes on until __race.over, and a question for the card's free memory gets __race.card for its answer. */
function standIn(card) {
  const R = window.__race = { over: false, card, asked: 0, rows: [], on: false }, d0 = Object.getOwnPropertyDescriptor(window, 'T180HomeDemo'); let own;
  const wrap = (make) => (kind) => { const d = make(kind), was = d.invoke.bind(d); d.invoke = async (cmd, a) => {
    if (cmd === 'card_memory') { R.asked++; if (!R.card) throw new Error('command card_memory not found'); return { ...R.card }; }
    if (cmd === 'launch_race') R.over = false; if (cmd === 'launch_result' && !R.over) return { state: 'waiting', result: null }; return was(cmd, a); }; return d; };
  Object.defineProperty(window, 'T180HomeDemo', { configurable: true, get: () => (d0 && d0.get ? d0.get() : own), set: (v) => { if (d0 && d0.set) d0.set(wrap(v)); else own = wrap(v); } });
  const world = () => document.querySelector('#drive-world t180-world');
  R.world = world;
  const look = () => { if (R.on && window.__home) { const w = world(), l = w && w._loop ? w._loop.state() : null, ld = document.querySelector('.ld'), slot = document.getElementById('drive-world');
    R.rows.push([performance.now(), window.__home.state.launch.status, !!ld && !ld.hidden, !!slot && slot.dataset.placeholder !== 'true' && !!l && l.shown, l ? l.frames : 0, w ? (w.__id = w.__id || ++R.made || (R.made = 1)) : 0]); } requestAnimationFrame(look); };
  requestAnimationFrame(look);
}
/** the page's frames from the race's end -> seconds until the hub draws again, until nothing lies over it, and the longest gap between two frames in between */
function backOf(rows) {
  const k = rows.findIndex((r, i) => i && rows[i - 1][1] === 'waiting' && r[1] !== 'waiting'); if (k < 0) return null;
  const t0 = rows[k][0], id = rows[k - 1][5], first = rows.findIndex((r, i) => i >= k && r[3] && r[4] > (r[5] === rows[k - 1][5] ? rows[k - 1][4] : 0)), clear = rows.findIndex((r, i) => i >= k && first >= 0 && i >= first && !r[2]);
  const s = (i) => (i < 0 ? null : +((rows[i][0] - t0) / 1000).toFixed(2)), to = clear < 0 ? rows.length : clear + 1; let gap = 0; for (let i = k + 1; i < to; i++) gap = Math.max(gap, rows[i][0] - rows[i - 1][0]);
  return { draws: s(first), clear: s(clear), longest: Math.round(gap), same: first >= 0 && rows[first][5] === id };
}
const cardsOf = (text) => String(text || '').split(',').map((x) => x.trim()).filter(Boolean).map((x) => { if (x === 'none') return null; const m = /^(\d+)(?:\/(\d+))?$/.exec(x); if (!m) throw refuse('free is MB, or MB/<the whole card\'s MB>, or none, with commas, not ' + x); return { free: Number(m[1]) * 1e6, total: Number(m[2] || 16000) * 1e6 }; });

async function film(cdp, dir, on) { fs.mkdirSync(dir, { recursive: true }); const at = []; const f = (e) => { const n = at.length; at.push(e.metadata.timestamp); fs.writeFileSync(path.join(dir, String(n).padStart(5, '0') + '.jpg'), Buffer.from(e.data, 'base64')); cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); };
  cdp.on('Page.screencastFrame', f); await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 960, maxHeight: 600 });
  try { await on(); } finally { await cdp.send('Page.stopScreencast'); cdp.off('Page.screencastFrame', f); }
  if (at.length < 2) return null; const list = path.join(dir, 'list.txt'); fs.writeFileSync(list, at.map((t, i) => `file '${String(i).padStart(5, '0')}.jpg'\nduration ${i + 1 < at.length ? Math.max(0.001, at[i + 1] - t).toFixed(4) : 0.5}`).join('\n') + '\n');
  const to = dir + '.mp4', r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-vf', 'fps=30,pad=ceil(iw/2)*2:ceil(ih/2)*2', '-pix_fmt', 'yuv420p', to], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error('ffmpeg: ' + (r.stderr || r.error)); fs.rmSync(dir, { recursive: true, force: true }); return to; }

/** The builder laid over the hub that came back, and taken away again. Drawn is what the builder drew of the hub's own world. spoil: then once more, and the hub is told that its world is of no more use. */
async function over(page, { name, out, log, fault, spoil }) {
  const until = (f, s, ...a) => page.waitForFunction(f, { timeout: s * 1000, polling: 100 }, ...a).then(() => true, () => false), rows = [];
  for (const spoilt of spoil ? [false, true] : [false]) {
    const tag = spoilt ? 'spoilt' : 'builder', row = { spoilt, drawn: 0 };
    await page.evaluate(() => { const w = window.__race.world(); w.__mine = true; window.__lent = 0; const H = window.T180Home; if (H && H.BUILDER_FROM_HUB && !/world=1/.test(H.BUILDER_FROM_HUB)) H.BUILDER_FROM_HUB += '&world=1';   /* the builder with the desert under it: its plain view borrows nothing */ if (w.W && w.W.lend && !w.W.__told) { const lend = w.W.lend; w.W.__told = true; w.W.lend = (o) => { const L = lend(o), draw = L.draw; L.draw = (...a) => { window.__lent++; return draw(...a); }; return L; }; } });
    await page.$eval('[data-tab="build"]', (e) => e.click()); if (!await until(() => window.T180BuilderFrame && window.__lent > 2, DRAWS)) fault(`the builder drew nothing of the hub's world in ${DRAWS} s`);
    await sleep(3000); row.drawn = await page.evaluate(() => window.__lent); await page.screenshot({ path: path.join(out, `${name}_${tag}_over.jpg`), quality: 85 });
    const t = Date.now(); if (!await page.evaluate((s) => { const B = window.T180BuilderFrame; if (!B) return false; if (s) B.spoilt(); B.leave(); return true; }, spoilt)) { fault('the builder was not open'); break; }
    const there = await until(() => { const w = window.__race.world(), s = document.getElementById('drive-world'), l = w && w._loop ? w._loop.state() : null; return !!l && l.shown && s.dataset.placeholder !== 'true' && l.frames > 0; }, OPENS); row.back = +((Date.now() - t) / 1000).toFixed(2); if (!there) fault('the hub did not come back from under the builder');
    const n = () => page.evaluate(() => { const w = window.__race.world(); return w && w._loop ? { frames: w._loop.state().frames, mine: !!w.__mine } : null; }), a = await n(); await sleep(3000); const b = await n(); row.same = !!b && b.mine; row.frames = a && b ? b.frames - a.frames : 0; if (!row.frames) fault('the hub stands still after the builder'); if (spoilt === row.same) fault(spoilt ? 'a hub that is of no more use was kept' : 'the hub was built anew after the builder');
    await page.screenshot({ path: path.join(out, `${name}_${tag}_after.jpg`), quality: 85 }); rows.push(row);
    log(`${name}: ${spoilt ? 'the hub told that its world is of no more use' : 'the builder over the hub'}: ${row.drawn} pictures drawn of the hub's world; back after ${row.back} s, ${row.same ? 'the same world' : 'a new world'}, ${row.frames} frames in 3 s`);
  }
  return rows;
}

async function one(root, { inputs, out, log, game, cards }) {
  const name = path.basename(root), seen = new Set(), list = [TOLD, ...(inputs.places === 'none' ? BARE : [])], srv = await serve(root, game, changer(list, seen)); let browser = null, bad = 0; const [w, h] = inputs.window.split('x').map(Number), fault = (l) => { bad = 1; log('FAULT ' + l); };
  try {
    browser = await launch([w, h], ['--gpu-disk-cache-size-kb=131072']); const page = await browser.newPage(), cdp = await page.createCDPSession(), top = await browser.target().createCDPSession(), errors = new Set();
    page.on('pageerror', (e) => errors.add(String((e && e.message) || e).slice(0, 300))); page.on('console', (m) => { const at = (m.location() || {}).url || ''; if (m.type() === 'error' && !/favicon/.test(at)) errors.add((m.text() + (/^Failed to load/.test(m.text()) ? ' ' + at.replace(/^https?:..[^/]+/, '') : '')).slice(0, 300)); });
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); if (game) await page.evaluateOnNewDocument(gameCars); await page.evaluateOnNewDocument(standIn, cards[0]);
    await page.goto(`http://127.0.0.1:${srv.address().port}/app/home/index.html?demo=ok${inputs.query ? '&' + inputs.query : ''}`, { waitUntil: 'load' }); await page.evaluate(() => { document.title = 'zz-headless-test'; });
    if (!/[?&]world=/.test('&' + inputs.query)) {
      const up = await page.evaluate((s) => Promise.race([(async () => { for (;;) { const e = window.__race.world(); if (e && e.W && e.W.drawnWhole) { await e.W.drawnWhole; return ''; } await new Promise((r) => setTimeout(r, 200)); } })(), new Promise((r) => setTimeout(() => { const e = window.__race.world(), h = window.__home; r(JSON.stringify({ world: !!e, steps: e && e.W ? e.W.steps : null, loop: e && e._loop ? e._loop.state() : null, scan: h && h.state.scan.status, cars: h && h.state.cars.length, tab: document.body.dataset.tab, seen: document.visibilityState })); }, s * 1000))]), OPENS);
      if (up) { await page.screenshot({ path: path.join(out, name + '_not_open.jpg'), quality: 80 }).catch(() => {}); throw new Error('the hub did not open in ' + OPENS + ' s: ' + up + '\n' + [...errors].slice(0, 12).join('\n')); }
      if (inputs.places !== 'none') { const late = await page.evaluate((s) => Promise.race([(async () => { while (!(window.__desert && window.__desert.areas && window.__desert.areas.settled)) await new Promise((r) => setTimeout(r, 100)); await window.__desert.areas.settled(); return ''; })(), new Promise((r) => setTimeout(() => r('the places did not all stand in ' + s + ' s'), s * 1000))]), Number(inputs['settle-seconds'])); if (late) fault(late); } }
    await sleep(Number(inputs.rest) * 1000); const read = async () => memory(top), say = (m) => `the hub ${m.drawing.cardMB} MB on the card (in all ${m.wholeCardMB}), its page ${m.page.privateMB} MB of memory`, rows = [];
    const open = await read(), come = await page.evaluate(() => { const A = window.__desert && window.__desert.areas; if (!A) return null; const n = (i) => (i && i.areas ? Object.keys(i.areas) : []); return { places: n(A.info && A.info()), stops: n(A.stops && A.stops()), s: Math.round(performance.now() / 1000) }; });
    log(`${name}: open: ${say(open)}${come ? `; ${come.places.length} far places and ${come.stops.length} stops stand, ${come.s} s after the page began` : ''}`);
    for (let k = 0; k < cards.length; k++) {
      const tag = `${name}_${k + 1}`, row = { free: cards[k] && cards[k].free / 1e6, open: k ? rows[k - 1].after : open };
      await page.evaluate((c) => { window.__race.card = c; window.__race.asked = 0; window.__race.rows = []; window.__race.on = true; }, cards[k]);
      await page.screenshot({ path: path.join(out, tag + '_before.jpg'), quality: 85 }); await page.$eval('#drive', (e) => e.click());
      await page.waitForFunction(() => window.__home.state.launch.status === 'waiting', { timeout: 30000 }).catch(() => { throw new Error('the race did not go out'); });
      log(`${name}: race ${k + 1} is out`);
      await sleep(Number(inputs.race) * 1000); row.race = await read(); row.asked = await page.evaluate(() => window.__race.asked);
      { const a = await page.metrics(), t = Date.now(); await sleep(5000); const b = await page.metrics(); row.script = +(1e5 * (b.TaskDuration - a.TaskDuration) / (Date.now() - t)).toFixed(1); }
      row.frames = await page.evaluate(() => { const r = window.__race.rows, a = r.at(-1), b = r.find((x) => x[0] > a[0] - 2000); return a[5] === b[5] ? a[4] - b[4] : null; });
      if (inputs.lose === 'yes' || (inputs.lose === 'last' && k === cards.length - 1)) { await top.send("Browser.crashGpuProcess").catch(() => {}); await sleep(3000); }
      const end = async () => { await page.evaluate(() => { window.__race.over = true; }); await page.waitForFunction(() => window.__home.state.launch.status !== 'waiting', { timeout: 30000, polling: 50 }); await sleep(Number(inputs.after) * 1000); };
      if (inputs.film === 'yes') row.film = await film(cdp, path.join(out, tag + '_back'), end); else await end();
      Object.assign(row, backOf(await page.evaluate(() => { window.__race.on = false; return window.__race.rows; })) || {}); await page.screenshot({ path: path.join(out, tag + '_after.jpg'), quality: 85 }); row.after = await read(); rows.push(row);
      log(`${name}: race ${k + 1}, ${cards[k] ? cards[k].free / 1e6 + ' MB said to be free' : 'nothing said of the card'}: in the race ${say(row.race)}; the world drew ${row.frames === null ? 'nothing' : row.frames + ' times'} in its last 2 s, and its page worked ${row.script} % of 5 s`);
      log(`${name}:   back: the hub draws after ${row.draws} s, nothing lies over it after ${row.clear} s, longest gap ${row.longest} ms, ${row.same ? 'the same world' : 'a new world'}; then ${say(row.after)}`); if (row.draws === null || row.clear === null) fault('the hub was not seen again within ' + inputs.after + ' s');
    }
    const builder = inputs.builder && inputs.builder !== 'no' ? await over(page, { name, out, log, fault, spoil: inputs.builder === 'spoilt' }) : null;
    fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ settings: inputs, checkout: root, at: new Date().toISOString(), open, come, rows, builder, errors: [...errors] }, null, 1)); for (const e of errors) { if (inputs.lose !== 'no' && /lost|destroyed/i.test(e)) log('said, as is right: ' + e); else fault(e); }
    return bad;
  } finally { try { if (browser) await browser.close(); } finally { srv.close(); srv.closeAllConnections(); } }
}
async function run({ inputs, out, log }) {
  const roots = String(inputs.checkouts || '').split(',').map((x) => x.trim()).filter(Boolean).map((x) => path.resolve(x)), cards = cardsOf(inputs.free); if (!roots.length || !cards.length) throw refuse('checkouts and free: at least one each');
  for (const r of roots) if (!fs.existsSync(path.join(r, 'app/home/index.html'))) throw refuse(r + ' has no app/home/index.html'); fs.mkdirSync(out, { recursive: true }); const game = inputs['cars-from'] ? carsOf(inputs['cars-from'], /t180/i) : null; let bad = 0;
  for (const r of roots) bad = (await one(r, { inputs, out, log, game, cards })) || bad; return bad;
}
module.exports = { run, backOf, cardsOf, standIn, film, leftIn: () => [] };
