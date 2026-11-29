// hold680.js (pane E, D679b): S12, run as the child of ONE heavy-run --run --exclusive --timing hold (its --cmd starts "E D678 N3", so runner678's
// round check knows the hold as mine). From hold679.js (S10), with the order the chair named: the fixture rows first, then D642. Inside it, in order:
//   1. Even's fixture rows: A's fixstep.js (unchanged; D678 evidence) on the tip 5602380, 3 runs, each a fresh process (flat and B-, left and right;
//      a warm-up step, then 5 steps, the median) against D421a's 20.7 ms (STEP_BAR_MS).
//   2. The fixture timer's positive control: fixstep.js once on 298eaf6, where every reading so far is over 20.7 ms on all four rows. It must read "over".
//   3. D642: runner678.js d642, 0ba1da9 against 5602380, 15 runs each, alternated, base first (as S4 and S10).
// His game: checked before every run and every 30 s during (quiet678.js, heavy-run's own rule); a game ends MY child only and stops the session. Nothing of his closed.
// A child that exits other than 0 stops the session (the lesson of hold679's first control, 22:56Z on 11-28).
// usage: node hold680.js <out dir> <tree 0ba1da9> <tree 5602380> <tree 298eaf6>
'use strict';
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
const Q = require('./quiet678.js'), HA = require('./holdage678.js');
const [out, tBase, tTip, tCtl] = process.argv.slice(2);
if (!out || !tBase || !tTip || !tCtl) { console.error('usage: node hold680.js <out dir> <tree 0ba1da9> <tree 5602380> <tree 298eaf6>'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const log = (s) => { const l = `${new Date().toISOString()} ${s}`; console.log(l); fs.appendFileSync(path.join(out, 'hold680.log'), l + '\n'); };
const head = (d) => spawnSync('git', ['-C', d, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim().slice(0, 7);
function child(args, cwd, file) {
  return new Promise((resolve) => {
    const fd = fs.openSync(file, 'w'), t0 = Date.now(), c = spawn(process.execPath, args, { cwd, stdio: ['ignore', fd, fd], env: { ...process.env, CONSONANCE_DATA: Q.DATA }, windowsHide: true });
    let game = null;
    const iv = setInterval(() => { const g = Q.games(); if (!g.ok && !game) { game = g.unreadable ? 'process list unreadable' : g.games.join(', '); spawnSync('taskkill', ['/PID', String(c.pid), '/T', '/F'], { windowsHide: true }); } }, 30000);
    c.on('exit', (code) => { clearInterval(iv); fs.closeSync(fd); resolve({ code, seconds: +((Date.now() - t0) / 1000).toFixed(1), game }); });
  });
}
(async () => {
  try {
    log(`start: base ${head(tBase)}, tip ${head(tTip)}, control ${head(tCtl)}; token ${process.env.CONSONANCE_HEAVY_RUN_TOKEN ? 'set' : 'NOT SET'}; machine ${JSON.stringify(Q.snapshot())}`);
    // no run without my own exclusive hold standing (holdage678: a hold labelled E D678 N3, with a start time) and the hold's token
    const mine = () => { const t = HA.holdStarted(Q.DATA); if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) throw new Error('no heavy-run token: not run under my hold'); return t; };
    try { log(`my hold stands, started ${new Date(mine()).toISOString()}`); } catch (e) { log(`STOPPED before any run: ${e.message}`); return; }
    // 1 and 2: the fixture rows on the tip, 3 runs; the positive control on 298eaf6, once
    const plan = [['fix-1', tTip], ['fix-2', tTip], ['fix-3', tTip], ['fixctl-298eaf6', tCtl]];
    for (const [name, tree] of plan) {
      const g = Q.games(); if (!g.ok) { log(`STOPPED before ${name}: ${g.unreadable ? 'the process list could not be read' : `his game runs (${g.games.join(', ')}); nothing closed`}`); return; }
      try { mine(); } catch (e) { log(`STOPPED before ${name}: ${e.message}`); return; }
      const snap = Q.snapshot();
      const r = await child([path.join(__dirname, 'fixstep.js'), tree], tree, path.join(out, `${name}.out`));
      log(`${name} (${head(tree)}): exit ${r.code}, ${r.seconds} s, busy before ${snap.busyPct}%${r.game ? `; STOPPED: ${r.game} during it, my child ended, not a sample` : ''}`);
      if (r.game) return;
      if (r.code !== 0) { log(`STOPPED after ${name}: fixstep exited ${r.code}`); return; }
    }
    // 3. D642
    const g = Q.games(); if (!g.ok) { log(`STOPPED before D642: ${g.unreadable ? 'the process list could not be read' : `his game runs (${g.games.join(', ')}); nothing closed`}`); return; }
    fs.mkdirSync(path.join(out, 'd642'), { recursive: true });   // runner678 does not make its out dir
    const r1 = await child([path.join(__dirname, 'runner678.js'), 'd642', path.join(out, 'd642'), '15', `0ba1da9=${tBase}`, `5602380=${tTip}`], tTip, path.join(out, 'd642.console.txt'));
    const d642log = fs.existsSync(path.join(out, 'd642', 'd642.log')) ? fs.readFileSync(path.join(out, 'd642', 'd642.log'), 'utf8') : '';
    log(`D642 ended: exit ${r1.code}, ${r1.seconds} s${r1.game ? `, game ${r1.game}` : ''}`);
    if (r1.code !== 0) { log(`STOPPED after D642: the runner exited ${r1.code} (d642.console.txt)`); return; }
    if (r1.game || /STOPPED/.test(d642log)) { log(`STOPPED after D642: ${(d642log.match(/STOPPED[^\n]*/) || [r1.game])[0]}`); return; }
    log('done');
  } catch (e) { log(`hold680 failed: ${e.stack}`); process.exitCode = 1; }
})();
