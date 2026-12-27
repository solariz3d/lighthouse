'use strict';
/* car-change: another car is chosen in the hub, by turns in two checkouts: the frames of the seconds after it, what of the sound's work fell into the slow ones, and how long a click on Start takes until the engine turns.
 * The steps of the sound are read at the browser's own doors (AudioContext, AudioBuffer, Worker), so an old checkout and a new one are read alike and no file of theirs is changed for it. */
const fs = require('fs'), path = require('path');
const { launch } = require('../../lib/hubworld.js'), { refuse } = require('../../lib/tree.js'), { serve, gameCars, carsOf } = require('../../pictures/app-page/run.js'), { standIn } = require('../there-and-back/run.js');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), OPENS = 120;
const BARE = { file: '/world/areas/index.js', from: 'const left = [...order]; while (left.length) {', to: 'const left = []; while (left.length) {' };

/** Runs in the page before its own scripts: every frame's length, every step of the sound, and what the browser says of its long frames. */
function watch() {
  const C = window.__cc = { frames: [], steps: [], long: [], start: null }, note = (t, ms, what) => C.steps.push([t, ms, what]), timed = (o, k, what) => { const was = o[k]; o[k] = function (...a) { const t = performance.now(); try { return was.apply(this, a); } finally { note(t, performance.now() - t, what); } }; };
  let last = performance.now(); const go = () => { const n = performance.now(); C.frames.push([n, n - last]); last = n; requestAnimationFrame(go); }; requestAnimationFrame(go);
  if (window.AudioContext) { timed(BaseAudioContext.prototype, 'createBuffer', 'a sample put in the room'); timed(AudioBuffer.prototype, 'copyToChannel', 'a sample copied'); const A = window.AudioContext; window.AudioContext = class extends A { constructor(...a) { const t = performance.now(); super(...a); note(t, performance.now() - t, 'the room opened'); } }; }
  const W = window.Worker; window.Worker = class extends W { constructor(u, o) { super(u, o); if (!/bank-worker/.test(String(u))) return; let from = null; const send = this.postMessage.bind(this);
    this.postMessage = (m, x) => { if (m && m.says !== undefined) { from = performance.now(); note(from, 0, 'a bank asked for'); } if (m && m.bytes) note(performance.now(), 0, `a piece of ${(m.bytes.byteLength / 1e6).toFixed(1)} MB handed on`); return send(m, x); };
    this.addEventListener('message', (e) => { const t = performance.now(), d = e.data; if (d && (d.voice || d.ok === false)) note(from === null ? t : from, from === null ? 0 : t - from, 'read and unpacked off the page'); }); } };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) C.long.push([e.startTime, e.duration, e.scripts.map((s) => `${(s.sourceURL || '').split('/').pop()} ${s.sourceFunctionName} ${Math.round(s.duration)}`).join('; ')]); }).observe({ type: 'long-animation-frame', buffered: true }); } catch (e) { /* a browser without it tells the rest */ }
}
const at = (g, q) => (g.length ? g[Math.min(g.length - 1, Math.floor(g.length * q))] : 0), r1 = (x) => Math.round(x * 10) / 10;
/** frame lengths -> how many, the middle, 95 and 99 in a hundred, the longest, and how many over `slow` */
function told(lengths, slow) { const g = [...lengths].sort((a, b) => a - b); return { frames: g.length, middle: r1(at(g, 0.5)), p95: r1(at(g, 0.95)), p99: r1(at(g, 0.99)), longest: r1(g.at(-1) || 0), slow: g.filter((x) => x > slow).length }; }
/** the frames over `slow`, each with the steps of the sound that touch it: [{ at, ms, sound: [...], long }] (at: ms after `from`) */
function slowOnes({ frames, steps, long }, from, slow) { return frames.filter((f) => f[1] > slow).map(([t, ms]) => { const a = t - ms, n = new Map(); for (const [s, d, what] of steps) if (s <= t && s + d >= a) { const k = n.get(what) || [0, 0]; k[0]++; k[1] += Math.min(t, s + d) - Math.max(a, s); n.set(what, k); }
  const l = long.find((x) => x[0] < t && x[0] + x[1] > a + 1); return { at: Math.round(t - from), ms: r1(ms), sound: [...n].map(([what, [k, d]]) => `${what}${k > 1 ? ' x' + k : ''} ${r1(d)}`), ...(l ? { long: l[2] } : {}) }; }); }
const say = (s) => `${s.frames} frames, middle ${s.middle}, 95 % ${s.p95}, 99 % ${s.p99}, longest ${s.longest} ms, slow ${s.slow}`;
/** before, after -> before, after, after, before: every second round the other way about */
const roundsOf = (trees, n) => Array.from({ length: n }, (_, k) => (k % 2 ? [...trees].reverse() : trees)).flat();

async function one(root, tag, { inputs, log, game }) {
  const slow = Number(inputs.slow), [w, h] = inputs.window.split('x').map(Number), res = { tag, root, choices: [], clicks: [], faults: [] }, fault = (l) => { res.faults.push(l); log(`FAULT ${tag}: ${l}`); }; let bare = inputs.places !== 'none', browser = null;
  const srv = await serve(root, game, (u, b) => { if (bare || !u.endsWith(BARE.file)) return b; const t = b.toString(); if (t.split(BARE.from).length !== 2) throw refuse('places=none: the line that makes the far places is not in this checkout'); return Buffer.from(t.replace(BARE.from, BARE.to)); });
  try {
    browser = await launch([w, h]); const page = await browser.newPage(); page.on('pageerror', (e) => fault('the page threw: ' + String((e && e.message) || e).slice(0, 300))); page.on('console', (m) => { if (/hub's sound|stays silent/.test(m.text())) fault(m.text().slice(0, 200)); });
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await page.evaluateOnNewDocument(gameCars); if (inputs.race === 'yes') await page.evaluateOnNewDocument(standIn, { free: 11e9, total: 16e9 }); await page.evaluateOnNewDocument(watch);
    await page.goto(`http://127.0.0.1:${srv.address().port}/${inputs.page}`, { waitUntil: 'load' }); await page.evaluate(() => { document.title = 'zz-headless-test'; });
    await page.waitForFunction(() => { const e = document.querySelector('#drive-world t180-world'); if (!e || !e.W || !e.W.drawnWhole) return false; if (!window.__up) { window.__up = 1; e.W.drawnWhole.then(() => { window.__up = 2; }); } return window.__up === 2 && !document.body.dataset.opening; }, { timeout: OPENS * 1000, polling: 'raf' });
    res.shown = Math.round(await page.evaluate(() => performance.now())); log(`${tag}: the hub shows at ${res.shown} ms`);
    const start = async (what) => {
      const from = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /start vehicle/i.test(x.textContent) && x.offsetParent), H = document.querySelector('#drive-world t180-world')._hand; if (!b) return null; window.__cc.start = null; const t = performance.now(), look = () => { if (H.cars.running().length) window.__cc.start = performance.now() - t; else requestAnimationFrame(look); }; b.click(); look(); return t; });
      if (from === null) { fault(`${what}: no Start button`); return; } await page.waitForFunction(() => window.__cc.start !== null, { timeout: 20000, polling: 'raf' }).catch(() => {}); await sleep(Number(inputs.listen) * 1000);
      const r = await page.evaluate((f) => { const e = document.querySelector('#drive-world t180-world'), i = e._hand.cars.running()[0], q = i === undefined ? null : e._hand.heard(i), room = e._hand.room && e._hand.room(), C = window.__cc, frames = C.frames.filter((x) => x[0] > f); return { ms: C.start, rpm: q ? Math.round(q.rpm) : 0, state: q && q.state, room: room ? room.ctx.state : 'none', frames, steps: C.steps.filter((x) => x[0] + x[1] > f), long: C.long.filter((x) => x[0] + x[1] > f) }; }, from);
      const row = { what, ms: r.ms === null ? null : Math.round(r.ms), rpm: r.rpm, state: r.state, room: r.room, ...told(r.frames.map((x) => x[1]), slow), slowOnes: slowOnes(r, from, slow), lengths: r.frames.map((x) => r1(x[1])) }; res.clicks.push(row);
      log(`${tag}: ${what}: click to engine ${row.ms === null ? 'NEVER' : row.ms + ' ms'}; heard ${row.rpm} turns (${row.state}), the room ${row.room}; from the click on ${say(row)}`); if (row.ms === null) fault(`${what}: the engine never turned`); else if (!row.rpm || row.room !== 'running') fault(`${what}: the engine is said to run and is not heard`); };
    await sleep(1500);
    for (let k = 1; k <= Number(inputs.choices); k++) {
      const from = await page.evaluate((n) => { const H = window.__home, c = H.state.cars; H.selectCar(c[n % c.length].id); return performance.now(); }, k); await sleep(Number(inputs.stay) * 1000);
      const r = await page.evaluate((f) => { const C = window.__cc; return { frames: C.frames.filter((x) => x[0] > f), steps: C.steps.filter((x) => x[0] + x[1] > f), long: C.long.filter((x) => x[0] + x[1] > f) }; }, from);
      const row = { car: k + 1, ...told(r.frames.map((x) => x[1]), slow), slowOnes: slowOnes(r, from, slow), steps: r.steps.map((x) => [Math.round(x[0] - from), r1(x[1]), x[2]]), lengths: r.frames.map((x) => r1(x[1])) }; res.choices.push(row);
      log(`${tag}: car ${k + 1} chosen: ${say(row)}`); for (const s of row.slowOnes) log(`      at ${s.at}: ${s.ms} ms; sound: ${s.sound.join(', ') || 'nothing'}${s.long ? '; ' + s.long.slice(0, 260) : ''}`); await start(`car ${k + 1}`); }
    if (inputs.race === 'yes') { const id = await page.evaluate(() => { const e = document.querySelector('#drive-world t180-world'); e.__cc = 1; document.querySelector('#drive').click(); return 1; });
      await page.waitForFunction(() => window.__home.state.launch.status === 'waiting', { timeout: 30000 }); await sleep(5000); const n = await page.evaluate(() => window.__cc.steps.length); await sleep(4000); if (await page.evaluate((k) => window.__cc.steps.length > k, n)) fault('the sound works on during the race');
      await page.evaluate(() => { window.__race.over = true; }); await page.waitForFunction(() => { const e = document.querySelector('#drive-world t180-world'), ld = document.querySelector('.ld'); return window.__home.state.launch.status !== 'waiting' && e && e._loop && e._loop.state().shown && (!ld || ld.hidden); }, { timeout: 60000, polling: 'raf' });
      log(`${tag}: back from the race, ${await page.evaluate(() => (document.querySelector('#drive-world t180-world').__cc ? 'the same hub' : 'a new hub'))}`); await start('after the race'); }
  } finally { if (browser) await browser.close(); srv.close(); srv.closeAllConnections(); }
  return res;
}
async function run({ inputs, out, log }) {
  const trees = inputs.checkouts.split(',').map((x) => path.resolve(x.trim())), names = trees.map((t) => path.basename(t)); const file0 = inputs.page.replace(/[?#].*$/, ''); for (const t of trees) if (!fs.existsSync(path.join(t, file0))) throw refuse(`no ${file0} in ${t}`);
  if (new Set(names).size !== names.length) throw refuse('two checkouts of one name'); for (const k of ['turns', 'choices', 'stay', 'listen', 'slow']) if (!(Number(inputs[k]) >= 0) || inputs[k] === '') throw refuse(`${k} is a number, not ${inputs[k]}`); if (!/^\d+x\d+$/.test(inputs.window)) throw refuse('window is <w>x<h>');
  fs.mkdirSync(out, { recursive: true }); const game = carsOf(inputs['cars-from'], /t180/i), all = [], file = path.join(out, 'car-change.json');
  for (const [k, root] of roundsOf(trees, Number(inputs.turns)).entries()) { all.push(await one(root, `${path.basename(root)} ${k + 1}`, { inputs, log, game })); fs.writeFileSync(file, JSON.stringify(all)); }
  for (const root of trees) { const mine = all.filter((x) => x.root === root), slow = Number(inputs.slow), sum = (rows) => say(told(rows.flatMap((r) => r.lengths), slow));
    log(`${path.basename(root)}, ${mine.length} openings: after a choice: ${sum(mine.flatMap((x) => x.choices))}`); log(`${path.basename(root)}:   from the click on: ${sum(mine.flatMap((x) => x.clicks))}; click to engine, ms: ${mine.flatMap((x) => x.clicks.map((c) => (c.ms === null ? 'never' : c.ms))).join(', ')}`); }
  log(file); return all.some((x) => x.faults.length) ? 1 : 0;
}
module.exports = { run, told, slowOnes, roundsOf };
