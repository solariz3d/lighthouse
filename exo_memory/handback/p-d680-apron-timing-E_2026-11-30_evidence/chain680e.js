// chain680e.js (pane E, D680): the two sessions, queued one after the other (each waits on heavy-run's own queue, no polling):
//   S1  drag-frame, 0ba1da9 against fb28063, 5 rounds, with the six opens a round (t02 and ELYSIUM on 0ba1da9, 37ddc15 and fb28063), then the drag-frame census
//   S2  sculpt-frame, 0ba1da9 against fb28063, 5 rounds, then the sculpt-frame census
// S2 starts only if S1's rounds.log says neither STOPPED nor failed. His game is read before each (session680.js waits on --wait-game, then reads it again).
// usage: node chain680e.js
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const S = path.dirname(__dirname), EV = __dirname, OUT = path.join(S, 'run'), W = (s) => path.join(S, `wt-${s}`);
fs.mkdirSync(OUT, { recursive: true });
const log = (s) => { const l = `${new Date().toISOString()} ${s}`; console.log(l); fs.appendFileSync(path.join(OUT, 'chain.log'), l + '\n'); };
const env = { ...process.env }; delete env.CONSONANCE_HEAVY_RUN_TOKEN;
const run = (name, args) => new Promise((res) => { const fd = fs.openSync(path.join(OUT, `${name}.console.txt`), 'w'), t = Date.now();
  const c = spawn(process.execPath, args, { cwd: EV, stdio: ['ignore', fd, fd], env, windowsHide: true }); log(`started ${name}: pid ${c.pid}`);
  c.on('exit', (code) => { fs.closeSync(fd); log(`${name} exited ${code} after ${Math.round((Date.now() - t) / 1000)} s`); res(code); }); });
const bad = (f) => { try { return /STOPPED|failed|NOT RUN/.test(fs.readFileSync(f, 'utf8')); } catch (e) { return true; } };
(async () => {
  log('chain start');
  await run('s1', [path.join(EV, 'session680.js'), path.join(OUT, 's1'), 'E D680 S1: drag-frame 0ba1da9 against fb28063, and the opens (t02, ELYSIUM on 0ba1da9, 37ddc15, fb28063)',
    '5', 'df', `base=${W('0ba1da9')}`, `tip=${W('fb28063')}`, `ref=${W('37ddc15')}`, 'opens', `census=${W('census')}`]);
  if (bad(path.join(OUT, 's1', 'rounds.log'))) { log('S1 says STOPPED, failed or NOT RUN, or wrote no rounds.log; the chain stops here'); return; }
  await run('s2', [path.join(EV, 'session680.js'), path.join(OUT, 's2'), 'E D680 S2: sculpt-frame 0ba1da9 against fb28063',
    '5', 'sf', `base=${W('0ba1da9')}`, `tip=${W('fb28063')}`, `census=${W('census')}`]);
  log('chain done');
})().catch((e) => { log(`chain680e failed: ${e.stack}`); process.exitCode = 1; });
