// hold681.js (pane E, D679b): S14, one more D642 pair, 57c2a96 against 0ba1da9, 15 + 15, run as the child of ONE heavy-run --run --exclusive --timing hold
// (its --cmd starts "E D678 N3"). From hold680.js with the fixture rows removed; nothing else changed. Before D642 it checks that MY exclusive hold stands
// (holdage678) and that the hold's token is set; without both it runs nothing. His game: checked before and every 30 s during; a game ends MY child only.
// usage: node hold681.js <out dir> <tree 0ba1da9> <tree 57c2a96>
'use strict';
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
const Q = require('./quiet678.js'), HA = require('./holdage678.js');
const [out, tBase, tTip] = process.argv.slice(2);
if (!out || !tBase || !tTip) { console.error('usage: node hold681.js <out dir> <tree 0ba1da9> <tree 57c2a96>'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const log = (s) => { const l = `${new Date().toISOString()} ${s}`; console.log(l); fs.appendFileSync(path.join(out, 'hold681.log'), l + '\n'); };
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
    log(`start: base ${head(tBase)}, tip ${head(tTip)}; token ${process.env.CONSONANCE_HEAVY_RUN_TOKEN ? 'set' : 'NOT SET'}; machine ${JSON.stringify(Q.snapshot())}`);
    // no run without my own exclusive hold standing (holdage678: a hold labelled E D678 N3, with a start time) and the hold's token
    const mine = () => { const t = HA.holdStarted(Q.DATA); if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) throw new Error('no heavy-run token: not run under my hold'); return t; };
    try { log(`my hold stands, started ${new Date(mine()).toISOString()}`); } catch (e) { log(`STOPPED before any run: ${e.message}`); return; }
    // 3. D642
    const g = Q.games(); if (!g.ok) { log(`STOPPED before D642: ${g.unreadable ? 'the process list could not be read' : `his game runs (${g.games.join(', ')}); nothing closed`}`); return; }
    fs.mkdirSync(path.join(out, 'd642'), { recursive: true });   // runner678 does not make its out dir
    const r1 = await child([path.join(__dirname, 'runner678.js'), 'd642', path.join(out, 'd642'), '15', `0ba1da9=${tBase}`, `57c2a96=${tTip}`], tTip, path.join(out, 'd642.console.txt'));
    const d642log = fs.existsSync(path.join(out, 'd642', 'd642.log')) ? fs.readFileSync(path.join(out, 'd642', 'd642.log'), 'utf8') : '';
    log(`D642 ended: exit ${r1.code}, ${r1.seconds} s${r1.game ? `, game ${r1.game}` : ''}`);
    if (r1.code !== 0) { log(`STOPPED after D642: the runner exited ${r1.code} (d642.console.txt)`); return; }
    if (r1.game || /STOPPED/.test(d642log)) { log(`STOPPED after D642: ${(d642log.match(/STOPPED[^\n]*/) || [r1.game])[0]}`); return; }
    log('done');
  } catch (e) { log(`hold681 failed: ${e.stack}`); process.exitCode = 1; }
})();
