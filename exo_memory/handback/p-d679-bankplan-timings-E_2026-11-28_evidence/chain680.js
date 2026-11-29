// chain680.js (pane E, D679b): the timings of A's bank-plan memo, 5602380 (d679-bankplan-cache-a) against 0ba1da9, in three holds queued one after
// another through heavy-run's own queue (no polling), the chain679.js form the packet keeps (packet_t180_bankplan_cache_on_D_2026-11-28.md, role 3):
//   S12 the fixture rows (3 runs on the tip, the 298eaf6 control), then D642 15 + 15: hold680.js under --run --exclusive --timing (first: the builder's bar)
//   S11 drag-frame, x mode: 5 rounds of 0ba1da9, 5602380 (session678.js, as registered at :400; no new A/A)
//   S13 sculpt-frame, sf mode (the hold with no slot, then two runs of mine), 0ba1da9 against 5602380, 5 + 5
// His game is checked before each hold; a game stops the chain (nothing of his closed). Each label starts "E D678 N3", which the registered round check reads.
// usage: node chain680.js
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const Q = require('./quiet678.js');
const S = path.dirname(__dirname), EV = __dirname, H = 'C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js';
const W = (s) => path.join(S, `wt-${s}`), OUT = path.join(S, 'd679b');
fs.mkdirSync(OUT, { recursive: true });
const log = (s) => { const l = `${new Date().toISOString()} ${s}`; console.log(l); fs.appendFileSync(path.join(OUT, 'chain.log'), l + '\n'); };
const env = { ...process.env, CONSONANCE_HEAVY_WAIT_MS: String(240 * 60000) }; delete env.CONSONANCE_HEAVY_RUN_TOKEN;
const run = (name, args, cwd) => new Promise((res) => { const fd = fs.openSync(path.join(OUT, `${name}.console.txt`), 'w'); const t = Date.now();
  const c = spawn(process.execPath, args, { cwd, stdio: ['ignore', fd, fd], env, windowsHide: true }); log(`started ${name}: pid ${c.pid}`);
  c.on('exit', (code) => { fs.closeSync(fd); log(`${name} exited ${code} after ${Math.round((Date.now() - t) / 1000)} s`); res(code); }); });
const gameOk = (before) => { const g = Q.games(); if (!g.ok) log(`STOPPED before ${before}: ${g.unreadable ? 'the process list could not be read' : `his game runs (${g.games.join(', ')}); nothing closed`}`); return g.ok; };
const stoppedIn = (f) => { try { return /STOPPED|NOT STARTED|failed/.test(fs.readFileSync(f, 'utf8')); } catch (e) { return true; } };
(async () => {
  log(`chain start; status: ${JSON.stringify(Q.snapshot())}`);
  if (!gameOk('S12')) return;
  await run('s12', [H, '--run', '--timing', '--exclusive', '--priority', 'belownormal', '--cmd', 'E D678 N3: S12 D679b the Even fixture rows on 5602380 and D642 against 0ba1da9', '--',
    process.execPath, path.join(EV, 'hold680.js'), path.join(OUT, 's12'), W('0ba1da9'), W('5602380'), W('298eaf6')], W('5602380'));
  if (stoppedIn(path.join(OUT, 's12', 'hold680.log'))) { log('S12 says STOPPED, failed, or wrote no log; the chain stops here'); return; }
  if (!gameOk('S11')) return;
  await run('s11', [path.join(EV, 'session678.js'), 'x', 'df', path.join(OUT, 's11'), '5', `0ba1da9=${W('0ba1da9')}`, `5602380=${W('5602380')}`,
    'E D678 N3: S11 D679b drag-frame, 0ba1da9 against 5602380', 'queue'], EV);
  if (stoppedIn(path.join(OUT, 's11', 'df.log'))) { log('S11 says STOPPED, failed, or wrote no log; the chain stops here (read s11/df.log)'); return; }
  if (!gameOk('S13')) return;
  await run('s13', [path.join(EV, 'session678.js'), 'sf', 'sf', path.join(OUT, 's13'), '5', `0ba1da9=${W('0ba1da9')}`, `5602380=${W('5602380')}`,
    'E D678 N3: S13 D679b sculpt-frame, 0ba1da9 against 5602380', 'queue'], EV);
  log('chain done');
})().catch((e) => { log(`chain680 failed: ${e.stack}`); process.exitCode = 1; });
