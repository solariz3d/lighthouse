// session680.js (pane E, D680): ONE timing session under ONE exclusive hold of mine, in session678.js's sf form (D679's S13), which is the one form both frame
// files time under: sculpt-frame's timed rows run only while BOTH heavy-run slots are held and one is the test's own run (its bothSlots rule), and a child of an
// --exclusive holder re-enters the holder's ONE slot (D678 :498), so the plain `--run --exclusive` cannot time it. So:
//   0. heavy-run --wait-game (waits while a game of his runs, up to 240 min), then his game read once more (quiet678.js): a game, nothing starts;
//   1. the exclusive hold, taken through heavy-run's own acquire() with no slot (holdOnly): every other run waits on it, in any tree, any seat;
//   2. two runs of mine carrying the hold's token, each in a real slot, both --timing: idle.js at idle priority (this folder) and rounds680.js at BelowNormal
//      (cwd the tip tree), so both slots are mine for the whole session;
//   3. the hold released when both have ended. leftovers.js --json before and after (TabProxyWindows and orphan browsers); --status after.
// heavy-run's 30 min wait limit is raised to 240 min (CONSONANCE_HEAVY_WAIT_MS), so a queued session does not give up behind another seat's hold.
// usage: node session680.js <out dir> <label, starting "E D680"> <rounds680 args after the out dir...>
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawn, spawnSync } = require('child_process');
const Q = require('./quiet678.js');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const H = 'C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js', LEFT = 'C:/Users/nname/Desktop/lighthouse/consonance/tools/leftovers.js', NODE = process.execPath;
const [out, label, ...rargs] = process.argv.slice(2);
if (!out || !/^E D680/.test(label || '') || !rargs.length) { console.error('usage: node session680.js <out dir> <label starting "E D680"> <rounds680 args after the out dir...>'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const log = (s) => { const l = `${new Date().toISOString()} ${s}`; console.log(l); fs.appendFileSync(path.join(out, 'session.log'), l + '\n'); };
const env = { ...process.env, CONSONANCE_HEAVY_WAIT_MS: String(240 * 60000) }; delete env.CONSONANCE_HEAVY_RUN_TOKEN;
const status = () => { const r = spawnSync(NODE, [H, '--status'], { encoding: 'utf8', env }); return `(exit ${r.status})\n${(r.stdout || '') + (r.stderr || '')}`; };
const leftovers = (tag) => { const r = spawnSync(NODE, [LEFT, '--json'], { encoding: 'utf8' }); fs.writeFileSync(path.join(out, `leftovers-${tag}.json`), (r.stdout || '') + (r.stderr || '')); try { const j = JSON.parse(r.stdout); return { proxies: j.proxies && { state: j.proxies.state, count: j.proxies.count }, orphanBrowsers: j.orphanBrowsers }; } catch (e) { return { unreadable: String(e.message).slice(0, 100) }; } };
const run = (name, cwd, args, envFor) => { const fd = fs.openSync(path.join(out, `${name}.out`), 'w'); const c = spawn(NODE, args, { cwd, stdio: ['ignore', fd, fd], env: envFor, windowsHide: true }); const t = Date.now(); log(`started ${name} (cwd ${cwd}): pid ${c.pid}`); return new Promise((res) => c.on('exit', (code) => { fs.closeSync(fd); log(`${name} exited ${code} after ${Math.round((Date.now() - t) / 1000)} s`); res(code); })); };
(async () => {
  let hh = null;
  try {
    const wg = spawnSync(NODE, [H, '--wait-game', '--max-minutes', '240'], { encoding: 'utf8', env });
    log(`heavy-run --wait-game: exit ${wg.status}: ${((wg.stdout || '') + (wg.stderr || '')).trim()}`);
    const g = Q.games();
    if (wg.status !== 0 || !g.ok) { log(`NOT STARTED: ${!g.ok ? (g.unreadable ? 'the process list could not be read' : `his game runs (${g.games.join(', ')}); nothing closed`) : 'wait-game did not say clear'}`); fs.writeFileSync(path.join(out, 'done'), 'never started\n'); return; }
    log(`leftovers before: ${JSON.stringify(leftovers('before'))}`);
    log(`status before: ${status()}`);
    try { fs.unlinkSync(path.join(out, 'done')); } catch (e) { /* none */ }
    const HR = require(H), w0 = Date.now();
    log('taking the exclusive hold (no slot) through heavy-run acquire(); it waits for any other hold and every other run to go');
    hh = HR.acquire({ cmd: `${label} (the hold: sculpt-frame times only with BOTH slots held, so my two runs take the slots under this hold)`, exclusive: true, holdOnly: true, maxWaitMs: 240 * 60000, log: (m) => log(`heavy-run: ${m}`) });
    log(`HOLD TAKEN after ${Math.round((Date.now() - w0) / 1000)} s: ${JSON.stringify({ ...hh.holder, token: 'set' })}`);
    const envKids = { ...env, CONSONANCE_HEAVY_RUN_TOKEN: hh.holder.token };
    const idle = run('idle', __dirname, [H, '--run', '--timing', '--priority', 'idle', '--cmd', `${label}: this slot held IDLE on purpose (sculpt-frame times only while BOTH slots are held, its bothSlots rule)`, '--', NODE, path.join(__dirname, 'idle.js'), path.join(out, 'done'), '120'], envKids);
    const w = Date.now();
    while (Date.now() - w < 30 * 60000) { const L = Q.locks(); if ([L['heavy-run.lock'], L['heavy-run.2.lock']].some((x) => x && x.alive && /held IDLE on purpose/.test(x.cmd || ''))) break; Q.sleepSync(500); }
    log(`the idle holder ${[Q.locks()['heavy-run.lock'], Q.locks()['heavy-run.2.lock']].some((x) => x && /held IDLE on purpose/.test(x.cmd || '')) ? 'holds a slot' : 'holds NO slot (the rounds will stop on it for sf)'}`);
    const tipArg = rargs.find((a) => a.startsWith('tip=')), cwd = tipArg ? tipArg.slice(4) : __dirname;
    const rounds = run('rounds', cwd, [H, '--run', '--timing', '--priority', 'belownormal', '--cmd', label, '--', NODE, path.join(__dirname, 'rounds680.js'), out, ...rargs], envKids)
      .then((code) => { if (!fs.existsSync(path.join(out, 'done'))) fs.writeFileSync(path.join(out, 'done'), `rounds exited ${code} without writing done\n`); return code; });   // the idle holder lets go however the rounds end
    await Promise.all([idle, rounds]);
  } catch (e) { log(`session680 failed: ${e.stack}`); process.exitCode = 1; try { fs.writeFileSync(path.join(out, 'done'), 'session failed\n'); } catch (_) {} }
  finally {
    if (hh) { hh.release(); log('the hold released'); }
    log(`leftovers after: ${JSON.stringify(leftovers('after'))}`);
    log(`status after: ${status()}`);
    log(`machine after: ${JSON.stringify(Q.snapshot())}`);
  }
})();
