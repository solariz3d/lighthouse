#!/usr/bin/env node
// JS-SUITE: LONG
'use strict';
// landing-train.test.js (B, L194): the plan's four rows (exo_memory/loop/plan_l194_landing_train_2026-11-13.md, "Tests") plus the scan's refusal,
// each on a throwaway world: a bare "origin", a main checkout cloned from it, and the train's own worktree of that checkout. The check is a small
// node script standing in for the build: red when the merged tree holds a file named RED, and it writes build/bin/app.bin (ignored by git) the way
// a build writes its binaries. Every row uses its own temporary data dir; the live READY list, push-gate ledger and heavy-run lock are never touched.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

process.env.CONSONANCE_CONFIG = path.join(os.tmpdir(), 'no-such-consonance-config.json');
const T = require('./landing-train.js');
const SCRIPT = path.join(__dirname, 'landing-train.js');

const dirs = [];
process.on('exit', () => { for (const d of dirs) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) {} } });
// Every stand-in game a row started is ended once the rows are done, so a row that fails before ending its own leaves no
// process behind; and it is unref'd, so a live one can never hold this file open (a first draft hung here under the
// mutant, whose failing rows threw before their own end).
const games = [];
const endGames = () => { for (const g of games) { try { g.kill(); } catch (_) {} } };
test.after(endGames);
process.on('exit', endGames);

/** A STAND-IN GAME THAT LIVES UNTIL THE TEST ENDS IT, its pid where the guard reads it. It used to exit by itself after
 * 1,500 ms, a race with the train: a train run takes 3.3 to 11.3 s on D (2026-11-13), so the game was gone before promotion
 * was reached, the guard rightly saw none, and rows 3 to 5 went red at the base (ruled 20:44Z: the fault was the test).
 * No row may depend on a fixed sleep being longer than the code under test; this one now waits on nothing but the test. */
function standInGame(w) {
  const proc = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore', windowsHide: true });
  proc.unref();
  games.push(proc);
  const exited = new Promise((res) => proc.once('exit', res));
  fs.writeFileSync(path.join(w.root, 'game.pid'), String(proc.pid));
  return { end: () => { proc.kill(); return exited; } };
}
const git = (dir, ...args) => {
  const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', windowsHide: true, env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};

/** A fresh world: origin (bare), repo (main checkout), wt (the train's worktree), data, and the stand-in check and guard. */
function world() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'landing-train-'));
  dirs.push(root);
  const origin = path.join(root, 'origin.git'), repo = path.join(root, 'repo'), wt = path.join(root, 'wt'), data = path.join(root, 'data');
  spawnSync('git', ['init', '-q', '--bare', '-b', 'main', origin]);
  spawnSync('git', ['clone', '-q', origin, repo]);
  git(repo, 'checkout', '-q', '-b', 'main');
  fs.writeFileSync(path.join(repo, 'f.txt'), 'one\ntwo\nthree\n');
  fs.writeFileSync(path.join(repo, '.gitignore'), 'build/\n');
  git(repo, 'add', '-A'); git(repo, 'commit', '-q', '-m', 'base'); git(repo, 'push', '-q', 'origin', 'main');
  git(repo, 'worktree', 'add', '-q', '--detach', wt, 'main');
  const checkJs = path.join(root, 'check.js');
  // ORDER records each run of the check and the re-read, and the hold stand-in writes its acquire and release there too, so a row can read
  // whether the re-read ran and whether it ran inside the hold. MB3: the world self-test's machine-bound red, its own lines and exit 3
  // (dreamzone-3 modes.h:102, selftest.cpp:653, and the check script's line). MB1: the same summary line with an exit of 1. CRASH3: an
  // exit of 3 WITHOUT that summary line, as the MSVC runtime's abort() exits 3 (registration amendment 2).
  const order = path.join(root, 'order.log');
  const mb = `console.log('  FAIL  [machine-bound] the fall: 9 waits'); console.log('selftest: machine-bound red only: re-read once under the exclusive hold before it counts (54 of 55 checks passed; 1 machine-bound red)');`;
  fs.writeFileSync(checkJs, `const fs=require('fs'),p=require('path');
fs.appendFileSync(${JSON.stringify(order)}, 'check\\n');
if (process.env.LT_SLOW) { fs.writeFileSync(process.env.LT_SLOW, 'started'); const t=Date.now(); while (Date.now()-t < 60000) {} }
fs.mkdirSync('build/bin',{recursive:true}); fs.writeFileSync('build/bin/app.bin', require('child_process').execSync('git rev-parse HEAD').toString());
if (fs.existsSync('RED')) { console.log('FAIL the_red_row'); process.exit(1); }
if (fs.existsSync('MB3')) { ${mb} console.log('SELFTEST MACHINE-BOUND: dz-world'); process.exit(3); }
if (fs.existsSync('MB1')) { ${mb} process.exit(1); }
if (fs.existsSync('CRASH3')) { console.log('the world self-test stopped'); process.exit(3); }
console.log('all green');`);
  // The re-read stand-in: exits with the code in reread.code (0 when there is none), printing what the world self-test prints for it.
  const rereadJs = path.join(root, 'reread.js');
  fs.writeFileSync(rereadJs, `const fs=require('fs');
fs.appendFileSync(${JSON.stringify(order)}, 'reread\\n');
let c=0; try { c=+fs.readFileSync(${JSON.stringify(path.join(root, 'reread.code'))}, 'utf8'); } catch (_) {}
if (c === 0) console.log('selftest: passed (55 of 55 checks passed)'); else { ${mb.replace('9 waits', '12 waits')} }
process.exit(c);`);
  const guardJs = path.join(root, 'guard.js');
  fs.writeFileSync(guardJs, `const f=${JSON.stringify(path.join(root, 'game.pid'))}; let pid=0; try{pid=+require('fs').readFileSync(f,'utf8')}catch(_){}
let alive=false; if(pid){try{process.kill(pid,0);alive=true}catch(e){alive=e.code==='EPERM'}} process.exit(alive?0:1);`);
  const cfg = {
    repo, worktree: wt, base: 'main', remote: 'origin',
    check: [process.execPath, checkJs],
    guard: [process.execPath, guardJs], guard_poll_ms: 200,
    promote: { files: ['build/bin'], stamp: 'build/launch.stamp', stamp_text: 'built for the launcher by the landing train' },
  };
  return { root, origin, repo, wt, data, cfg, order, reread: [process.execPath, rereadJs] };
}
/** What ran, in order: 'check', 'reread', and the hold stand-in's 'acquire' and 'release'. */
const readOrder = (w) => { try { return fs.readFileSync(w.order, 'utf8').split('\n').filter(Boolean); } catch (_) { return []; } };
/** A hold stand-in that records its acquire and release beside the runs. */
const recordingHold = (w) => () => { fs.appendFileSync(w.order, 'acquire\n'); return { env: process.env, release: () => fs.appendFileSync(w.order, 'release\n') }; };
const readLog = (w) => fs.readFileSync(path.join(w.data, T.LOG_NAME), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
/** A branch off main in the main checkout with one file written; returns its READY row. */
function branch(w, name, file, text) {
  git(w.repo, 'checkout', '-q', '-b', name, 'main');
  fs.writeFileSync(path.join(w.repo, file), text);
  git(w.repo, 'add', '-A'); git(w.repo, 'commit', '-q', '-m', name);
  const s = git(w.repo, 'rev-parse', 'HEAD');
  git(w.repo, 'checkout', '-q', 'main');
  return { branch: name, sha: s, pane: 'B', lap: 'test' };
}
const quiet = { hold: null, say: () => {} };
const originMain = (w) => git(w.origin, 'rev-parse', 'main');

test('a red branch in a batch of three: the other two land and the red one is named', () => {
  const w = world();
  const rows = [branch(w, 'b1', 'a.txt', 'a\n'), branch(w, 'b2', 'RED', 'red\n'), branch(w, 'b3', 'c.txt', 'c\n')];
  T.writeReady(w.data, rows);
  const r = T.runTrain(w.cfg, { ...quiet, data: w.data });
  assert.equal(r.stopped, null);
  assert.deepEqual(r.landed.map((x) => x.branch).sort(), ['b1', 'b3']);
  assert.deepEqual(r.named.map((n) => [n.row.branch, n.reason]), [['b2', 'red alone on main']]);
  assert.ok(r.named[0].failing.some((l) => l.includes('FAIL the_red_row')), 'the failing row is named');
  const tip = originMain(w);
  assert.equal(git(w.repo, 'rev-parse', 'main'), tip, 'main and origin agree');
  for (const s of [rows[0].sha, rows[2].sha]) assert.equal(spawnSync('git', ['-C', w.repo, 'merge-base', '--is-ancestor', s, tip]).status, 0);
  assert.notEqual(spawnSync('git', ['-C', w.repo, 'merge-base', '--is-ancestor', rows[1].sha, tip]).status, 0, 'the red branch did not land');
  assert.deepEqual(T.readReady(w.data), [], 'the READY list is empty');
});

test('a conflict: the branch is dropped with its file named, and nothing half-merged is left', () => {
  const w = world();
  // c3 comes AFTER the conflict in the same batch: it merges only if c2's half-merge was aborted (the harness's mutant 4
  // survived a version of this row that ended on the conflict, because the train's end-of-run clean hid it).
  const rows = [branch(w, 'c1', 'f.txt', 'one\nTWO\nthree\n'), branch(w, 'c2', 'f.txt', 'one\nzwei\nthree\n'), branch(w, 'c3', 'g.txt', 'g\n')];
  T.writeReady(w.data, rows);
  const r = T.runTrain(w.cfg, { ...quiet, data: w.data });
  assert.deepEqual(r.landed.map((x) => x.branch), ['c1', 'c3']);
  assert.deepEqual(r.named.map((n) => [n.row.branch, n.reason, n.files]), [['c2', 'conflict', ['f.txt']]]);
  assert.equal(fs.existsSync(path.join(w.wt, '.git')) && fs.readFileSync(path.join(w.wt, '.git'), 'utf8').length > 0, true);
  const gitDir = git(w.wt, 'rev-parse', '--git-dir');
  assert.equal(fs.existsSync(path.join(path.resolve(w.wt, gitDir), 'MERGE_HEAD')), false, 'no merge in progress in the train worktree');
  assert.equal(git(w.wt, 'status', '--porcelain', '--untracked-files=no'), '', 'the worktree is clean');
  assert.equal(git(w.repo, 'status', '--porcelain', '--untracked-files=no'), '', 'the main checkout is clean');
  assert.deepEqual(T.readReady(w.data), []);
});

test('a stand-in game is running: the batch lands, promotion waits, and completes when the game exits', async () => {
  const w = world();
  T.writeReady(w.data, [branch(w, 'g1', 'g.txt', 'g\n')]);
  const game = standInGame(w);
  const r = T.runTrain(w.cfg, { ...quiet, data: w.data });
  assert.deepEqual(r.landed.map((x) => x.branch), ['g1']);
  assert.equal(r.pushed, true);
  assert.deepEqual(r.promoted, { done: false, waiting: true }, 'promotion waits while the game runs');
  assert.equal(fs.existsSync(path.join(w.repo, 'build', 'bin', 'app.bin')), false, 'nothing copied over the running game');
  await game.end();
  const p = T.promote(w.cfg, w.data, { wait: true });
  assert.equal(p.done, true);
  assert.deepEqual(p.mismatched, []);
  assert.equal(fs.readFileSync(path.join(w.repo, 'build', 'bin', 'app.bin'), 'utf8'), fs.readFileSync(path.join(w.wt, 'build', 'bin', 'app.bin'), 'utf8'), 'byte-identical');
  assert.ok(fs.readFileSync(path.join(w.repo, 'build', 'launch.stamp'), 'utf8').startsWith('built for the launcher by the landing train'));
});

test('a promotion that waited copies the build that was CHECKED, even after the worktree has moved on to the next batch', async () => {
  const w = world();
  T.writeReady(w.data, [branch(w, 'p1', 'p.txt', 'p\n')]);
  const game = standInGame(w);
  const r = T.runTrain(w.cfg, { ...quiet, data: w.data });
  assert.equal(r.pushed, true);
  assert.equal(r.promoted.waiting, true);
  // The plan: "the train waits at that last step alone, and the next batch can already be building" - in the same worktree.
  fs.writeFileSync(path.join(w.wt, 'build', 'bin', 'app.bin'), 'the next batch, not yet checked\n');
  await game.end();
  const p = T.promote(w.cfg, w.data, { wait: true });
  assert.equal(p.done, true);
  assert.equal(fs.readFileSync(path.join(w.repo, 'build', 'bin', 'app.bin'), 'utf8').trim(), r.sha, 'the landed build, not the next batch\'s');
});

test('a staged build is not promoted once main has moved past it (a stale exe under a fresh stamp would read "up to date")', async () => {
  const w = world();
  T.writeReady(w.data, [branch(w, 's1', 's.txt', 's\n')]);
  const game = standInGame(w);
  const r = T.runTrain(w.cfg, { ...quiet, data: w.data });
  assert.equal(r.promoted.waiting, true);
  // A landing by hand moves main while the promotion waits.
  fs.writeFileSync(path.join(w.repo, 'h.txt'), 'by hand\n');
  git(w.repo, 'add', 'h.txt'); git(w.repo, 'commit', '-q', '-m', 'landed by hand');
  await game.end();
  const p = T.promote(w.cfg, w.data, { wait: true });
  assert.equal(p.done, false);
  assert.match(p.error, /main has moved/);
  assert.equal(fs.existsSync(path.join(w.repo, 'build', 'launch.stamp')), false, 'no stamp written');
  assert.equal(fs.existsSync(path.join(w.repo, 'build', 'bin', 'app.bin')), false, 'nothing copied');
});

test('a killed train: main, origin and the READY list are untouched, and the next run starts clean and lands', async () => {
  const w = world();
  const rows = [branch(w, 'k1', 'k.txt', 'k\n')];
  T.writeReady(w.data, rows);
  const cfgFile = path.join(w.root, 'cfg.json');
  fs.writeFileSync(cfgFile, JSON.stringify(w.cfg));
  const started = path.join(w.root, 'started');
  const before = { main: git(w.repo, 'rev-parse', 'main'), origin: originMain(w), ready: fs.readFileSync(path.join(w.data, T.READY_NAME), 'utf8') };
  const child = spawn(process.execPath, [SCRIPT, 'run', '--config', cfgFile], { env: { ...process.env, CONSONANCE_DATA: w.data, LT_SLOW: started, CONSONANCE_PANE: '' }, stdio: 'ignore' });
  const t0 = Date.now();
  while (!fs.existsSync(started)) { if (Date.now() - t0 > 30000) throw new Error('the slow check never started'); await new Promise((r) => setTimeout(r, 100)); }
  spawnSync('taskkill', ['/T', '/F', '/PID', String(child.pid)]);   // a hard kill, as the reaper and TaskStop do: no exit handler runs
  await new Promise((res) => child.on('exit', res));
  assert.equal(git(w.repo, 'rev-parse', 'main'), before.main, 'main untouched');
  assert.equal(originMain(w), before.origin, 'origin untouched');
  assert.equal(fs.readFileSync(path.join(w.data, T.READY_NAME), 'utf8'), before.ready, 'the READY list untouched');
  assert.equal(fs.existsSync(path.join(w.data, T.MARK_NAME)), false, 'no landing was begun');
  const r = T.runTrain(w.cfg, { ...quiet, data: w.data });
  assert.equal(r.stopped, null);
  assert.deepEqual(r.landed.map((x) => x.branch), ['k1']);
  assert.equal(git(w.wt, 'status', '--porcelain', '--untracked-files=no'), '');
});

test('the scan refuses a planted key shape: nothing is pushed, main does not move, and the refusal is in the push-gate ledger', () => {
  const w = world();
  const fake = ['AKIA', 'Q'.repeat(16)].join('');   // a key SHAPE (aws access key) built at run time, so this source carries none
  T.writeReady(w.data, [branch(w, 'leak', 'cfg.txt', `key = ${fake}\n`)]);
  const before = { main: git(w.repo, 'rev-parse', 'main'), origin: originMain(w) };
  const r = T.runTrain(w.cfg, { ...quiet, data: w.data });
  assert.equal(r.pushed, false);
  assert.match(r.stopped, /the scan refused the push \(deny/);
  assert.equal(git(w.repo, 'rev-parse', 'main'), before.main, 'main did not move');
  assert.equal(originMain(w), before.origin, 'nothing was pushed');
  const rows = fs.readFileSync(path.join(w.data, 'push-gate.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(rows.at(-1).decision, 'deny');
  assert.equal(rows.at(-1).seat, 'landing-train');
  assert.ok(!JSON.stringify(rows).includes(fake), 'the ledger never carries the key');
});

test('the privacy scan refuses an email address but lets a home-folder path through: the address is named, never shown, and main does not move', () => {
  // The plan keeps "the credential and privacy scan" from today's landings (plan_l194_landing_train_2026-11-13.md, "Kept").
  // The first real batch (2026-11-13) ran the credential scan only; this is the other half.
  const w = world();
  const addr = ['someone', 'example.com'].join('@');
  const row = branch(w, 'p1', 'notes.txt', `write to ${addr} for the build\n`);
  T.writeReady(w.data, [row]);
  const before = { main: git(w.repo, 'rev-parse', 'main'), origin: originMain(w) };
  const r = T.runTrain(w.cfg, { ...quiet, data: w.data });
  assert.equal(r.pushed, false);
  assert.match(r.stopped, /privacy scan refused/);
  assert.match(r.stopped, /notes\.txt:1/);
  assert.doesNotMatch(r.stopped, new RegExp(addr.replace('.', '\\.')), 'the address itself is never shown');
  assert.equal(git(w.repo, 'rev-parse', 'main'), before.main, 'main did not move');
  assert.equal(originMain(w), before.origin, 'nothing was pushed');
  // The account path is BUILT at run time, so the file carries `see C:\Users\someone\Downloads\x` while this source holds no literal
  // drive path for portable-paths.js to flag (pane P, 2026-11-13). The keeper ruled such paths allowed (2026-11-25 04:3x, L).
  const acct = branch(w, 'p2', 'paths.txt', `see ${['C:', 'Users', 'someone', 'Downloads', 'x'].join('\\')}\n`);
  T.writeReady(w.data, [acct]);
  assert.doesNotMatch(T.runTrain(w.cfg, { ...quiet, data: w.data }).stopped || '', /privacy scan refused/);
});

test('the exclusive hold is not free in time: the train stops and says who held it, and main and the READY list are untouched', () => {
  // The train's second real run (2026-11-13 11:51-12:21Z) waited the full 30 minutes behind a run in the other slot; heavy-run threw
  // HEAVY_RUN_TIMEOUT, and the train crashed with it instead of stopping.
  const w = world();
  const row = branch(w, 'h1', 'h.txt', 'h\n');
  T.writeReady(w.data, [row]);
  const before = git(w.repo, 'rev-parse', 'main');
  const hold = () => { throw Object.assign(new Error('heavy-run: gave up after 30m — pane X pid 1 (a long build) still holds the slot'), { code: 'HEAVY_RUN_TIMEOUT' }); };
  const r = T.runTrain(w.cfg, { hold, say: () => {}, data: w.data });
  assert.match(r.stopped || '', /hold was not free.*a long build/);
  assert.equal(git(w.repo, 'rev-parse', 'main'), before);
  assert.deepEqual(T.readReady(w.data).map((x) => x.branch), ['h1'], 'the branch is still READY');
});

test('the remote refuses the push: it is reported as not landed, the READY list keeps the branch, and reconcile can finish it later', () => {
  const w = world();
  const row = branch(w, 'r1', 'r.txt', 'r\n');
  T.writeReady(w.data, [row]);
  const hook = path.join(w.origin, 'hooks', 'pre-receive');
  fs.writeFileSync(hook, '#!/bin/sh\necho "refused by the test" >&2\nexit 1\n');
  try { fs.chmodSync(hook, 0o755); } catch (_) { /* Windows: Git runs it through sh */ }
  const before = originMain(w);
  const r = T.runTrain(w.cfg, { ...quiet, data: w.data });
  assert.equal(r.pushed, false);
  assert.match(r.stopped, /pushed\? no/);
  assert.equal(originMain(w), before, 'origin did not move');
  assert.deepEqual(T.readReady(w.data).map((x) => x.branch), ['r1'], 'the branch is still READY');
  assert.equal(fs.existsSync(path.join(w.data, T.MARK_NAME)), true, 'the marker stays for reconcile');
  fs.rmSync(hook);
  const rc = T.reconcile(w.cfg, w.data);
  assert.equal(rc.done, 'pushed');
  assert.equal(originMain(w), git(w.repo, 'rev-parse', 'main'));
  assert.deepEqual(T.readReady(w.data), []);
  assert.equal(fs.existsSync(path.join(w.data, T.MARK_NAME)), false);
});

test('the scan fails closed: an error, or the hook\'s own fail-open answer, is not an allow', () => {
  const thrower = { decide: () => { throw new Error('boom'); } };
  assert.equal(T.scanForPush('.', 'origin', 'abc', { gate: thrower }).ok, false);
  assert.equal(T.scanForPush('.', 'origin', 'abc', { gate: { decide: () => ({ decision: 'allow-error' }) } }).ok, false);
  assert.equal(T.scanForPush('.', 'origin', 'abc', { gate: { decide: () => ({ decision: 'not-a-push' }) } }).ok, false);
  assert.equal(T.scanForPush('.', 'origin', 'abc', { gate: { decide: () => ({ decision: 'allow', scanned: [] }) } }).ok, true);
});

test('READY: a branch marked again moves to the back with its new sha; failingRows names the lines that matter', () => {
  const a = { branch: 'a', sha: '1' }, b = { branch: 'b', sha: '2' };
  assert.deepEqual(T.addReady([a, b], { branch: 'a', sha: '3' }).map((r) => r.branch + r.sha), ['b2', 'a3']);
  assert.deepEqual(T.failingRows('ok\nFAIL  some_row\n  x.cpp(1): CHECK failed: y\n 3/11 Test #3: z ....***Failed  1 sec\nfine'), ['FAIL  some_row', 'x.cpp(1): CHECK failed: y', '3/11 Test #3: z ....***Failed  1 sec']);
});

test('the board line names what landed (branch, sha, pane, lap), the pushed sha, and every branch sent back with why; nothing landed and nothing named is no line', () => {
  const line = T.boardLine({
    landed: [{ branch: 'l1', sha: 'aaaaaaa1', pane: 'B', lap: 'L188' }, { branch: 'l2', sha: 'bbbbbbb2', pane: 'C', lap: 'L191' }],
    named: [{ row: { branch: 'l3', sha: 'ccccccc3', pane: 'E' }, reason: 'red', failing: ['FAIL  x_row'] }, { row: { branch: 'l4', sha: 'ddddddd4', pane: 'A' }, reason: 'conflict', files: ['f.txt'] }],
    sha: 'eeeeeee5', pushed: true,
  }, 'main');
  for (const want of ['l1 aaaaaaa (B L188)', 'l2 bbbbbbb (C L191)', 'main eeeeeee', 'pushed', 'l3 ccccccc (E): red: FAIL  x_row', 'l4 ddddddd (A): conflict: f.txt']) assert.ok(line.includes(want), `missing "${want}" in: ${line}`);
  assert.equal(T.boardLine({ landed: [], named: [], sha: null, pushed: null }, 'main'), null);
});

test('the CLI as a pane types it: `ready --config FILE <branch> --pane P --lap L` marks the branch, and `list` shows it', () => {
  const w = world();
  const row = branch(w, 'cli1', 'cli.txt', 'c\n');
  const cfgFile = path.join(w.root, 'cfg.json');
  fs.writeFileSync(cfgFile, JSON.stringify(w.cfg));
  const env = { ...process.env, CONSONANCE_DATA: w.data };
  const r = spawnSync(process.execPath, [SCRIPT, 'ready', '--config', cfgFile, 'cli1', '--pane', 'B', '--lap', 'L194'], { encoding: 'utf8', env });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(T.readReady(w.data).map((x) => [x.branch, x.sha, x.pane, x.lap]), [['cli1', row.sha, 'B', 'L194']]);
  const l = spawnSync(process.execPath, [SCRIPT, 'list', '--config', cfgFile], { encoding: 'utf8', env });
  assert.match(l.stdout, new RegExp(`^cli1 ${row.sha.slice(0, 7)} B L194 `, 'm'));
});

test('the dreamzone-3 check runs the worktree\'s own build.bat even where cmd does not search the current directory (NoDefaultCurrentDirectoryInExePath, set in a Claude Code shell)', () => {
  // Found on the train's first real run (2026-11-13): "'build.bat' is not recognized", and the branch was sent back for it.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lt-dz3check-'));
  dirs.push(dir);
  spawnSync('git', ['init', '-q', dir]);
  fs.writeFileSync(path.join(dir, 'build.bat'), '@echo off\r\necho STUB BUILD ran with %1\r\nexit /b 1\r\n');
  const r = spawnSync('cmd', ['/c', path.join(__dirname, 'landing-train-dz3-check.cmd')], {
    cwd: dir, encoding: 'utf8', windowsHide: true, env: { ...process.env, NoDefaultCurrentDirectoryInExePath: '1' },
  });
  const out = `${r.stdout}${r.stderr}`;
  assert.match(out, /STUB BUILD ran with test/, `build.bat was not run: ${out}`);
  assert.match(out, /SUITES RED/);
  assert.equal(r.status, 1);
});

test('failingRows names a command cmd could not run, so a broken check is not read as a red branch', () => {
  // The first real run's log (2026-11-13) named only "SUITES RED"; the line that said what broke was not among the rows.
  const out = "SUITES RED \n'build.bat' is not recognized as an internal or external command,\noperable program or batch file.";
  assert.deepEqual(T.failingRows(out), ['SUITES RED', "'build.bat' is not recognized as an internal or external command,"]);
});

test('failingRows names dreamzone-3\'s own red lines: CHECK_NEAR and CHECK_EQ (tests/dz_test_main.cpp) and a self-test\'s FAILED total', () => {
  const out = [
    'ok    a_row',
    '    body_tests.cpp(88): CHECK_NEAR failed: a = 1, b = 2, tolerance 0.1',
    '    body_tests.cpp(90): CHECK_EQ failed: n = 1, m = 3',
    '1 tests, 1 failed',
    '  ok    the frame',
    'selftest: FAILED (1 of 52 checks passed)',
  ].join('\n');
  assert.deepEqual(T.failingRows(out), [
    'body_tests.cpp(88): CHECK_NEAR failed: a = 1, b = 2, tolerance 0.1',
    'body_tests.cpp(90): CHECK_EQ failed: n = 1, m = 3',
    'selftest: FAILED (1 of 52 checks passed)',
  ]);
});

// ── THE WORLD SELF-TEST'S EXIT 3 (registration exo_memory/loop/registration_train_exit3_B_2026-11-14.md, with its two amendments) ──
// dreamzone-3's `dz-world --selftest` exits 3 when its ONLY reds are machine-bound (a fall raced against the clock: fall-row-b). The train
// re-reads that once, inside the same exclusive hold; a green second reading lands, with both readings kept.

test('a machine-bound red is read again once: a green second reading lands, and the result, the log and the board line name both readings', () => {
  const w = world();
  T.writeReady(w.data, [branch(w, 'mb', 'MB3', 'machine-bound\n')]);
  const r = T.runTrain({ ...w.cfg, reread: w.reread }, { hold: recordingHold(w), say: () => {}, data: w.data });
  assert.equal(r.stopped, null);
  assert.deepEqual(r.landed.map((x) => x.branch), ['mb'], 'the branch landed on its second reading');
  assert.equal(r.rereads.length, 1);
  assert.ok(r.rereads[0].first.some((l) => l.includes('FAIL  [machine-bound] the fall: 9 waits')), `the first reading: ${JSON.stringify(r.rereads[0].first)}`);
  assert.match(r.rereads[0].second, /selftest: passed \(55 of 55/);
  const landed = readLog(w).filter((e) => e.event === 'landed');
  assert.equal(landed.length, 1);
  assert.ok(landed[0].reread && landed[0].reread.first.length && /passed/.test(landed[0].reread.second), 'the log keeps both readings');
  const line = T.boardLine(r);
  assert.match(line, /landed mb /);
  assert.match(line, /machine-bound re-read/);
  assert.match(line, /the fall: 9 waits/);
  assert.match(line, /selftest: passed/);
});

test('a machine-bound red read twice is the branch\'s red: not landed, and named with both readings', () => {
  const w = world();
  fs.writeFileSync(path.join(w.root, 'reread.code'), '3');
  T.writeReady(w.data, [branch(w, 'mb', 'MB3', 'machine-bound\n')]);
  const r = T.runTrain({ ...w.cfg, reread: w.reread }, { hold: recordingHold(w), say: () => {}, data: w.data });
  assert.deepEqual(r.landed, []);
  assert.deepEqual(r.named.map((n) => [n.row.branch, n.reason]), [['mb', 'red alone on main']]);
  const f = r.named[0].failing;
  assert.ok(f.some((l) => /^first reading \(exit 3\):.*the fall: 9 waits/.test(l)), JSON.stringify(f));
  assert.ok(f.some((l) => /^second reading \(exit 3\):.*machine-bound red only/.test(l)), JSON.stringify(f));
  assert.notEqual(git(w.origin, 'rev-parse', 'main'), git(w.repo, 'rev-parse', 'mb'));
});

test('with no re-read configured, a machine-bound red stays red and nothing is run again', () => {
  const w = world();
  T.writeReady(w.data, [branch(w, 'mb', 'MB3', 'machine-bound\n')]);
  const r = T.runTrain(w.cfg, { hold: recordingHold(w), say: () => {}, data: w.data });
  assert.deepEqual(r.landed, []);
  assert.deepEqual(r.named.map((n) => n.row.branch), ['mb']);
  assert.ok(!readOrder(w).includes('reread'), `ran: ${readOrder(w).join(', ')}`);
});

test('an exit of 1 is an ordinary red, even with the machine-bound summary in its output: it is never read again', () => {
  const w = world();
  T.writeReady(w.data, [branch(w, 'red1', 'MB1', 'red\n')]);
  const r = T.runTrain({ ...w.cfg, reread: w.reread }, { hold: recordingHold(w), say: () => {}, data: w.data });
  assert.deepEqual(r.landed, []);
  assert.deepEqual(r.named.map((n) => n.row.branch), ['red1']);
  assert.ok(!readOrder(w).includes('reread'), `ran: ${readOrder(w).join(', ')}`);
});

test('an exit of 3 without the self-test\'s machine-bound summary (abort() also exits 3) is red, and it is never read again', () => {
  const w = world();
  T.writeReady(w.data, [branch(w, 'crash', 'CRASH3', 'crash\n')]);
  const r = T.runTrain({ ...w.cfg, reread: w.reread }, { hold: recordingHold(w), say: () => {}, data: w.data });
  assert.deepEqual(r.landed, []);
  assert.deepEqual(r.named.map((n) => n.row.branch), ['crash']);
  assert.ok(!readOrder(w).includes('reread'), `ran: ${readOrder(w).join(', ')}`);
});

test('the re-read runs inside the same exclusive hold as the check: one acquire, then the check, the re-read, one release', () => {
  const w = world();
  T.writeReady(w.data, [branch(w, 'mb', 'MB3', 'machine-bound\n')]);
  T.runTrain({ ...w.cfg, reread: w.reread }, { hold: recordingHold(w), say: () => {}, data: w.data });
  assert.deepEqual(readOrder(w), ['acquire', 'check', 'reread', 'release']);
});

test('failingRows names the world self-test\'s machine-bound summary and the check script\'s line for it', () => {
  const out = [
    '  ok    the frame',
    '  FAIL  [machine-bound] the fall: 9 waits',
    'selftest: machine-bound red only: re-read once under the exclusive hold before it counts (54 of 55 checks passed; 1 machine-bound red)',
    'SELFTEST MACHINE-BOUND: dz-world',
  ].join('\n');
  assert.deepEqual(T.failingRows(out), [
    'FAIL  [machine-bound] the fall: 9 waits',
    'selftest: machine-bound red only: re-read once under the exclusive hold before it counts (54 of 55 checks passed; 1 machine-bound red)',
    'SELFTEST MACHINE-BOUND: dz-world',
  ]);
});

// The dreamzone-3 check script, driven by stub programs where its self-tests stand. The stubs are compiled for these rows by the .NET
// Framework's C# compiler, found from the machine's system root at run time (registration amendment 1); where it is absent the row FAILS
// and says what it looked for, it does not skip. A stub prints its name and exits with the code in "<its own path>.code".
let stubExe = null;
function stub() {
  if (stubExe) return stubExe;
  const root = process.env.SystemRoot;
  assert.ok(root, 'SystemRoot is not set: the C# compiler for the stub self-tests cannot be found');
  const csc = path.join(root, 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe');
  assert.ok(fs.existsSync(csc), `no C# compiler at ${csc}: the stub self-tests cannot be built`);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lt-stub-'));
  dirs.push(dir);
  fs.writeFileSync(path.join(dir, 'stub.cs'), `class P { static int Main(string[] a) {
  string me = System.Reflection.Assembly.GetEntryAssembly().Location;
  System.Console.WriteLine("stub " + System.IO.Path.GetFileName(me) + " " + string.Join(" ", a));
  return int.Parse(System.IO.File.ReadAllText(me + ".code").Trim()); } }`);
  const c = spawnSync(csc, ['/nologo', `/out:${path.join(dir, 'stub.exe')}`, path.join(dir, 'stub.cs')], { encoding: 'utf8', windowsHide: true });
  assert.equal(c.status, 0, `the stub did not compile: ${c.stdout}${c.stderr}`);
  return (stubExe = path.join(dir, 'stub.exe'));
}
/** The check script in a scratch repository whose build.bat (the suites) and two self-tests exit with the codes given. */
function runCheck(gym, worldCode, suites = 0) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lt-dz3exit-'));
  dirs.push(dir);
  spawnSync('git', ['init', '-q', dir]);
  fs.writeFileSync(path.join(dir, 'build.bat'), `@echo off\r\necho STUB BUILD ran with %1\r\nexit /b ${suites}\r\n`);
  fs.mkdirSync(path.join(dir, 'build', 'bin'), { recursive: true });
  for (const [name, code] of [['dz-gym.exe', gym], ['dz-world.exe', worldCode]]) {
    fs.copyFileSync(stub(), path.join(dir, 'build', 'bin', name));
    fs.writeFileSync(path.join(dir, 'build', 'bin', `${name}.code`), String(code));
  }
  const r = spawnSync('cmd', ['/c', path.join(__dirname, 'landing-train-dz3-check.cmd')], { cwd: dir, encoding: 'utf8', windowsHide: true });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}

test('the dreamzone-3 check passes the world self-test\'s exit 3 through as 3, and says so', () => {
  const r = runCheck(0, 3);
  assert.match(r.out, /stub dz-world\.exe --selftest/, r.out);
  assert.match(r.out, /SELFTEST MACHINE-BOUND: dz-world/, r.out);
  assert.equal(r.status, 3, r.out);
});

test('the dreamzone-3 check leaves as 3 only for an exact 3 from the world self-test: its 1 or 4, and the gym\'s 3, leave as 1', () => {
  for (const [gym, worldCode, red] of [[0, 1, 'SELFTEST RED: dz-world'], [0, 4, 'SELFTEST RED: dz-world'], [3, 0, 'SELFTEST RED: dz-gym']]) {
    const r = runCheck(gym, worldCode);
    assert.equal(r.status, 1, `gym ${gym}, world ${worldCode}: ${r.out}`);
    assert.ok(r.out.includes(red), `gym ${gym}, world ${worldCode}: ${r.out}`);
    assert.ok(!/MACHINE-BOUND/.test(r.out), `gym ${gym}, world ${worldCode}: ${r.out}`);
  }
});

test('a crash code is red on each of the check\'s three red lines (suites, gym, world): "if errorlevel 1" is false for a negative exit', () => {
  // D675 (B, amendment 3): 0xC0000005, an access violation, is negative as a signed int; on the base script a world self-test exiting it
  // left the check as CHECK GREEN, exit 0 (hand-back p-train-exit3-B_2026-11-14.md section 5).
  const CRASH = -1073741819;
  for (const [suites, gym, worldCode, red] of [[CRASH, 0, 0, 'SUITES RED'], [0, CRASH, 0, 'SELFTEST RED: dz-gym'], [0, 0, CRASH, 'SELFTEST RED: dz-world']]) {
    const r = runCheck(gym, worldCode, suites);
    const at = `suites ${suites}, gym ${gym}, world ${worldCode}: ${r.out}`;
    assert.notEqual(r.status, 0, at);
    assert.ok(r.out.includes(red), at);
    assert.ok(!r.out.includes('CHECK GREEN'), at);
  }
});

// ── LOOK AGAIN BEFORE RESETTING OR REPLACING. In each row something changes after the train looked; it is left as it is and said. ───────────
/** cfg with a check that first runs `js` (once, with cp = child_process, fs, and G(dir, ...args) = git) and then the world's own check. */
function during(w, js) {
  const f = path.join(w.root, 'during.js'), once = path.join(w.root, 'during.once');
  fs.writeFileSync(f, `const cp=require('child_process'),fs=require('fs');const G=(d,...a)=>{const r=cp.spawnSync('git',['-C',d,'-c','user.name=t','-c','user.email=t@t',...a],{encoding:'utf8'});if(r.status)throw new Error(r.stderr);return r.stdout.trim();};
if(!fs.existsSync(${JSON.stringify(once)})){fs.writeFileSync(${JSON.stringify(once)},'');${js}}
process.exit(cp.spawnSync(process.execPath,[${JSON.stringify(path.join(w.root, 'check.js'))}],{stdio:'inherit'}).status);`);
  return { ...w.cfg, check: [process.execPath, f] };
}
const cfgFileOf = (w, cfg = w.cfg) => { const f = path.join(w.root, 'cfg.json'); fs.writeFileSync(f, JSON.stringify(cfg)); return f; };
const J = JSON.stringify;
const run1 = (w, cfg, extra) => T.runTrain(cfg || w.cfg, { ...quiet, data: w.data, ...extra });
function withFs(name, wrap, body) { const real = fs[name]; fs[name] = (...a) => wrap(real, ...a); try { return body(); } finally { fs[name] = real; } }

test('READY: a branch marked while the train is building a red one is not lost from the list', () => {
  const w = world();
  T.writeReady(w.data, [branch(w, 'red', 'RED', 'r\n')]); branch(w, 'late', 'late.txt', 'l\n');
  const cfg = during(w, `const r=cp.spawnSync(process.execPath,[${J(SCRIPT)},'ready','--config',${J(cfgFileOf(w))},'late','--pane','C'],{env:{...process.env,CONSONANCE_DATA:${J(w.data)}}});if(r.status)throw new Error('ready');`);
  const r = run1(w, cfg);
  assert.ok([...r.landed, ...T.readReady(w.data)].some((x) => x.branch === 'late'), J([r.landed, r.named, r.stopped]));
  assert.deepEqual(r.named.map((n) => n.row.branch), ['red']);
});

test('READY: ten panes marking a branch at the same moment are all on the list', async () => {
  const w = world(), f = cfgFileOf(w), names = Array.from({ length: 10 }, (_, i) => 'p' + i);
  for (const n of names) git(w.repo, 'branch', n, 'main');
  const codes = await Promise.all(names.map((n) => new Promise((res) => { spawn(process.execPath, [SCRIPT, 'ready', '--config', f, n], { env: { ...process.env, CONSONANCE_DATA: w.data }, stdio: 'ignore' }).on('exit', res); })));
  assert.deepEqual(codes, names.map(() => 0));
  assert.deepEqual(T.readReady(w.data).map((x) => x.branch).sort(), names);
});

test('READY: a list that cannot be read is not an empty one: marking a branch fails, and the list stays as it was', () => {
  const w = world(), f = cfgFileOf(w), file = path.join(w.data, T.READY_NAME); git(w.repo, 'branch', 'n1', 'main'); git(w.repo, 'branch', 'n2', 'main');
  T.writeReady(w.data, [{ branch: 'n1', sha: git(w.repo, 'rev-parse', 'n1') }]); const before = fs.readFileSync(file, 'utf8'), was = process.env.CONSONANCE_DATA;
  process.env.CONSONANCE_DATA = w.data;
  try { withFs('readFileSync', (real, p, ...rest) => { if (String(p) === file) throw Object.assign(new Error('EBUSY: busy'), { code: 'EBUSY' }); return real(p, ...rest); },
    () => assert.throws(() => T.main(['ready', '--config', f, 'n2']), /EBUSY/)); } finally { if (was === undefined) delete process.env.CONSONANCE_DATA; else process.env.CONSONANCE_DATA = was; }
  assert.equal(fs.readFileSync(file, 'utf8'), before);
});

for (const [what, make] of [
  ['an edit to a tracked file', (w) => { fs.writeFileSync(path.join(w.wt, 'f.txt'), 'by hand\n'); return () => fs.readFileSync(path.join(w.wt, 'f.txt'), 'utf8') === 'by hand\n'; }],
  ['a new file', (w) => { fs.writeFileSync(path.join(w.wt, 'notes.txt'), 'n'); return () => fs.existsSync(path.join(w.wt, 'notes.txt')); }],
  ['a commit no branch has', (w) => { fs.writeFileSync(path.join(w.wt, 'c.txt'), 'c'); git(w.wt, 'add', '-A'); git(w.wt, 'commit', '-q', '-m', 'by hand'); const s = git(w.wt, 'rev-parse', 'HEAD'); return () => git(w.wt, 'rev-parse', 'HEAD') === s; }],
]) test(`the worktree: ${what} made there by someone else stops the train before it resets anything`, () => {
  const w = world(); T.writeReady(w.data, [branch(w, 'x1', 'x.txt', 'x\n')]); const still = make(w);
  const r = run1(w);
  assert.equal(still(), true);
  assert.match(r.stopped || '', /worktree/); assert.deepEqual([r.landed, T.readReady(w.data).length], [[], 1]);
});

test('the worktree: a tracked file edited there during the check is left as it is, and nothing lands: what was checked is not the commit', () => {
  const w = world(); T.writeReady(w.data, [branch(w, 'x1', 'x.txt', 'x\n')]);
  const r = run1(w, during(w, `fs.writeFileSync('f.txt','by hand\\n');`));
  assert.equal(fs.readFileSync(path.join(w.wt, 'f.txt'), 'utf8').replace(/\r/g, ''), 'by hand\n');
  assert.match(r.stopped || '', /f\.txt/); assert.deepEqual(r.landed, []);
});

test('the worktree: another commit checked out there during the check does not land in place of the one that was checked', () => {
  const w = world(); const other = branch(w, 'other', 'other.txt', 'never marked ready\n'); T.writeReady(w.data, [branch(w, 'x1', 'x.txt', 'x\n')]); const before = originMain(w);
  const r = run1(w, during(w, `G('.','checkout','-q','--detach',${J(other.sha)});`));
  assert.equal(originMain(w), before); assert.deepEqual(r.landed, []); assert.match(r.stopped || '', /worktree/);
});

test('GUARD the worktree: files the check itself leaves are cleaned, and the train goes on', () => {
  const w = world(); T.writeReady(w.data, [branch(w, 'a1', 'a.txt', 'a\n'), branch(w, 'red', 'RED', 'r\n')]);
  const f = path.join(w.root, 'leaves.js'); fs.writeFileSync(f, `require('fs').writeFileSync('left-'+Date.now()+'.txt','x');process.exit(require('child_process').spawnSync(process.execPath,[${J(path.join(w.root, 'check.js'))}]).status);`);
  const r = run1(w, { ...w.cfg, check: [process.execPath, f] });
  assert.deepEqual([r.stopped, r.landed.map((x) => x.branch), r.named.map((x) => x.row.branch)], [null, ['a1'], ['red']]);
  assert.equal(git(w.wt, 'status', '--porcelain'), '');
});

test('GUARD the worktree: a merge the train was killed in the middle of is cleaned by the next run', () => {
  const w = world(); const a = branch(w, 'c1', 'f.txt', 'one\nTWO\nthree\n'), b = branch(w, 'c2', 'f.txt', 'one\nzwei\nthree\n'); T.writeReady(w.data, [a]);
  const m = (s, n) => spawnSync('git', ['-C', w.wt, '-c', 'user.name=t', '-c', 'user.email=t@t', 'merge', '--no-ff', '--no-edit', '-m', `Merge ${n} (B, test) by the landing train`, s]);
  m(a.sha, 'c1'); assert.notEqual(m(b.sha, 'c2').status, 0, 'the second merge stops on its conflict');
  const r = run1(w); assert.deepEqual([r.stopped, r.landed.map((x) => x.branch)], [null, ['c1']]);
});

test('the config: a worktree that is the main checkout, or a plain folder inside another checkout, is refused, and nothing there is reset', () => {
  const w = world(); T.writeReady(w.data, [branch(w, 'x1', 'x.txt', 'x\n')]);
  fs.writeFileSync(path.join(w.repo, 'f.txt'), 'his edit\n'); fs.mkdirSync(path.join(w.repo, 'sub')); fs.writeFileSync(path.join(w.repo, 'sub', 'new.txt'), 'n');
  for (const worktree of [w.repo, path.join(w.repo, 'sub')]) {
    const r = run1(w, { ...w.cfg, worktree });
    assert.match(r.stopped || '', /worktree/); assert.equal(fs.readFileSync(path.join(w.repo, 'f.txt'), 'utf8'), 'his edit\n'); assert.equal(fs.existsSync(path.join(w.repo, 'sub', 'new.txt')), true);
  }
});

test('two trains: one that starts while another is building stops at once and leaves the worktree to the first', () => {
  const w = world(); T.writeReady(w.data, [branch(w, 'x1', 'x.txt', 'x\n')]);
  const out = path.join(w.root, 'second.json');
  const r = run1(w, during(w, `const r=cp.spawnSync(process.execPath,[${J(SCRIPT)},'run','--config',${J(cfgFileOf(w))}],{encoding:'utf8',env:{...process.env,CONSONANCE_DATA:${J(w.data)},CONSONANCE_PANE:''}});fs.writeFileSync(${J(out)},r.stdout.split('\\n')[0]);`));
  const second = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.deepEqual([second.landed, second.attempts], [[], 0]); assert.match(second.stopped || '', /another train/);
  assert.deepEqual([r.stopped, r.landed.map((x) => x.branch)], [null, ['x1']]);
});

const trainLock = (w, held) => fs.writeFileSync(path.resolve(w.wt, git(w.wt, 'rev-parse', '--git-dir'), 'landing-train.lock'), JSON.stringify({ pid: process.pid, t: '2026-01-01T00:00:00.000Z', token: 'x', ...held }));
test('a dead train\'s lock whose number another program has now does not hold the next train', () => {
  const w = world(); T.writeReady(w.data, [branch(w, 'x1', 'x.txt', 'x\n')]);
  trainLock(w, { holder_start: '2026-01-01T00:00:00.000Z' });
  const r = run1(w); assert.deepEqual([r.stopped, r.landed.map((x) => x.branch)], [null, ['x1']]);
});
test('a train\'s lock holds while its own program runs, and so does one of the older form with no start time', () => {
  const w = world(); T.writeReady(w.data, [branch(w, 'x1', 'x.txt', 'x\n')]);
  for (const held of [{ holder_start: new Date(Date.now() - process.uptime() * 1000).toISOString() }, {}]) {
    trainLock(w, held); const r = run1(w); assert.match(r.stopped || '', /another train/); assert.deepEqual(r.landed, []);
  }
});

test('the main checkout moved to another branch during the check: nothing lands and that branch does not move', () => {
  const w = world(); git(w.repo, 'branch', 'his', 'main'); T.writeReady(w.data, [branch(w, 'x1', 'x.txt', 'x\n')]); const his = git(w.repo, 'rev-parse', 'his'), before = originMain(w);
  const r = run1(w, during(w, `G(${J(w.repo)},'checkout','-q','his');`));
  assert.deepEqual([git(w.repo, 'rev-parse', 'his'), originMain(w), r.landed], [his, before, []]); assert.match(r.stopped || '', /his/);
});

test('a marker that does not read is a landing cut in two, not no marker: the train stops and the file stays', () => {
  const w = world(), m = path.join(w.data, T.MARK_NAME); T.writeReady(w.data, [branch(w, 'x1', 'x.txt', 'x\n')]); fs.writeFileSync(m, '{"t":"2026');
  const r = run1(w); assert.match(r.stopped || '', /marker/); assert.equal(fs.readFileSync(m, 'utf8'), '{"t":"2026');
});

/** A world whose remote refused the push: main holds the landing, the marker stands. */
function cutInTwo() {
  const w = world(); T.writeReady(w.data, [branch(w, 'r1', 'r.txt', 'r\n')]); const hook = path.join(w.origin, 'hooks', 'pre-receive');
  fs.writeFileSync(hook, '#!/bin/sh\necho "refused by the test" >&2\nexit 1\n'); try { fs.chmodSync(hook, 0o755); } catch (_) { /* Windows */ }
  run1(w); return { w, hook, landing: git(w.repo, 'rev-parse', 'main') };
}

test('reconcile: main holds the unpushed landing and has moved on; the landing is pushed, not reported as "nothing landed"', () => {
  const { w, hook, landing } = cutInTwo(); fs.rmSync(hook);
  fs.writeFileSync(path.join(w.repo, 'h.txt'), 'by hand\n'); git(w.repo, 'add', 'h.txt'); git(w.repo, 'commit', '-q', '-m', 'by hand');
  const rc = T.reconcile(w.cfg, w.data);
  assert.deepEqual([rc.done, originMain(w), T.readReady(w.data)], ['pushed', landing, []]);
});

test('reconcile that could not finish says so with its exit code, and the marker stays', () => {
  const { w } = cutInTwo();
  const r = spawnSync(process.execPath, [SCRIPT, 'reconcile', '--config', cfgFileOf(w)], { encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: w.data } });
  assert.equal(r.status, 1, r.stdout); assert.equal(fs.existsSync(path.join(w.data, T.MARK_NAME)), true);
});

/** A landed batch whose promotion waits for a game; `had` is the build the main checkout holds before the landing. */
async function waiting(had, cfg) {
  const w = world(), app = path.join(w.repo, 'build', 'bin', 'app.bin'); fs.mkdirSync(path.dirname(app), { recursive: true }); if (had) fs.writeFileSync(app, had);
  T.writeReady(w.data, [branch(w, 'g1', 'g.txt', 'g\n')]); const game = standInGame(w); const r = run1(w, cfg && cfg(w)); assert.equal(r.promoted.waiting, true); return { w, app, r, game };
}

test('promotion leaves a build that was made again in the main checkout after the landing, and writes no stamp', async () => {
  const { w, app, game } = await waiting('an old build\n'); fs.writeFileSync(app, 'built here just now\n'); await game.end();
  const p = T.promote(w.cfg, w.data, { wait: true });
  assert.equal(fs.readFileSync(app, 'utf8'), 'built here just now\n'); assert.equal(p.done, false); assert.match(p.error, /app\.bin/);
  assert.equal(fs.existsSync(path.join(w.repo, 'build', 'launch.stamp')), false);
});

test('GUARD promotion replaces the build the main checkout already had at the landing', async () => {
  const { w, app, r, game } = await waiting('an old build\n'); await game.end();
  assert.equal(T.promote(w.cfg, w.data, { wait: true }).done, true); assert.equal(fs.readFileSync(app, 'utf8').trim(), r.sha);
});

test('promotion that cannot write one of its files changes none of them, and says so instead of crashing', async () => {
  const { w, app, game } = await waiting('an old build\n', (x) => during(x, `fs.mkdirSync('build/bin',{recursive:true});fs.writeFileSync('build/bin/z.dll','new');`)); await game.end();
  const p = withFs('copyFileSync', (real, a, b, ...rest) => { if (path.basename(String(b)).startsWith('z.dll')) throw Object.assign(new Error('EBUSY: z.dll'), { code: 'EBUSY' }); return real(a, b, ...rest); }, () => T.promote(w.cfg, w.data, { wait: true }));
  assert.equal(p.done, false); assert.match(p.error, /z\.dll/); assert.equal(fs.readFileSync(app, 'utf8'), 'an old build\n');
  assert.deepEqual(fs.readdirSync(path.dirname(app)), ['app.bin'], 'nothing is left beside it');
});

test('a staging folder that holds a file the train did not put there is left whole, and a run whose build was not staged or promoted exits 1', () => {
  const w = world(), staging = path.join(w.root, 'staging'), his = path.join(staging, 'his.txt'); fs.mkdirSync(staging); fs.writeFileSync(his, 'his');
  const cfg = { ...w.cfg, promote: { ...w.cfg.promote, staging } }; T.writeReady(w.data, [branch(w, 'x1', 'x.txt', 'x\n')]);
  const r = spawnSync(process.execPath, [SCRIPT, 'run', '--config', cfgFileOf(w, cfg)], { encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: w.data, CONSONANCE_PANE: '' } });
  assert.equal(fs.existsSync(his), true); assert.deepEqual(JSON.parse(r.stdout.split('\n')[0]).landed, ['x1'], r.stdout + r.stderr); assert.match(r.stderr, /his\.txt/); assert.equal(r.status, 1);
});

/** A check that leaves an untracked file of its own on every run and is red while the tree holds RED. */
function leaving(w) {
  const f = path.join(w.root, 'leaves.js'); fs.writeFileSync(f, `const fs=require('fs');fs.writeFileSync('report.txt','r');if(process.env.LT_HIS&&!fs.existsSync(process.env.LT_HIS)){fs.writeFileSync(process.env.LT_HIS,'x');fs.writeFileSync('his-notes.txt','his');}process.exit(fs.existsSync('RED')?1:0);`);
  return { ...w.cfg, check: [process.execPath, f], promote: null };
}
const everywhere = (dir, name) => fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && e.name === name).map((e) => fs.readFileSync(path.join(e.parentPath, e.name), 'utf8'));

test('the worktree: a file someone saves there during the check is still on disk after the train, though it cannot be told from the check\'s own', () => {
  const w = world(); T.writeReady(w.data, [branch(w, 'a1', 'a.txt', 'a\n'), branch(w, 'red', 'RED', 'r\n')]); const said = [];
  process.env.LT_HIS = path.join(w.root, 'once'); let r; try { r = T.runTrain(leaving(w), { hold: null, data: w.data, say: (s) => said.push(s) }); } finally { delete process.env.LT_HIS; }
  assert.deepEqual([r.stopped, r.landed.map((x) => x.branch)], [null, ['a1']], 'and the train goes on');
  assert.deepEqual(everywhere(w.root, 'his-notes.txt'), ['his']); assert.ok(said.some((s) => s.includes('his-notes.txt')), J(said));
});

test('the worktree: a file that appears between the look and the cleaning stays, and the train stops', () => {
  const w = world(); T.writeReady(w.data, [branch(w, 'a1', 'a.txt', 'a\n'), branch(w, 'red', 'RED', 'r\n')]); const mine = path.join(w.wt, 'report.txt'), late = path.join(w.wt, 'late.txt'); let looks = 0;
  const r = withFs('statSync', (real, p, ...rest) => { if (String(p) === mine && ++looks === 2) fs.writeFileSync(late, 'late'); return real(p, ...rest); }, () => run1(w, leaving(w)));
  assert.equal(fs.existsSync(late) && fs.readFileSync(late, 'utf8'), 'late'); assert.match(r.stopped || '', /late\.txt/);
});

test('promotion whose stamp cannot be written says so in its result instead of crashing after the landing', () => {
  const w = world(); T.writeReady(w.data, [branch(w, 'x1', 'x.txt', 'x\n')]); fs.mkdirSync(path.join(w.repo, 'build', 'launch.stamp'), { recursive: true });
  const r = run1(w); assert.deepEqual([r.landed.map((x) => x.branch), r.promoted.done], [['x1'], false]); assert.match(r.promoted.error, /stamp/);
});

test('the worktree: when git cannot say what is in it, nothing is reset', () => {
  const w = world(); T.writeReady(w.data, [branch(w, 'x1', 'x.txt', 'x\n')]); fs.writeFileSync(path.join(w.wt, 'f.txt'), 'by hand\n');
  fs.writeFileSync(path.join(path.resolve(w.wt, git(w.wt, 'rev-parse', '--git-dir')), 'index'), 'not an index');
  const r = run1(w); assert.equal(fs.readFileSync(path.join(w.wt, 'f.txt'), 'utf8'), 'by hand\n'); assert.match(r.stopped || '', /git/);
});

test('promotion: when an old file cannot be deleted after the new ones are in place, every new file stays and what is left over is named', async () => {
  const { w, app, r, game } = await waiting('an old build\n', (x) => during(x, `fs.mkdirSync('build/bin',{recursive:true});fs.writeFileSync('build/bin/z.dll','new');`)); const z = path.join(path.dirname(app), 'z.dll'); await game.end();
  const p = withFs('rmSync', (real, f, ...rest) => { if (/app\.bin\.replaced-/.test(String(f))) throw Object.assign(new Error('EPERM: in use'), { code: 'EPERM' }); return real(f, ...rest); }, () => T.promote(w.cfg, w.data, { wait: true }));
  assert.deepEqual([fs.readFileSync(app, 'utf8').trim(), fs.readFileSync(z, 'utf8')], [r.sha, 'new'], J(p)); assert.deepEqual([p.done, /app\.bin\.replaced-/.test(J(p))], [true, true]);
});

test('promotion refused over a newer build goes through once that build is deleted, as the refusal says', async () => {
  const { w, app, r, game } = await waiting('an old build\n'); fs.writeFileSync(app, 'built here just now\n'); await game.end();
  assert.match(T.promote(w.cfg, w.data, { wait: true }).error, /delete it and run promote again/); fs.rmSync(app);
  const p = T.promote(w.cfg, w.data, { wait: true }); assert.deepEqual([p.done, fs.readFileSync(app, 'utf8').trim()], [true, r.sha], J(p));
});

test('promotion whose launch check fails is not reported as done', async () => {
  const { w, game } = await waiting('an old build\n'); await game.end();
  const p = T.promote({ ...w.cfg, promote: { ...w.cfg.promote, launch_check: [process.execPath, '-e', "console.log('LAUNCH FAILED');process.exit(1)"] } }, w.data, { wait: true });
  assert.deepEqual([p.done, /LAUNCH FAILED/.test(p.error || '')], [false, true], J(p));
});
