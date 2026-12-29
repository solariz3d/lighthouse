'use strict';
/* frame-times: how long the hub takes to open and how long its frames are: while the areas come in after it, through a full turn of the ring, and through
 * one loop of the idle cameras, and in free flight over the map (flight.js). A frame is the time between two animation frames of the page, taken by a recorder put in before the page's own scripts.
 * With sheet yes it makes the cost sheet in their place: what each part of a frame costs (cost.js takes the frames, sheet.js does the arithmetic).
 * With opening yes it shows the opening second by second: what the page was doing, and for which file or area (opening.js).
 * With lanes yes, or a change given to beside, the frames are taken running: script, the browser's drawing process and the card read apart, and a change
 * set beside the page as it ships (lanes.js).
 * With memory yes no frame is timed: what the open hub holds is listed by size, with who made it (memory.js).
 * With holds yes: memory by process and by owner as the hub is met, and the steps its first minute kept (holds.js).
 * With trace yes the hub is opened and left alone, and the longest stops of its first minute are named thread by thread from the browser's own trace (trace.js). */
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const { openHub, isHub } = require('../../lib/hubworld.js');
const T = require('../../lib/tree.js');
const cost = require('./cost.js');
const S = require('./sheet.js');
const { opening } = require('./opening.js');
const { lanes, changeOf } = require('./lanes.js');
const flight = require('./flight.js');
const { memory, asked: memoryAsked } = require('./memory.js');
const { trace } = require('./trace.js');
const { holds } = require('./holds.js');

/** "x,y,z; x,y,z; ...": a flight of one's own, in the world's metres */
const lineOf = (text) => { const l = text.split(';').map((p) => p.trim()).filter(Boolean).map((p) => p.split(',').map(Number)); if (l.length < 2 || l.some((p) => p.length !== 3 || !p.every(Number.isFinite))) throw T.refuse('flight-path is two or more points x,y,z with ; between them'); return l; };
const PHASES = ['open', 'after', 'flight1', 'flight2', 'turn', 'idle'], LONG = 50, HIS = ['acs.exe', 't180-track-builder.exe', 't-180 hub preview.exe'], sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RECORDER = `(() => { const R = window.__rec = { phase: 'open', last: 0, f: {}, tris: {}, calls: {} };
  const tick = (t) => { if (R.last) (R.f[R.phase] = R.f[R.phase] || []).push(t - R.last); R.last = t;
    const i = window.__W && window.__W.renderer && window.__W.renderer.info; if (i && i.render) { R.tris[R.phase] = Math.max(R.tris[R.phase] || 0, i.render.triangles || 0); R.calls[R.phase] = Math.max(R.calls[R.phase] || 0, i.render.drawCalls || 0); }
    requestAnimationFrame(tick); }; requestAnimationFrame(tick); })();`;

/** { frames, median, p95, longest, over } of a list of frame times in ms. */
function sums(list) {
  const a = [...list].sort((x, y) => x - y), at = (q) => a[Math.min(a.length - 1, Math.floor(q * a.length))], r = (x) => (x === undefined ? null : +x.toFixed(1));
  return { frames: a.length, median: r(at(0.5)), p95: r(at(0.95)), longest: r(a.at(-1)), over: a.filter((x) => x > LONG).length };
}
const running = () => { const r = spawnSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error('the list of running programs could not be read'); const l = r.stdout.toLowerCase(); return HIS.filter((n) => l.includes('"' + n + '"')); };
/** looks every two seconds, in one small process of its own, for programs by name; opened(name) is called once when one is there, and with '' when the look itself ended. Gives back what ends it */
function watch(names, opened) {
  const list = names.map((n) => "'" + n.replace(/\.exe$/i, '').replace(/'/g, "''") + "'").join(','), p = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', `while ($true) { $p = Get-Process -Name ${list} -ErrorAction SilentlyContinue | Select-Object -First 1; if ($p) { $p.Name; exit 0 }; Start-Sleep -Seconds 2 }`], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  let said = '', on = true; const end = () => { if (on) { on = false; opened(said.trim()); } }; p.stdout.on('data', (b) => { said += b; }); p.on('error', end); p.on('close', end);
  return () => { on = false; p.kill(); };
}
const gpu = () => { const r = spawnSync('nvidia-smi', ['--query-gpu=utilization.gpu,name', '--format=csv,noheader,nounits'], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) return null; const [u, name] = r.stdout.trim().split(', '); return { use: Number(u), name }; };
async function quiet(log, minutes) {   // three calm looks at the graphics card in a row
  for (let calm = 0, end = Date.now() + minutes * 60000; ;) { const g = gpu(); if (!g) { log('note: the graphics card\'s load could not be read'); return null; } calm = g.use <= 15 ? calm + 1 : 0; if (calm >= 3) return g; if (Date.now() > end) throw T.refuse(`the graphics card was not quiet in ${minutes} minutes (${g.use} % now)`); await sleep(1500); }
}

async function one(root, { inputs, spike, folder = null }) {
  const uncapped = inputs.rate === 'uncapped', flies = T.list(inputs.phases).includes('flight'), [w, h] = inputs.window.split('x').map(Number);
  const hub = await openHub({ root, ac: inputs['cars-from'], cars: Number(inputs.cars), px: [w, h], scale: Number(inputs.scale), date: inputs.clock === 'now' ? '' : inputs.clock, still: false, inject: flies ? RECORDER + '\n' + flight.PIPES : RECORDER, ...(flies ? { hold: true, patches: flight.PATCHES } : {}), flags: [...(uncapped ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []), ...(folder ? ['--user-data-dir=' + folder] : [])] });
  try {
    const { page } = hub, want = T.list(inputs.phases), phase = (p) => page.evaluate((x) => { window.__rec.phase = x; }, p), out = {};
    const opened = await page.evaluate(() => Math.round(window.__openMs));
    await phase('after');   // the areas load once the hub is drawn: this is where they would be felt
    await page.evaluate(async () => { const W = window.__W, D = window.__desert; await Promise.all([W.sharpDone, W.looksWarm]); if (D && D.areas && D.areas.settled) await D.areas.settled(); }); await sleep(3000);   // the cars' full pictures and looks too: their loading belongs here, not to the turn
    if (flies) out.flight = await flight.fly(page, { root, speed: Number(inputs['flight-speed']), stall: spike, pace: Number(inputs['flight-pace']), rate: inputs.rate, setPhase: phase, ...(inputs['flight-path'] ? { line: lineOf(inputs['flight-path']) } : {}) });   // before the others: an idle shot asks for near versions, and the first pass has to meet them unbuilt
    if (want.includes('turn')) {
      await phase('turn');
      if (spike) await page.evaluate((ms) => setTimeout(() => { const t = performance.now(); while (performance.now() - t < ms); }, 1500), spike);
      out.stops = await page.evaluate(async () => { const W = window.__W, frame = () => new Promise((r) => requestAnimationFrame(r)), at = () => W.camera.matrixWorld.elements.join(); let stops = 0;
        for (let i = 1; i <= W.n; i++) { W.go(i % W.n); const from = at(), t0 = performance.now(); let was = from, still = 0, moved = false; while (performance.now() - t0 < 8000) { await frame(); const now = at(); if (now !== was) { moved = true; still = performance.now(); } else if (moved && performance.now() - still > 250) break; was = now; } if (moved) stops++; }
        return stops + ' of ' + W.n; });
    }
    if (want.includes('idle')) {
      await phase('rest'); await page.evaluate(() => window.__W.idle.start());
      const started = await page.waitForFunction(() => window.__W.idle.state().state === 'run', { timeout: 10000 }).then(() => true, () => false);
      if (!started) throw new Error('the idle cameras did not start'); await phase('idle');
      // one loop is as many shots as the table is long, in whatever order they come: the count of shots shown falls back to its start. A director that
      // picks its shots says which row of the table each is (index), and may go back to the hub when no shot is ready: that ends the loop and is said
      const idle = await page.evaluate(async (limit) => { const W = window.__W, seen = new Set(), rows = new Set(), t0 = performance.now(); let was = 0, picks = false;
        for (;;) { await new Promise((r) => requestAnimationFrame(r)); const s = W.idle.state(); picks = picks || Number.isInteger(s.index);
          if (s.state !== 'run') { if (!picks) throw new Error('the idle cameras stopped'); return { shots: seen.size, rows: rows.size, back: true }; }
          seen.add(s.shot); if (s.index >= 0) rows.add(s.index);
          if (s.shot < was || performance.now() - t0 > limit) return { shots: seen.size, rows: rows.size, back: false }; was = s.shot; } }, Number(inputs['idle-seconds']) * 1000);
      out.shots = idle.shots; if (idle.rows) out.shotRows = idle.rows; if (idle.back) out.idleBack = true;
    }
    await phase('end');
    const R = await page.evaluate(() => window.__rec);
    return { opened, ...out, cars: hub.world.n, phases: Object.fromEntries(PHASES.filter((p) => R.f[p]).map((p) => [p, { ...sums(R.f[p]), triangles: R.tris[p], draws: R.calls[p] }])), errors: hub.errors.filter((e) => !/^warn/.test(e)), long: Object.fromEntries(PHASES.map((p) => [p, (R.f[p] || []).filter((x) => x > 25).map((x) => +x.toFixed(1))])) };
  } finally { await hub.close(); }
}

async function run(asked) { const ends = []; try { return await timed(asked, ends); } finally { ends.forEach((end) => end()); } }
async function timed({ inputs, out, log }, ends) {
  const roots = T.list(inputs.checkouts).map((r) => path.resolve(r)), times = Number(inputs.times), spike = Number(inputs.spike);
  for (const r of roots) if (!isHub(r)) throw T.refuse(r + ' is not a T-180 checkout: no app/home/world there');
  if (!/^\d+x\d+$/.test(inputs.window)) throw T.refuse('window is like 1600x900');
  for (const p of T.list(inputs.phases)) if (!['turn', 'idle', 'flight'].includes(p)) throw T.refuse('phases are turn, idle and flight; the opening is always timed');
  if (!(times > 0) || !(spike >= 0)) throw T.refuse('times and spike are numbers');
  if (inputs['flight-path']) lineOf(inputs['flight-path']);
  if (!(Number(inputs['flight-speed']) > 0) || !(Number(inputs['flight-bar']) >= 0)) throw T.refuse('flight-speed (above 0) and flight-bar are numbers');
  if (!(Number(inputs['flight-pace']) >= 0 && Number(inputs['flight-pace']) <= 100)) throw T.refuse('flight-pace is ms a frame, from 0 (none) to 100');
  const asSheet = inputs.sheet === 'yes', asOpening = inputs.opening === 'yes';
  if (asSheet && (!(Number(inputs.frames) >= 3) || !(Number(inputs.plant) >= 0) || !(Number(inputs['settle-seconds']) > 0))) throw T.refuse('frames (3 or more), plant and settle-seconds are numbers');
  const mine = cost.own(inputs.eyes); if (mine.length) inputs.places = mine.join(',');
  if (asSheet) for (const p of T.list(inputs.places)) if (!cost.PLACES[p]) throw T.refuse('places are ' + Object.keys(cost.PLACES).join(', ') + ', with commas');
  const asLanes = inputs.lanes === 'yes' || !!changeOf(inputs.beside);
  const two = asLanes && !!(changeOf(inputs.beside) || {}).second;   // beside checkout: the first as it ships, the second beside it
  if (asLanes && (roots.length !== (two ? 2 : 1) || !(Number(inputs.frames) >= 3) || !(Number(inputs.plant) >= 0) || !(Number(inputs['settle-seconds']) > 0))) throw T.refuse('the lanes take one checkout, or two with beside checkout; frames (3 or more), plant and settle-seconds are numbers');
  if (inputs['trace-read']) {   // finished traces read again: no browser, no slot and no hold. The frames over the mark, by when and by what was coming in
    if (!(Number(inputs['trace-over']) > 0)) throw T.refuse('trace-over is ms, above 0');
    require('./trace.js').again(T.list(inputs['trace-read']).map((f) => path.resolve(f)), Number(inputs['trace-over'])).forEach((l) => log(l)); return 0;
  }
  if (inputs.memory === 'yes') {   // no frame is timed, so it takes an ordinary slot (memory.js) and not the quiet hold below
    memoryAsked(inputs); let bad = 0; for (const root of roots) { log(`${path.basename(root)}: what the open hub holds`); bad = Math.max(bad, await memory(root, { inputs, out, log, name: roots.length > 1 ? 'memory-' + path.basename(root) : 'memory' })); }
    return bad;
  }
  const strict = inputs.quiet === 'yes', asBuilder = inputs.page === 'builder'; if (inputs.rate === 'both' && !asBuilder) throw T.refuse('rate both is for page builder');
  if (strict) { const on = running(); if (on.length) throw T.refuse(on.join(' and ') + ' is running: no timing while his game or hub is open');
    require(path.join(__dirname, '../../../tools/heavy-run.js')).hold({ cmd: 'frame times ' + roots.map((r) => path.basename(r)).join(', '), exclusive: true, timing: true });
    ends.push(watch(HIS, (name) => { log((name ? name + ' was opened' : 'the look for his game and hub ended') + ': stopped, no figure from this run'); process.exit(2); })); }   // the browser and the hold end with this process
  if (asBuilder) { if (!strict) T.beHeavy([{ cargo: true, node: [] }], 'builder frame times'); if (strict) await quiet(log, 5); let bad = 0; for (const rate of inputs.rate === 'both' ? ['paced', 'uncapped'] : [inputs.rate]) for (const r of roots) bad = Math.max(bad, await require('./builder.js').builder(r, { inputs: { ...inputs, rate }, out, log })); return bad; }   // what drawing costs with the world under the road
  let wrong = 0;   // the exit of the opening and of the sheet
  if (inputs.holds === 'yes') {   // exit 1 on a fault of the page
    if (!/^\d+,\d+,\d+$/.test(inputs['holds-seconds']) || !/^[1-9]$/.test(inputs['holds-again']) || !(Number(inputs['holds-screen']) >= 0) || !(Number(inputs['holds-held']) >= 0) || !(Number(inputs['holds-every']) >= 1) || !(Number(inputs['holds-step']) > 0)) throw T.refuse('holds-seconds is three numbers with commas, holds-again 1 to 9; holds-every, holds-step, holds-screen and holds-held are numbers');
    if (strict) { await quiet(log, 5); if (running().length) throw T.refuse('his game or hub was opened: stopped'); }
    if (inputs['holds-begun-by'] && !fs.existsSync(path.join(inputs['holds-begun-by'], 'app/home/world/world.js'))) throw T.refuse('holds-begun-by is the folder of a checkout of the hub');
    return holds(roots, { openHub, inputs, out, log });
  }
  if (inputs.trace === 'yes') {   // the first minute as it is met: the stops named from the browser's own trace, and what a middle frame takes on each thread. Exit 1 on a fault of the page, or a trace that lost events
    if (roots.length !== 1 || !(Number(inputs['trace-seconds']) > 0 && Number(inputs['trace-seconds']) <= 240) || !(Number(inputs['trace-stops']) >= 1)) throw T.refuse('the trace takes one checkout; trace-seconds is 1 to 240 and trace-stops 1 or more');
    if (strict) { await quiet(log, 5); if (running().length) throw T.refuse('his game or hub was opened: stopped'); }
    log(`${path.basename(roots[0])}: the first ${inputs['trace-seconds']} s after the hub is shown, traced`);
    const r = await trace(roots[0], { openHub, inputs, out, log }); r.said.forEach((l) => log(l)); r.errors.slice(0, 5).forEach((e) => log('  FAULT ' + e));
    return r.errors.length || r.about.lost ? 1 : 0;
  }
  if (asLanes) {   // frames running: the lanes at each place, and a change beside the page as it ships. Exit 1 when the planted control did not hold
    if (strict) { await quiet(log, 5); if (running().length) throw T.refuse('his game or hub was opened: stopped'); }
    log(`${path.basename(roots[0])}: frames running${inputs.lanes === 'yes' ? ', the lanes read apart' : ''}${changeOf(inputs.beside) ? ', and ' + changeOf(inputs.beside).what + ' beside the page as it ships' : ''}`);
    const r = await lanes(roots[0], { inputs, out, log, second: two ? roots[1] : null }); r.said.split('\n').forEach((l) => log(l)); r.errors.slice(0, 5).forEach((e) => log('  FAULT ' + e));
    return r.errors.length || r.table.missing || r.table.lanes.some((p) => p.planted && !p.planted.control) ? 1 : 0;
  }
  if (asOpening) {   // the opening second by second: a first opening and a second for each round, and the big files; its own settings under their plain names
    for (const root of roots) {
      if (strict) { await quiet(log, 5); if (running().length) throw T.refuse('his game or hub was opened: stopped'); }
      const to = roots.length > 1 ? path.join(out, path.basename(root)) : out; fs.mkdirSync(to, { recursive: true }); log(`${path.basename(root)}: the opening, second by second`);
      const r = await opening({ openHub, root, out: to, log, inputs: { ...inputs, plant: inputs['opening-plant'], until: inputs['opening-until'], keep: inputs['opening-keep'], profile: inputs['opening-profile'], second: inputs['opening-second'], browser: inputs['opening-browser'], lost: inputs['opening-lost'] } });
      for (const e of [...new Set(r.rows.flatMap((x) => x.errors))].slice(0, 5)) log('  FAULT ' + e);
      if (!r.ok) wrong = 1;
    }
    if (!asSheet) return wrong;
  }
  if (asSheet) {   // the cost sheet: one for each checkout, its frames and its table kept, the table said
    for (const root of roots) {
      if (strict) { await quiet(log, 5); if (running().length) throw T.refuse('his game or hub was opened: stopped'); }
      log(`${path.basename(root)}: the cost sheet, ${inputs.frames} frames a row${Number(inputs.plant) ? ', ' + inputs.plant + ' ms planted' : ''}`);
      const raw = await cost.sheet(root, { inputs, log }), table = S.table(raw), name = roots.length > 1 ? 'sheet-' + path.basename(root) : 'sheet', said = S.text(table), faults = [...new Set(raw.openings.flatMap((o) => o.errors || []))];
      fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ settings: inputs, checkout: root, at: new Date().toISOString(), card: gpu(), raw, table }, null, 1)); fs.writeFileSync(path.join(out, name + '.txt'), said + '\n');
      said.split('\n').forEach((l) => log(l)); faults.slice(0, 5).forEach((e) => log('  FAULT ' + e));
      if (faults.length || (table.planted && !table.planted.ok)) wrong = 1;
    }
    return wrong;
  }
  const rows = [], kept = inputs['same-browser'] === 'yes' ? (root) => path.join(out, 'browser-' + (roots.indexOf(root) + 1)) : () => null, drop = () => roots.map(kept).filter(Boolean).forEach((f) => fs.rmSync(f, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 })); drop();
  try { for (let k = 0; k < times; k++) for (const root of k % 2 ? [...roots].reverse() : roots) {   // turned about each round, so a drift falls on both
    const card = strict ? await quiet(log, 5) : gpu(); if (strict && running().length) throw T.refuse('his game or hub was opened: stopped');
    const r = await one(root, { inputs, spike, folder: kept(root) }); rows.push({ checkout: root, round: k + 1, at: new Date().toISOString(), card, ...r });
    fs.writeFileSync(path.join(out, 'times.json'), JSON.stringify({ settings: inputs, rows }, null, 1));
    log(`${path.basename(root)}, round ${k + 1}: open ${(r.opened / 1000).toFixed(1)} s, ${r.cars} cars${r.stops ? ', stopped at ' + r.stops : ''}${r.shots ? ', ' + r.shots + ' idle shots' : ''}${r.shotRows ? ' from ' + r.shotRows + ' rows of the table' : ''}${r.idleBack ? ', then the cameras went back to the hub by themselves' : ''}`);
    for (const [p, s] of Object.entries(r.phases)) log(`  ${p.padEnd(6)} ${/^flight/.test(p) ? flight.rateOf(r.flight) + ', ' : ''}median ${s.median}  p95 ${s.p95}  longest ${s.longest} ms, ${s.over} over ${LONG}  (${s.frames} frames; at most ${((s.triangles || 0) / 1e6).toFixed(2)} M triangles, ${s.draws || 0} draws)`);
    if (r.flight) flight.text(r.flight).forEach((l) => log(l));
    for (const e of [...new Set(r.errors)].slice(0, 5)) log('  FAULT ' + e);
  } } finally { drop(); }
  const p95 = Number(inputs['p95-bar']), bad = rows.flatMap((r) => ['after', 'turn', 'idle'].filter((p) => r.phases[p]).flatMap((p) => [r.phases[p].over ? `${path.basename(r.checkout)} round ${r.round} ${p}: ${r.phases[p].over} frames over ${LONG} ms` : '', p === 'turn' && p95 && r.phases[p].p95 > p95 ? `${path.basename(r.checkout)} round ${r.round}: the turn's p95 is ${r.phases[p].p95} ms, over ${p95}` : ''])).filter(Boolean);
  for (const r of rows) if (r.flight) bad.push(...flight.over(r.flight, Number(inputs['flight-bar'])).map((b) => `${path.basename(r.checkout)} round ${r.round} ${b}`));
  bad.forEach((b) => log('OVER THE BAR ' + b));
  return bad.length || rows.some((r) => r.errors.length) ? 1 : 0;
}
module.exports = { run, watch, HIS, sums, leftIn: () => [] };
