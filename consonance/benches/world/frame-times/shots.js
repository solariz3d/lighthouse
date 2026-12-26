'use strict';
/* shots.js: EVERY IDLE SHOT ON ITS OWN, by name, in one opening, with its three lanes apart, where tour.js --places idle gives one figure for a stretch of the loop.
 * The shots are stepped through by the hub's own viewer of them (idleview.js), each made ready first, then played whole at --fast times its speed, so that no part of its way is
 * left out and all of them fit in one run. For each: the middle frame, its 95th, the slowest tenth of its way, and
 *   script own    W.tick and W.render, the fastest tenth of the frames: the page's own work without its waiting; with waiting: the middle one
 *   page, browser processor time a frame of the page's process and of the browser's drawing process
 *   card          the card's own clock, each moment once
 * The hub's own camera comes first, a cost planted in script there must show, and the first shot is timed again at the end: how far the machine drifted.
 *
 *   node shots.js --hub <checkout> --out <folder> [--cars-from <game folder>] [--name shots] [--only "name;name"] [--fast 4] [--seconds 0] [--window 2560x1440] [--clock ...] [--plant 3]
 *                 [--beside yes] [--list yes] [--picture yes] [--end 330] [--again 0] [--stop-for "name;name"] [--behind 0]
 *   node shots.js --from <name>.json   the list out of a run's own file, the dearest first: also of one that was ended half way
 *   --end       so many seconds, opening and all, and it ends itself (all 73 at --fast 2: 900)
 *   --again     so many of the dearest once more at the end: how far two readings of one shot lie apart
 *   --stop-for  programs, by their name in the task list, whose opening ends the run as a game's does
 *   --behind    wait up to so many seconds, once every place stands, until the hub hides what the rock stands before (outside/behind.js), and only then time; not ready by then: ends with 6, no shot timed
 *   --list      yes: after the hub and after each shot, the draws and triangles of one frame by the part that makes them, and the card's time by pass
 *   --picture   yes: <name>.jpg, what the hub shows once it has opened, and a line on its turntables' mirror. An error the page said ends the run with 5 (a car the bench may not read is none)
 *   --only      these shots alone, by name, with ; between; none: the hub's camera alone
 *   --seconds   at least so long for each shot, the shot going round (0: once through)
 *   --beside    yes: the last shot again beside work of our own: alone, beside a folder of node tests, alone, beside a second hub drawing as fast as it can, alone. The timed
 *               browser then has the ordinary priority an app has, and the work beside it what this run was started with
 * Take the exclusive hold round it (heavy-run.js --run --exclusive --timing). It ends itself after --end, and at once when a game or the hub is opened; the list of what it has is printed then too. Cars by number only. */
const fs = require('fs'), os = require('os'), path = require('path'), { fork, spawn } = require('child_process');
const T = require('./tour.js'), { figures, busyOf, PATCH, OPENING, openingOf, install, watchCard, his, BARE } = T;

const SETTLE = 500, r2 = (x) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 100) / 100), nap = (ms) => new Promise((r) => setTimeout(r, ms));
const VIEW = { id: 'view', file: '/world/world.js', from: 'const ip = view.on() ? view.frame(dt)', to: 'window.__view = view; const ip = view.on() ? view.frame(dt * (window.__fast || 1))' };
const BEHIND = { id: 'behind', file: '/world/outside/desert.js', from: 'behind = createBehind(', to: 'behind = window.__behind = createBehind(' };
/** the slowest stretch of a spell: the highest middle frame of its tenths by time. rows as figures() takes them */
function slowest(rows, parts = 10) {
  if (!rows.length) return null; const a = rows[0][3], w = (rows[rows.length - 1][3] - a) / parts || 1, mids = [];
  for (let k = 0; k < parts; k++) { const ms = rows.filter((r) => Math.min(parts - 1, Math.floor((r[3] - a) / w)) === k).map((r) => r[0]).sort((x, y) => x - y); if (ms.length) mids.push(ms[ms.length >> 1]); }
  return Math.max(...mids);
}
/** the shots as they were met, the dearest middle frame first: not the hub's own camera, not a repeat; again: the later readings of each */
function ranked(spells) { return spells.filter((s) => !s.note && s.id !== 'the hub' && s.median != null).sort((a, b) => b.median - a.median).map((s) => ({ ...s, again: spells.filter((x) => x.id === s.id && /^again/.test(x.note || '')).map((x) => x.median) })); }
const perSec = (ms) => (ms ? Math.round(1000 / ms) : 0);
const listOf = (spells) => { const hub = spells.find((s) => s.id === 'the hub' && !s.note), line = (s, n) => `${String(n).padStart(3)}  middle ${String(s.median).padStart(6)} ms (${perSec(s.median)}/s)  slowest in a hundred ${String(r2(s.low1)).padStart(6)}  page ${s.scriptOwn} own, ${s.page} processor  card ${s.card}  ${s.draws} draws  ${s.id}${s.again && s.again.length ? '  · again ' + s.again.join(', ') : ''}`; return [...(hub ? [line(hub, '-')] : []), ...ranked(spells).map((s, i) => line(s, i + 1))]; };
/** "12 of 73 · name · 1.2 s   getting ready: 13 · other" -> { at, name, waiting } */
function readLine(s) { const m = /^(\d+) of (\d+) · (.+?) · [\d.]+ s/.exec(s), w = /getting ready: (\d+) · (.+)$/.exec(s); return { at: m ? Number(m[1]) : 0, of: m ? Number(m[2]) : 0, name: m ? m[3] : null, waiting: w ? { at: Number(w[1]), name: w[2] } : null }; }
/** asks until the answer is truthy: { got, s } with the seconds it took, or null when ms have gone by */
async function until(ask, ms, every = 250) { const a = Date.now(); for (;;) { const got = await ask(); if (got) return { got, s: r2((Date.now() - a) / 1000) }; if (Date.now() - a >= ms) return null; await nap(every); } }
/** which of these programs are open, by their name in the task list */
function openOf(names) { if (!names.length) return []; const t = require('child_process').execFileSync('tasklist', ['/fo', 'csv', '/nh'], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 24 }).toLowerCase(); return names.filter((n) => t.includes(`"${n.toLowerCase()}"`)); }
const row = (s) => `${String(s.median).padStart(6)} ms ${String(Math.round(1000 / s.median)).padStart(4)}/s  p95 ${String(s.p95).padStart(6)}  slowest tenth ${String(s.slow).padStart(6)} | script own ${s.scriptOwn} (waiting ${s.script}) page ${s.page} browser ${s.drawing} card ${s.card} | ${s.draws} draws ${(s.tris / 1e6).toFixed(2)} M${s.gpu ? ` | card ${s.gpu.load} % ${s.gpu.mhz} MHz` : ''} | ${s.id}${s.note ? ' (' + s.note + ')' : ''}`;

async function openOne({ root, ac, win, clock, bare = false, hiding = false }) {
  const { openHub } = require('../../lib/hubworld.js'), patches = [...PATCH, VIEW, ...(bare ? [BARE] : []), ...(hiding ? [BEHIND] : [])];
  const hub = await openHub({ root, ac, cars: 14, px: win.split('x').map(Number), scale: 1, date: clock, hold: true, still: false, inject: 'window.__T180_WORLD_TIMING__ = true;' + OPENING, flags: ['--disable-gpu-vsync', '--disable-frame-rate-limit', '--enable-webgpu-developer-features', '--enable-precise-memory-info'], patches });
  for (const p of patches) if (!hub.applied().includes(p.id)) { await hub.close(); throw new Error('this hub has no such line: ' + p.id); }
  await hub.page.evaluate(() => { const W = window.__W, D = window.__desert; window.__in = null; Promise.all([W.restDone, W.sharpDone, W.looksWarm, W.drawnWhole]).then(() => (D && D.areas && D.areas.settled ? D.areas.settled() : null)).then(() => { window.__in = 'in'; }, (e) => { window.__in = 'failed: ' + (e && e.message); }); });
  for (;;) { const s = await hub.page.evaluate(() => window.__in); if (s === 'in') return hub; if (s) { await hub.close(); throw new Error('the hub did not come in whole, ' + s); } await nap(500); }
}

async function shots({ root, out, ac = '', name = 'shots', only = [], none = false, fast = 4, seconds = 0, win = '2560x1440', clock = '2026-12-21T12:00:00', plant = 3, beside = false, list = false, picture = false, end = 330, again = 0, stopFor = [], behind = 0, log = console.log }) {
  const theirs = () => [...his(), ...openOf(stopFor)], on = theirs(); if (on.length) throw new Error(on.join(' and ') + ' is running: not now'); fs.mkdirSync(out, { recursive: true });
  const t00 = Date.now(), card = watchCard(), spells = []; let hub = null, load = null, ending = false;
  const stop = async (why, code) => { if (ending) return; ending = true; log(why); if (spells.length) { log('\nthe list so far, the dearest first:'); listOf(spells).forEach((l) => log(l)); } if (load) load(); if (hub) await hub.close().catch(() => {}); process.exit(code); };
  const kill = setTimeout(() => stop('ended by its own clock', 3), end * 1000), watch = setInterval(() => { const o = theirs(); if (o.length) stop(o.join(' and ') + ' was opened: stopped', 4); }, 5000);
  const keep = () => fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ name, at: new Date(t00).toISOString(), root, win, clock, fast, spells }));
  try {
    hub = await openOne({ root, ac, win, clock, hiding: behind > 0 }); const pg = hub.page, began = openingOf(await pg.evaluate(() => window.__open)); await pg.evaluate(install);
    log(`${name}: open in ${r2((Date.now() - t00) / 1000)} s, shown ${began.shown}, every place ${began.settled}; ${(await pg.evaluate(() => window.__tour.what())).cars} cars`);
    if (behind) { const h = await until(() => pg.evaluate(() => (window.__behind ? window.__behind.state().behind : 0)), behind * 1000); if (!h) return await stop(`what the rock hides was not ready ${behind} s after the last place: no shot timed`, 6); log(`  what the rock hides: ${h.got} things, ready ${h.s} s after the hub was in`); }
    const cdp = await hub.browser.target().createCDPSession(), procs = async () => (await cdp.send('SystemInfo.getProcessInfo')).processInfo, cpu = async () => { const p = await procs(), of = (t) => p.filter((x) => x.type === t).reduce((s, x) => s + x.cpuTime * 1000, 0); return { page: of('renderer'), drawing: of('GPU') }; };
    const parts = async (s) => { if (!list) return; const l = await pg.evaluate(() => window.__tour.list()); s.parts = l.parts; s.names = l.names; keep(); const rows = Object.entries(l.parts).sort((a, b) => b[1][1] - a[1][1]); log(`    by kind, one frame, the most triangles first: ` + rows.slice(0, 22).map(([k, v]) => `${k} ${v[0]} draws ${(v[1] / 1e6).toFixed(2)} M`).join(' · ')); log('    the card by pass: ' + s.passes.slice(0, 8).map((p) => `${r2(p.ms)} ${p.size} ${String(p.into).slice(0, 40)}`).join(' · ')); };
    if (picture) { const d = await pg.evaluate(() => { const W = window.__W, m = W.mirror && W.mirror.state(), b = W.scene.getObjectByName('bays-dark-bars'); return m ? `the turntables' mirror: size ${m.scale}, softness ${m.spread}, ${m.inMirror} of ${m.cars} car parts in it, ${m.failed} failed; the dark bays' bars ${b ? (b.layers.mask ? 'in it' : 'not in it') : 'not made'}` : 'no mirror'; }); log('  ' + d); await nap(1500); await pg.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 90 });
      const bad = hub.errors.filter((e) => !/^warn|not a file of the cars|status of 403/.test(e)); if (bad.length) { log(`FAULTS ${bad.length}: ${bad[0].replace(/[A-Z]:[\\/][^\s"')]+/gi, '<a file>').slice(0, 300)}`); return await stop('the page said an error as it opened', 5); } }
    const spell = async (id, ms, note = '') => { const a = Date.now(), c0 = await cpu(); await pg.evaluate(() => window.__tour.begin()); await nap(ms); const c1 = await cpu(), raw = await pg.evaluate(() => window.__tour.end()), n = raw.rows.length;
      const s = { id, note, ...figures(raw.rows, { card: busyOf(raw.spans), drawing: n ? (c1.drawing - c0.drawing) / n : null }), page: n ? r2((c1.page - c0.page) / n) : null, slow: r2(slowest(raw.rows)), draws: raw.draws, tris: raw.tris, passes: raw.passes, gpu: card.of(a + 400, Date.now()), from: a, rows: raw.rows.map((r) => r.map(r2)) }; spells.push(s); keep(); log(row(s)); return s; };
    await pg.evaluate(() => window.__tour.hold(null)); await nap(2500); const plain = await spell('the hub', 4000); await parts(plain);
    if (plant) { await pg.evaluate((ms) => { window.__plant = ms; }, plant); await nap(1000); const p = await spell('the hub, planted', 2000, plant + ' ms in script'); await pg.evaluate(() => { window.__plant = 0; }); log(`  planted ${plant} ms: script own +${r2(p.scriptOwn - plain.scriptOwn)}, the frame +${r2(p.median - plain.median)}`); }
    if (none) { await nap(1000); await spell('the hub', 4000, 'again'); return spells; }
    const now = async () => readLine(await pg.evaluate(() => window.__view.line())), key = (k) => pg.evaluate((k) => window.__view.key(k), k);
    await pg.evaluate((f) => { window.__fast = f; window.__view.open(window.__W.renderer.toneMappingExposure); }, fast);
    const ready = async () => { const end = Date.now() + 9000; let l; do { await nap(60); l = await now(); } while ((l.waiting || !l.name) && Date.now() < end); return l; };
    const table = await pg.evaluate(() => window.T180IdleShots.SHOTS.map((s) => ({ name: s.name, dur: s.dur }))), long = (n) => Math.max(seconds * 1000, 1000 * table.find((s) => s.name === n).dur / fast);
    const go = async (n) => { for (let i = 0; i <= table.length; i++) { const l = await now(); if ((l.waiting ? l.waiting.name : l.name) === n) return ready(); await key('ArrowRight'); } throw new Error('no shot of that name can be shown: ' + n); };
    for (const n of only) if (!table.some((s) => s.name === n)) throw new Error('no shot is named ' + n);
    const names = only.length ? only : table.map((s) => s.name), seen = new Set(); let first = null, last = null;
    const one = async (n, note) => { await nap(SETTLE); const s = await spell(n, long(n), note); if (!note) await parts(s); last = n; first = first || n; seen.add(n); };
    if (only.length) for (const n of names) { const l = await go(n); if (l.waiting) { log('NOT READY in 9 s: ' + n); continue; } await one(n); }
    else for (let i = 0; i < table.length; i++) { const l = await ready(); if (l.waiting) log('NOT READY in 9 s: ' + l.waiting.name); else if (seen.has(l.name)) break; else await one(l.name); await key('ArrowRight'); }
    const missed = names.filter((n) => !seen.has(n)); if (missed.length) log('not timed: ' + missed.join('; '));
    for (const s of again ? ranked(spells).slice(0, again) : []) { await go(s.id); await one(s.id, 'again, one of the dearest'); }
    if (!beside && first) { await go(first); await one(first, 'again, at the end'); }
    if (beside) {
      for (const p of await procs()) try { os.setPriority(p.id, os.constants.priority.PRIORITY_NORMAL); } catch (e) { log('  priority not set for one ' + p.type + ': ' + e.code); }
      const at = async (note, times = 1) => { for (let k = 0; k < times; k++) await spell(last, 3000, note); };
      await nap(1500); await at('alone');
      const dir = path.join(root, 'app/test'), files = fs.readdirSync(dir).filter((f) => /^world-.*\.test\.js$/.test(f) && !/puppeteer|openHub|chrome/i.test(fs.readFileSync(path.join(dir, f), 'utf8'))).map((f) => path.join(dir, f));
      const c = spawn(process.execPath, ['--test', '--test-concurrency=3', ...files], { cwd: root, stdio: 'ignore', windowsHide: true }); let done = false; c.on('exit', () => { done = true; }); load = () => c.kill();
      await nap(1500); await at('beside node tests, three at a time', 3); log(`  the tests ${done ? 'had ENDED by then' : 'were still running'} (${files.length} files)`); load(); load = null; await nap(2500); await at('alone, 2');
      const h = fork(__filename, ['--load', root, '--cars-from', ac, '--window', win, '--clock', clock], { stdio: 'ignore', windowsHide: true }); let state = ''; h.on('message', (m) => { state = m; }); h.on('exit', () => { state = state || 'gone'; }); load = () => { try { h.send('end'); } catch { h.kill(); } };
      const end = Date.now() + 90000; await nap(4000); while (!state && Date.now() < end) { await at('beside a second hub, opening'); await nap(5000); }
      log('  the second hub: ' + (state || 'still opening')); if (state === 'in') { await nap(1000); await at('beside a second hub, drawing', 3); } load(); load = null; await nap(6000); await at('alone, 3');
    }
    await pg.evaluate(() => { window.__W.renderer.toneMappingExposure = window.__view.close(); });
    const err = hub.errors.filter((e) => !/^warn/.test(e)); if (err.length) log(`FAULTS ${err.length}: ${err[0].replace(/[A-Z]:[\\/][^\s"')]+/gi, '<a file>').slice(0, 200)}`);
    log('\nthe dearest first:'); listOf(spells).forEach((l) => log(l)); return spells;
  } finally { if (ending) await new Promise(() => {});   // stop() ends the process with its own code
    clearTimeout(kill); clearInterval(watch); card.end(); if (load) load(); if (hub && !ending) await hub.close(); }
}
/** the second hub: opens without the far places, draws as fast as it can until told to end or its parent is gone */
async function asLoad(a) { let hub = null; const end = async () => { if (hub) await hub.close().catch(() => {}); process.exit(0); }; process.on('message', end); process.on('disconnect', end); setTimeout(end, 150000); hub = await openOne({ ...a, bare: true }); process.send('in'); }
module.exports = { shots, slowest, readLine, ranked, until };

if (require.main === module) { const a = process.argv.slice(2), arg = (n, d = '') => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1]; }, win = arg('window', '2560x1440'), clock = arg('clock', '2026-12-21T12:00:00'), only = arg('only').split(';').map((x) => x.trim()).filter(Boolean);
  if (arg('from')) listOf(JSON.parse(fs.readFileSync(arg('from'), 'utf8')).spells).forEach((l) => console.log(l));
  else if (arg('load')) asLoad({ root: path.resolve(arg('load')), ac: arg('cars-from'), win, clock }).catch(() => process.exit(1));
  else shots({ root: path.resolve(arg('hub')), out: path.resolve(arg('out')), ac: arg('cars-from'), name: arg('name', 'shots'), none: only[0] === 'none', only: only[0] === 'none' ? [] : only, fast: Number(arg('fast', '4')), seconds: Number(arg('seconds', '0')), win, clock, plant: Number(arg('plant', '3')), beside: arg('beside') === 'yes', list: arg('list') === 'yes', picture: arg('picture') === 'yes', end: Number(arg('end', '330')), again: Number(arg('again', '0')), behind: Number(arg('behind', '0')), stopFor: arg('stop-for').split(';').map((x) => x.trim()).filter(Boolean) }).then(() => process.exit(0), (e) => { console.error(e); process.exit(1); }); }
