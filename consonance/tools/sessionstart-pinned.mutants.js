#!/usr/bin/env node
'use strict';
// sessionstart-pinned.mutants.js - run with: node consonance/tools/sessionstart-pinned.mutants.js [--only <n>]     (D689; holds the heavy-run lock itself)
//
// A CARRY THAT GOES MISSING LOOKS LIKE A NORMAL START: the seat that lost it reads fine until it repeats an old mistake. So each line of
// sessionstart-pinned.js that picks the sources, finds the seat, reads the file, cuts it or fails open is broken here one at a time, and
// sessionstart-pinned.test.js must go red.
//
// THE TRACKED SOURCES ARE NEVER WRITTEN. A temp tree mirrors what the suite reads (the hook, its test, scratch.js, and the seeded librarian file its
// last row reads); the copy is mutated, the copy's suite runs, the tree is removed. Every anchor must occur EXACTLY ONCE or the row is NOT APPLIED
// (counted as such, never as a catch). The frame is janitor.mutants.js's, as tier-gate.mutants.js's.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const HERE = __dirname, REPO = path.resolve(HERE, '..', '..');
const SRC = 'sessionstart-pinned.js', SUITE = 'sessionstart-pinned.test.js';
const COPY = [['consonance/hooks', [SRC, SUITE]], ['consonance/tools', ['scratch.js']], ['exo_memory/pinned', ['librarian.md']]];

const MUTANTS = [
  // ---- which starts are served ----
  ['a resume is not served', SRC, "const SOURCES = ['compact', 'resume'];", "const SOURCES = ['compact'];"],
  ['a compaction is not served', SRC, "const SOURCES = ['compact', 'resume'];", "const SOURCES = ['resume'];"],
  ['a startup is served too', SRC, "const SOURCES = ['compact', 'resume'];", "const SOURCES = ['compact', 'resume', 'startup'];"],
  // ---- the seat ----
  ['any cwd is a seat (its folder name)', SRC, '  if (path.dirname(p).toLowerCase() !== inst.toLowerCase()) return null;\n', ''],
  ['the seat is always the librarian', SRC, '  return SEAT_NAME.test(name) ? name : null;', "  return 'librarian';"],
  ['a fresh pane is served', SRC, " || seat.startsWith('fresh-')) return ledger(", ') return ledger('],
  ['an overseer run is served', SRC, "const skip = process.env.CLAUDE_OVERSEER_RUN ? 'overseer run' : null;", 'const skip = null;'],
  // ---- the cap and the cut ----
  ['the cap is larger', SRC, 'const CAP = 2000;', 'const CAP = 4000;'],
  ['the cut is silent (no line)', SRC, "  if (size > CAP) text += `\\n[pinned] cut:", "  if (false) text += `\\n[pinned] cut:"],
  ['a cut may split a character', SRC, '  if (size > CAP) { k = CAP; while (k > 0 && (buf[k] & 0xC0) === 0x80) k--; }', '  if (size > CAP) { k = CAP; }'],
  ['an over-cap file is dropped', SRC, '  const { text, cut, shown } = render(rel, head.buf, head.size);', "  if (head.size > CAP) return ledger({ event: 'dropped' });\n  const { text, cut, shown } = render(rel, head.buf, head.size);"],
  ['the cut line gives no size', SRC, '[pinned] cut: the file is ${size} bytes and', '[pinned] cut: the file is long and'],
  ['an at-cap file is called cut', SRC, '  return { text, cut: size > CAP, shown: k };', '  return { text, cut: size >= CAP, shown: k };'],
  // ---- word for word ----
  ['line ends are normalised', SRC, "  const shown = buf.subarray(0, k).toString('utf8');", "  const shown = buf.subarray(0, k).toString('utf8').replace(/\\r\\n/g, '\\n');"],
  ['the file is trimmed', SRC, "  const shown = buf.subarray(0, k).toString('utf8');", "  const shown = buf.subarray(0, k).toString('utf8').trim().slice(0, -1);"],
  ['the header names no file', SRC, '  let text = `[pinned] ${rel}, this', '  let text = `[pinned] this'],
  // ---- fail open ----
  ['a folder in the file\'s place reads as empty', SRC, "    if (!st.isFile()) { const e = new Error('not a file'); e.code = 'ENOTFILE'; throw e; }\n", ''],
  ['a missing file is not recorded', SRC, "    return ledger({ event: e && e.code === 'ENOENT' ? 'none' : 'error', source, seat, code: (e && e.code) || 'error' });", '    return;'],
  ['a read error is thrown, not caught', SRC, '  try { head = readHead(file); } catch (e) {', '  head = readHead(file); if (0) { const e = null;'],
  ['a bad payload fails the start', SRC, "  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}') || {}; } catch (_) {", "  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}') || {}; } catch (_) { process.exit(1);"],
  ['the dream gate is gone', SRC, "if (process.env.CONSONANCE_DREAM) process.exit(0);", ''],
];

function tree() {
  const dir = require('./scratch.js').mkdtemp('pinned-mut-');
  for (const [rel, files] of COPY) { fs.mkdirSync(path.join(dir, rel), { recursive: true }); for (const f of files) fs.copyFileSync(path.join(REPO, rel, f), path.join(dir, rel, f)); }
  return dir;
}
function run(dir) {
  const env = { ...process.env }; for (const k of Object.keys(env)) if (/^CONSONANCE_/.test(k) && k !== 'CONSONANCE_HEAVY_RUN_TOKEN' && k !== 'CONSONANCE_OS_TMP') delete env[k];
  const r = spawnSync(process.execPath, ['--test', '--test-concurrency=1', path.join(dir, 'consonance', 'hooks', SUITE)], { encoding: 'utf8', env, timeout: 180 * 1000, windowsHide: true });
  const o = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, ''), n = (k) => Number((o.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')) || [])[1]);
  return { pass: n('pass'), fail: n('fail'), hung: r.status === null || !Number.isFinite(n('pass')) };
}

function main() {
  require('./heavy-run.js').hold({ cmd: 'sessionstart-pinned.mutants' });   // ONE HEAVY RUNNER PER TREE
  const onlyAt = process.argv.indexOf('--only'), only = onlyAt > 0 ? Number(process.argv[onlyAt + 1]) : null;
  const read = (f) => fs.readFileSync(path.join(REPO, 'consonance', 'hooks', f), 'utf8').replace(/\r\n/g, '\n');
  const control = (() => { const d = tree(); try { return run(d); } finally { fs.rmSync(d, { recursive: true, force: true }); } })();
  console.log(`control (unmutated copy)                                        pass ${control.pass} fail ${control.fail}`);
  if (!(control.fail === 0 && control.pass > 0)) { console.log('CONTROL NOT GREEN - no mutant result means anything'); process.exitCode = 1; return; }
  let applied = 0, caught = 0, notApplied = 0;
  MUTANTS.forEach(([name, file, anchor, repl], i) => {
    if (only != null && only !== i + 1) return;
    const src = read(file), hits = src.split(anchor).length - 1, label = `${String(i + 1).padStart(2)} ${name}`.padEnd(80);
    if (hits !== 1) { notApplied++; console.log(`${label} NOT APPLIED (anchor found ${hits} times)`); return; }
    applied++;
    const d = tree();
    try {
      fs.writeFileSync(path.join(d, 'consonance', 'hooks', file), src.replace(anchor, () => repl));
      const r = run(d), ok = r.fail > 0 || r.hung; if (ok) caught++;
      console.log(`${label} pass ${r.pass} fail ${r.fail}  ${ok ? (r.hung ? 'CAUGHT (the suite hung or crashed)' : 'CAUGHT') : 'SURVIVED'}`);
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
  console.log(`\napplied ${applied} / caught ${caught} / NOT APPLIED ${notApplied}   (${applied - caught} survived)`);
  if (applied - caught > 0 || notApplied > 0) process.exitCode = 1;
}

main();
