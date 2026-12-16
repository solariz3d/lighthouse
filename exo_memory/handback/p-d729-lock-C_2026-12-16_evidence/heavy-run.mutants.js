#!/usr/bin/env node
'use strict';
// heavy-run.mutants.js (scratch, pane C, D729; NOT committed: outside the node's allow) - the shape of consonance/tools/landed-live.mutants.js.
// Run: node heavy-run.mutants.js <worktree> [--only <n>]   (through heavy-run.js --run, which holds the lock)
// Each row mutates ONE rule of heavy-run.js's takeover (the young lock, its second witness, the dead holder, the race, status), in a temp COPY of the
// files the suite loads (heavy-run.js, heavy-run.test.js, scratch.js, state-manifest.js, janitor.js); the copy's heavy-run.test.js must go RED.
// The tracked sources are never written. Every anchor must occur EXACTLY ONCE or the row is NOT APPLIED (counted as such, never as a catch).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const WT = path.resolve(process.argv[2] || '.');
const HERE = path.join(WT, 'consonance', 'tools');
const SRC = 'heavy-run.js', SUITE = 'heavy-run.test.js', COPY = [SRC, SUITE, 'scratch.js', 'state-manifest.js', 'janitor.js'];

const MUTANTS = [
  ['no young lock: YOUNG_MS is 0 (kill(0) alone takes any lock)', 'const YOUNG_MS = 30 * 60 * 1000;', 'const YOUNG_MS = 0;'],
  ['the second witness ignored (a young lock taken on kill(0) alone)', 'if (second !== true) {', 'if (false) {'],
  ['"cannot tell" read as gone (null takes a young lock)', 'if (second !== true) {', 'if (second === false) {'],
  ['a lock of unknown age counts as OLD', 'if (age === null || age < YOUNG_MS) {', 'if (age !== null && age < YOUNG_MS) {'],
  ['the young boundary off by one ms (<=)', 'if (age === null || age < YOUNG_MS) {', 'if (age === null || age <= YOUNG_MS) {'],
  ['a dead holder is never taken (the TaskStop case parks the room)', 'stale = !alive(h.pid);', 'stale = false;'],
  ['EPERM read as dead (a holder we may not touch is taken)', "return e.code === 'EPERM';", 'return false;'],
  ['tasklist always says gone', 'return !listed;', 'return true;'],
  ['tasklist failure read as gone', "if (!r || r.error || r.status !== 0 || typeof r.stdout !== 'string') return null;\n  const listed", "if (!r || r.error || r.status !== 0 || typeof r.stdout !== 'string') return true;\n  const listed"],
  ['the race: another runner\'s fresh lock is kept aside, not put back', 'moved.token !== h.token', 'false'],
  ['a reused pid is never noticed (a live stranger parks the slot)', 'if (!sameHolder(h, id)) { stale = true;', 'if (false) { stale = true;'],
  ['status: a dead young lock reads free on kill(0) alone', "if (age !== null && age >= YOUNG_MS) return { state: 'free', stale: 'dead' };", "return { state: 'free', stale: 'dead' };"],
  ['status: a young lock tasklist cannot judge reads free', 'return confirmGone(h.pid) === true ?', 'return confirmGone(h.pid) !== false ?'],
];

function tree() {
  const dir = fs.mkdtempSync(path.join(process.env.MUT_TMP || os.tmpdir(), 'hr-mut-'));
  fs.mkdirSync(path.join(dir, 'consonance', 'tools'), { recursive: true });
  // + what the suite's WIRING row sweeps (js-suite.js, mutant-harness.js, every *.mutants.js): read only, never run. Without them the control is red (140/1).
  const wiring = ['js-suite.js', 'mutant-harness.js', ...fs.readdirSync(HERE).filter((f) => f.endsWith('.mutants.js'))];
  for (const f of [...COPY, ...wiring]) fs.copyFileSync(path.join(HERE, f), path.join(dir, 'consonance', 'tools', f));
  return dir;
}
function run(dir) {
  const env = { ...process.env }; delete env.CONSONANCE_HEAVY_RUN_TOKEN; delete env.CONSONANCE_PANE;
  const t0 = Date.now();
  const r = spawnSync(process.execPath, ['--test', '--test-concurrency=1', path.join(dir, 'consonance', 'tools', SUITE)], { encoding: 'utf8', env, timeout: 10 * 60 * 1000, windowsHide: true, cwd: dir });
  const o = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, ''), n = (k) => Number((o.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')) || [])[1]);
  const failed = [...o.matchAll(/^✖ (.{0,110})/gm)].map((m) => m[1]).filter((s) => !/^failing tests/.test(s));
  return { pass: n('pass'), fail: n('fail'), failed: [...new Set(failed)].slice(0, 2), secs: Math.round((Date.now() - t0) / 1000), signal: r.signal, error: r.error && r.error.code, oks: (o.match(/^✔ /gm) || []).length };
}

function main() {
  const onlyAt = process.argv.indexOf('--only'), only = onlyAt > 0 ? Number(process.argv[onlyAt + 1]) : null;
  const src = fs.readFileSync(path.join(HERE, SRC), 'utf8');
  const crlf = /\r\n/.test(src);
  const control = (() => { const d = tree(); try { return run(d); } finally { fs.rmSync(d, { recursive: true, force: true }); } })();
  console.log(`control (unmutated copy)  pass ${control.pass} fail ${control.fail}${crlf ? '  (source is CRLF)' : ''}`);
  if (!(control.fail === 0 && control.pass > 0)) { console.log('CONTROL NOT GREEN - no mutant result means anything'); process.exitCode = 1; return; }
  let applied = 0, caught = 0, notApplied = 0;
  MUTANTS.forEach(([name, anchor0, repl0], i) => {
    if (only != null && only !== i + 1) return;
    const anchor = crlf ? anchor0.replace(/\n/g, '\r\n') : anchor0, repl = crlf ? repl0.replace(/\n/g, '\r\n') : repl0;
    const hits = src.split(anchor).length - 1, label = `${String(i + 1).padStart(2)} ${name}`.padEnd(80);
    if (hits !== 1) { notApplied++; console.log(`${label} NOT APPLIED (anchor found ${hits} times)`); return; }
    applied++;
    const d = tree();
    try {
      fs.writeFileSync(path.join(d, 'consonance', 'tools', SRC), src.replace(anchor, repl));
      const r = run(d);
      const ok = r.fail > 0;
      if (ok) caught++;
      console.log(`${label} ${ok ? 'CAUGHT' : Number.isNaN(r.fail) ? 'NO RESULT (no summary: ' + r.secs + ' s, signal ' + r.signal + ', error ' + r.error + ', ' + r.oks + ' rows passed before)' : 'SURVIVED'}  pass ${r.pass} fail ${r.fail}${ok ? '  first red: ' + r.failed[0] : ''}`);
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
  console.log(`\napplied ${applied} / caught ${caught} / NOT APPLIED ${notApplied}`);
  if (caught !== applied || notApplied) process.exitCode = 1;
}
main();
