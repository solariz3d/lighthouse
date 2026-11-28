// chain679.js (pane E, D679): the three holds, queued one after another through heavy-run's own queue (no polling for an empty machine), each its own hold:
//   S8  drag-frame, x mode: the row 9 A/A and the pair, 5 rounds of c522ea6-a, c522ea6-b, c522ea6, 0ba1da9 (session678.js, registered at f57ae406)
//   S10 D642 and Even's fixture rows (hold679.js) under --run --exclusive --timing
//   S9  sculpt-frame, sf mode (the hold with no slot, then two runs of mine), c522ea6 against 0ba1da9, 5 + 5
// His game is checked before each hold; a game stops the chain (nothing of his closed). Each label starts "E D678 N3", which the registered round check reads.
// usage: node chain679.js
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const Q = require('./quiet678.js');
const S = path.dirname(__dirname), EV = __dirname, H = 'C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js';
const W = (s) => path.join(S, `wt-${s}`), OUT = path.join(S, 'd679');
fs.mkdirSync(OUT, { recursive: true });
const log = (s) => { const l = `${new Date().toISOString()} ${s}`; console.log(l); fs.appendFileSync(path.join(OUT, 'chain.log'), l + '\n'); };
const env = { ...process.env, CONSONANCE_HEAVY_WAIT_MS: String(240 * 60000) }; delete env.CONSONANCE_HEAVY_RUN_TOKEN;
const run = (name, args, cwd) => new Promise((res) => { const fd = fs.openSync(path.join(OUT, `${name}.console.txt`), 'w'); const t = Date.now();
  const c = spawn(process.execPath, args, { cwd, stdio: ['ignore', fd, fd], env, windowsHide: true }); log(`started ${name}: pid ${c.pid}`);
  c.on('exit', (code) => { fs.closeSync(fd); log(`${name} exited ${code} after ${Math.round((Date.now() - t) / 1000)} s`); res(code); }); });
const gameOk = (before) => { const g = Q.games(); if (!g.ok) log(`STOPPED before ${before}: ${g.unreadable ? 'the process list could not be read' : `his game runs (${g.games.join(', ')}); nothing closed`}`); return g.ok; };
const stoppedIn = (f) => { try { return /STOPPED|NOT STARTED/.test(fs.readFileSync(f, 'utf8')); } catch (e) { return false; } };
(async () => {
  log(`chain start; status: ${JSON.stringify(Q.snapshot())}`);
  if (!gameOk('S8')) return;
  await run('s8', [path.join(EV, 'session678.js'), 'x', 'df', path.join(OUT, 's8'), '5', `c522ea6-a=${W('c522ea6')}`, `c522ea6-b=${W('c522ea6-b')}`, `c522ea6=${W('c522ea6')}`, `0ba1da9=${W('0ba1da9')}`,
    'E D678 N3: S8 drag-frame, the row 9 A/A and the pair c522ea6 against 0ba1da9 (D679)', 'queue'], EV);
  if (stoppedIn(path.join(OUT, 's8', 'df.log')) || stoppedIn(path.join(OUT, 's8', 'session.log'))) { log('S8 says STOPPED; the chain stops here (read s8/df.log)'); return; }
  if (!gameOk('S10')) return;
  await run('s10', [H, '--run', '--timing', '--exclusive', '--priority', 'belownormal', '--cmd', 'E D678 N3: S10 D642 and the Even fixture rows, c522ea6 against 0ba1da9 (D679)', '--',
    process.execPath, path.join(EV, 'hold679.js'), path.join(OUT, 's10'), W('c522ea6'), W('0ba1da9'), W('298eaf6')], W('0ba1da9'));
  if (stoppedIn(path.join(OUT, 's10', 'hold679.log'))) { log('S10 says STOPPED; the chain stops here'); return; }
  if (!gameOk('S9')) return;
  await run('s9', [path.join(EV, 'session678.js'), 'sf', 'sf', path.join(OUT, 's9'), '5', `c522ea6=${W('c522ea6')}`, `0ba1da9=${W('0ba1da9')}`,
    'E D678 N3: S9 sculpt-frame, c522ea6 against 0ba1da9 (D679)', 'queue'], EV);
  log('chain done');
})().catch((e) => { log(`chain679 failed: ${e.stack}`); process.exitCode = 1; });
