// node try2-stops.cjs <checkout> <out> <eyes.json> [names, comma]: one opening of the hub by night with every area in it. Unlike the joined land's own
// picture script (which it follows line for line otherwise), it waits until every area AND every roadside stop is in, says what the stops' loader holds
// (each stop's side, and any left out), and takes each picture only once the place before the eye has settled (its full version built).
// Two settings since the third try build: the moment the hub sees (else the night of try 2) and how long it may wait for everything, in seconds (else 150).
const fs = require('fs'), path = require('path'), B = 'C:/Consonance/lighthouse/consonance/benches', { openHub } = require(B + '/lib/hubworld.js'), [root, out, eyesFile, only = '', when = '2026-12-21T22:00:00', waitS = '150', idleList = '', frameList = '', frameS = '5'] = process.argv.slice(2);
if (!root || !out || !eyesFile) { console.error('usage: node try2-stops.cjs <checkout> <out> <eyes.json> [names or all] [moment] [seconds to wait]'); process.exit(2); }
const WAIT = Number(waitS) * 1000; if (!(WAIT >= 10000)) { console.error('seconds to wait: a number from 10 up'); process.exit(2); }
if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(when)) { console.error('moment: like 2026-06-21T10:30:00'); process.exit(2); }
const eyes = JSON.parse(fs.readFileSync(eyesFile, 'utf8')), pick = only === 'all' ? [] : only.split(',').filter(Boolean), all = Object.entries(eyes), want = pick.length ? pick.map((q) => all.find(([n]) => n.startsWith(q + '_'))).filter(Boolean) : all;
const LENS = 24, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1), ...a);
if (!want.length) { console.error('no eye of those names'); process.exit(2); }
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const hub = await openHub({ root, cars: 3, px: [2048, 1152], scale: 1, date: when.length === 16 ? when + ':00' : when, hold: true, patches: [], log: () => {} }), { page } = hub; say('open, the moment ' + when + ', waiting up to ' + WAIT / 1000 + ' s');
  try {
    await page.evaluate(() => { document.title = 'zz-headless-test'; });
    const aim = (pos, look) => { const v = look.map((x, i) => x - pos[i]), n = Math.hypot(...v); return page.evaluate((F) => { window.__still = F; }, { pose: { pos, dir: v.map((x) => x / n), fov: 2 * Math.atan(20.25 / 2 / LENS) * 180 / Math.PI }, ev: 0.5 }); };
    // every area and stop in, and every full version asked for so far built; or the word that it did not come in 150 s
    const settle = () => page.evaluate(async (ms) => { const f = () => new Promise((r) => requestAnimationFrame(() => r())); for (let k = 0; k < 5; k++) await f();
      return Promise.race([window.__desert.areas.settled().then(() => 'settled'), new Promise((r) => setTimeout(() => r('NOT settled in ' + ms / 1000 + ' s'), ms))]); }, WAIT);
    const stops = () => page.evaluate(() => JSON.stringify(window.__desert.areas.stops()));
    let late = false;
    await aim(want[0][1].pos, want[0][1].look);
    await page.waitForFunction(() => { const g = window.__W.scene.getObjectByName('desert-roadside'); return g && g.children.length > 0; }, { timeout: 60000, polling: 200 }).catch((e) => { say('no roadside after 60 s', e.message); process.exitCode = 5; }); say('the roadside stands');
    const first = await settle(); say('everything in:', first); if (first !== 'settled') late = true;
    say('areas left out', JSON.stringify(await page.evaluate(() => window.__desert.areas.info().failed)));
    say('stops', await stops());
    for (const [name, e] of want) { await aim(e.pos, e.look); await sleep(250); const s = await settle(); if (s !== 'settled') late = true; const from = await page.evaluate(() => window.__still.drawn || 0); await page.waitForFunction((k) => window.__still.drawn >= k, { timeout: 60000, polling: 50 }, from + 40); await sleep(400);
      const c = await page.createCDPSession(); fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from((await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 93 })).data, 'base64')); await c.detach(); say(name, s + ',', Math.round(fs.statSync(path.join(out, name + '.jpg')).size / 1024) + ' KB'); }
    // a setting since the landing: idle shots by their place in the list, with commas: each is held at its first moment (the bench holds the idle cameras' own frame) and pictured
    for (const k of idleList.split(',').filter(Boolean).map(Number)) { await page.evaluate((k) => { window.__still = { k, ev: 0 }; }, k); await sleep(250); const s2 = await settle(); if (s2 !== 'settled') late = true; const from = await page.evaluate(() => window.__still.drawn || 0); await page.waitForFunction((n) => window.__still.drawn >= n, { timeout: 60000, polling: 50 }, from + 40); await sleep(400); const nm = await page.evaluate(() => window.__still.name || '');
      const c = await page.createCDPSession(), file = 'shot_' + String(k).padStart(2, '0') + '.jpg'; fs.writeFileSync(path.join(out, file), Buffer.from((await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 })).data, 'base64')); await c.detach(); say(file, JSON.stringify(nm), s2); }
    // a setting since the landing's last order: a frame row at eyes named with commas, in this same browser run. Each eye is held, settled, and its frames taken for some seconds, twice
    // round the list so that a spell's own wander shows beside the difference between eyes. What it gives is ROUGH: nothing is held quiet for it.
    const fr = frameList.split(',').filter(Boolean); for (const n of fr) if (!eyes[n]) { say('FRAME: no eye named ' + n); process.exitCode = 2; }
    for (let round = 1; round <= 2 && fr.every((n) => eyes[n]); round++) for (const n of fr) { await aim(eyes[n].pos, eyes[n].look); await sleep(250); await settle(); const from = await page.evaluate(() => window.__still.drawn || 0); await page.waitForFunction((k) => window.__still.drawn >= k, { timeout: 60000, polling: 50 }, from + 60);
      const r = await page.evaluate((ms) => new Promise((done) => { const g = [], d0 = window.__still.drawn; let last = 0, t0 = 0; const step = () => { const a = performance.now(); if (last) g.push(a - last); else t0 = a; last = a; if (a - t0 >= ms && g.length >= 3) { g.sort((x, y) => x - y); const i = window.__W.renderer.info.render; return done({ frames: g.length, drawn: window.__still.drawn - d0, median: g[g.length >> 1], p95: g[Math.min(g.length - 1, Math.floor(0.95 * g.length))], draws: i.drawCalls, tris: i.triangles }); } requestAnimationFrame(step); }; requestAnimationFrame(step); }), Number(frameS) * 1000);
      say('FRAME', n, 'round ' + round + ':', 'median ' + r.median.toFixed(2) + ' ms, p95 ' + r.p95.toFixed(2) + ' ms, frames ' + r.frames + ' (drawn ' + r.drawn + '), draws ' + r.draws + ', triangles ' + r.tris); }
    const end = JSON.parse(await stops()); say('stops at the end', JSON.stringify(end));
    say('areas at the end', (await page.evaluate(() => JSON.stringify(window.__desert.areas.info()))).slice(0, 1800));
    const out5 = ['gaswest', 'gastown', 'gaseast', 'motel', 'visitors'].filter((k) => !end || !end.areas || !end.areas[k]);
    if (out5.length) { say('STOPS NOT IN: ' + out5.join(', ')); process.exitCode = 7; }
    if (end && end.failed && Object.keys(end.failed).length) { say('STOPS LEFT OUT: ' + JSON.stringify(end.failed).slice(0, 1500)); process.exitCode = 7; }
    if (late && !process.exitCode) process.exitCode = 6;
    const bad = [...hub.errors.filter((e) => !/^warn/.test(e)), ...hub.missing]; say('faults', JSON.stringify(bad).slice(0, 2500)); if (bad.length) process.exitCode = 4;
  } finally { await hub.close(); }
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });
