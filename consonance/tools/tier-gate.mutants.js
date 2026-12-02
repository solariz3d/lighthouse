#!/usr/bin/env node
'use strict';
// tier-gate.mutants.js - run with: node consonance/tools/tier-gate.mutants.js [--only <n>]     (D688; holds the heavy-run lock itself)
//
// A GATE THAT MISFIRES BLOCKS SEATS SILENTLY, AND ONE THAT GOES SLACK LETS THE HOURS BACK IN. Each line of tier-gate.js that refuses, allows, reads
// the packet or fails open is broken here one at a time, and tier-gate.test.js must go red.
//
// THE TRACKED SOURCES ARE NEVER WRITTEN. A temp tree mirrors what the suite reads (the hook, its test, and the D688 packet its row 15 reads); the
// copy is mutated, the copy's suite runs, the tree is removed. Every anchor must occur EXACTLY ONCE or the row is NOT APPLIED (counted as such,
// never as a catch). The frame is janitor.mutants.js's.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const HERE = __dirname, REPO = path.resolve(HERE, '..', '..');
const SRC = 'tier-gate.js', SUITE = 'tier-gate.test.js';
const COPY = [['consonance/hooks', [SRC, SUITE]], ['consonance/tools', ['scratch.js']], ['exo_memory/loop', ['packet_room_tier_gate_2026-12-02.md']]];

const MUTANTS = [
  // ---- the top TIER line ----
  ['every packet is dated before the gate', SRC, "const GATE_SINCE = '2026-12-02';", "const GATE_SINCE = '2099-01-01';"],
  ['a TIER line anywhere counts as near the top', SRC, 'const TOP_LINES = 15;', 'const TOP_LINES = 100000;'],
  ['no TIER line is allowed', SRC, 'if (!topLine) return refuse(', "if (!topLine) return { decision: 'allow' }; if (0) return refuse("],
  ['a TIER line in the wrong form is allowed', SRC, 'if (!t0) return refuse(`Its TIER line is not', "if (!t0) return { decision: 'allow' }; if (0) return refuse(`Its TIER line is not"],
  ['any line starting "tier" is a TIER line', SRC, String.raw`const TIER_START = /^\s*(?:[-*>]\s*)?(?:\*\*)?TIER(?:\*\*)?\s*:/i;`, String.raw`const TIER_START = /^\s*(?:[-*>]\s*)?(?:\*\*)?TIER\b/i;`],
  ['"seen at once" is not read', SRC, "seen: m[3].toLowerCase(), cheap", "seen: 'yes', cheap"],
  ['prove it by category: any named category passes', SRC, '.every(isCategory);', '.every(() => true);'],
  ['prove it by category: the category is not read', SRC, "  if (!anyNo(t0) && t0.tier === 'prove it' && !namesCategory(t0.category)) return refuse(", "  if (!anyNo(t0) && t0.tier === 'prove it') return refuse("],
  ['a lower tier with a "no" is allowed', SRC, "  if (anyNo(t0) && t0.tier !== 'prove it') return refuse(", "  if (false) return refuse("],
  ['prove it by default is allowed', SRC, "  if (!anyNo(t0) && t0.tier === 'prove it' && !namesCategory(t0.category)) return refuse(", "  if (false) return refuse("],
  // ---- Amended ----
  ['an Amended TIER line is ignored', SRC, '      tierNow = t;\n', ''],
  ['a raise that does not say what went wrong is allowed', SRC, '      if (rank(t.tier) > rank(tierNow.tier) && said.length === 0) return refuse(', '      if (false) return refuse('],
  ['an Amended lowering with a "no" is allowed', SRC, "      if (rank(t.tier) < rank(tierNow.tier) && anyNo(t) && t.tier !== 'prove it') return refuse(", '      if (false) return refuse('],
  // ---- just do it ----
  ['just do it: a check set is allowed', SRC, String.raw`  ['a check set', /\bcheck[- ]sets?\b/i],` + '\n', ''],
  ['just do it: a picture round is allowed', SRC, "  ['a picture round',", "  ['a picture round', /$^/], ['x',"],
  ['just do it: mutants are allowed', SRC, String.raw`  ['mutants', /\bmutants?\b|\bmutation\b/i],` + '\n' + String.raw`  ['a full suite', /\b(?:full|whole|entire)\s+(?:test\s+)?suite\b/i],` + '\n  [\'a wait', String.raw`  ['a full suite', /\b(?:full|whole|entire)\s+(?:test\s+)?suite\b/i],` + '\n  [\'a wait'],
  ['just do it: a full suite is allowed', SRC, String.raw`  ['a full suite', /\b(?:full|whole|entire)\s+(?:test\s+)?suite\b/i],` + '\n  [\'a wait', "  ['a wait"],
  ['just do it: a wait on a review is allowed', SRC, "  ['a wait on a review',", "  ['a wait on a review', /$^/], ['x',"],
  ['a negated check counts', SRC, '        if (!NEGATION.test(line.slice(0, m.index)) && ', '        if ('],
  ['the landing\'s own suite counts as this lap\'s', SRC, ' && !NOT_THIS_LAP.test(line.slice(m.index + m[0].length))', ''],
  ['quoted words count as steps', SRC, '    const line = unquoted(raw);', '    const line = raw;'],
  ['a struck step counts', SRC, '|“[^”]*”|~~.*?~~/g', '|“[^”]*”/g'],
  ['wrapped lines are read one by one', SRC, '  const body = logical(lines.filter(', '  const body = (lines.filter('],
  // ---- check it ----
  ['check it: a harness is allowed', SRC, String.raw`  ['a harness', /\bharness(?:es)?\b/i],` + '\n', ''],
  ['check it: three test files are allowed', SRC, 'if (files.length > 2) return refuse(', 'if (files.length > 3) return refuse('],
  ['check it: a hand-back\'s evidence test file counts', SRC, String.raw`.filter((p) => !/(?:^|[\\/])handback[\\/]/i.test(p))`, ''],
  // ---- the hook ----
  ['no file is a packet', SRC, String.raw`return /(?:^|\/)exo_memory\/loop\/packet_[^/]*\.md$/i.test(n);`, 'return false;'],
  ['every file is a packet', SRC, String.raw`return /(?:^|\/)exo_memory\/loop\/packet_[^/]*\.md$/i.test(n);`, 'return true;'],
  ['an Edit is judged by the file before it', SRC, '    text = e.replace_all ? text.split(e.old_string).join(e.new_string) : text.replace(e.old_string, () => e.new_string);\n', ''],
  ['an Edit of a file it cannot read fails closed', SRC, "let text; try { text = fs.readFileSync(file, 'utf8'); } catch (_) { return null; }", "let text; try { text = fs.readFileSync(file, 'utf8'); } catch (_) { return ''; }"],
  ['an Edit whose old text is missing fails closed', SRC, " || !text.includes(e.old_string)) return null;", ') return null;'],
  ['an unreadable payload fails closed', SRC, "let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return process.exit(0); }", "let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return emitDeny('unreadable'); }"],
  ['a deny is not written', SRC, "  if (denials.length) return emitDeny(denials.join('\\n\\n'));", '  if (denials.length) return process.exit(0);'],
  ['the ledger is not written', SRC, "if (dir) fs.appendFileSync(path.join(dir, 'tier-gate.jsonl')", "if (false) fs.appendFileSync(path.join(dir, 'tier-gate.jsonl')"],
  // ---- the commit ----
  ['a staged packet is not read', SRC, ".split('\\0').filter(isPacket);", ".split('\\0').filter(() => false);"],
  ['a packet named on the command line is not read', SRC, '    for (const p of named) out.push(', '    for (const p of []) out.push('],
  ['git -C is not followed', SRC, '    if (c) dir = path.resolve(', '    if (false) dir = path.resolve('],
  ['a named path unchanged from HEAD is read too', SRC, "      .filter((p) => gitOut(top, ['status', '--porcelain', '--', p]).trim() !== '');", ''],
];

function tree() {
  const dir = require('./scratch.js').mkdtemp('tier-mut-');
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
  require('./heavy-run.js').hold({ cmd: 'tier-gate.mutants' });   // ONE HEAVY RUNNER PER TREE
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
