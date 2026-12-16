#!/usr/bin/env node
// A's D729 mutants for the lines D729 added to tier-gate.js (the Set-Location follow and the SPLIT rule). Scratch only: tier-gate.mutants.js is
// outside this node's allow, so these rows are listed in the hand-back for it. Frame as tier-gate.mutants.js: a temp tree per mutant, the anchor
// must occur EXACTLY ONCE or the row is NOT APPLIED, a control first, and both suites (tier-gate.test.js, tier-gate.lap.test.js) judge each.
// Run: node split-mutants.js <repo>   (through heavy-run)
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const REPO = path.resolve(process.argv[2] || '.');
const SRC = path.join('consonance', 'hooks', 'tier-gate.js');
const COPY = [['consonance/hooks', ['tier-gate.js', 'tier-gate.test.js', 'tier-gate.lap.test.js']], ['consonance/tools', ['scratch.js', 'lap-open.js']],
  ['exo_memory/loop', ['packet_room_tier_gate_2026-12-02.md', 'packet_room_pinned_carry_2026-12-02.md']]];   // two rows read the room's own packets (tier-gate.mutants.js's COPY)
const SUITES = ['tier-gate.test.js', 'tier-gate.lap.test.js'];

const MUTANTS = [
  // ---- the Set-Location follow ----
  ['Set-Location is not followed', '(?:cd|chdir|sl|set-location|pushd|push-location)', '(?:cd|chdir|sl|pushd|push-location)'],
  ['sl and chdir are not followed', '(?:cd|chdir|sl|', '(?:cd|'],
  ['pushd and Push-Location are not followed', '|pushd|push-location)', ')'],
  ['-Path and -LiteralPath are not read', String.raw`\s+(?:-(?:literal)?path\s+)?(?:"`, String.raw`\s+(?:"`],
  ['the follow is case-sensitive', String.raw`\s*$/i.exec(seg);`, String.raw`\s*$/.exec(seg);`],
  // ---- the SPLIT rule ----
  ['a split deny is not refused by the hook', "    if (s.decision === 'deny') denials.push(s.reason);\n", ''],
  ['the split rule is not asked by the hook', '    const s = decideSplit(c.text, { name: c.name, prior: c.prior });', "    const s = { decision: 'allow' };"],
  ['no SPLIT line is allowed', 'if (!at.length) return refuse(', "if (!at.length) return { decision: 'allow' }; if (0) return refuse("],
  ['an empty SPLIT line is allowed', 'if (at.every((s) => SPLIT_EMPTY.test(s.said))) return refuse(', 'if (false) return refuse('],
  ['the placeholders are not refused', String.raw`|n\/?a|none|tbd|todo|<[^>]*>)`, ')'],
  ['bold is not stripped from what the line says', String.raw`.replace(/\*\*/g, '').trim()`, '.trim()'],
  ['a packet written before the gate is re-judged', 'if (prior != null && !splitLines(', 'if (false && !splitLines('],
  ['any existing packet is exempt', 'if (prior != null && !splitLines(String(prior).split(/\\r?\\n/)).length)', 'if (prior != null)'],
  ['a fenced SPLIT line counts', '    if (!fence && SPLIT_START.test(l))', '    if (SPLIT_START.test(l))'],
  ['a ">"-quoted SPLIT line counts', String.raw`const SPLIT_START = /^\s*(?:[-*]\s*)?`, String.raw`const SPLIT_START = /^\s*(?:[-*>]\s*)?`],
  ['a SPLIT mid-sentence counts', String.raw`const SPLIT_START = /^\s*(?:`, String.raw`const SPLIT_START = /^.*?(?:`],
];

function tree() {
  const dir = fs.mkdtempSync(path.join(process.env.CONSONANCE_OS_TMP || os.tmpdir(), 'split-mut-'));
  for (const [rel, files] of COPY) { fs.mkdirSync(path.join(dir, rel), { recursive: true }); for (const f of files) fs.copyFileSync(path.join(REPO, rel, f), path.join(dir, rel, f)); }
  return dir;
}
function run(dir, suite) {
  const env = { ...process.env }; for (const k of Object.keys(env)) if (/^CONSONANCE_/.test(k) && k !== 'CONSONANCE_HEAVY_RUN_TOKEN' && k !== 'CONSONANCE_OS_TMP') delete env[k];
  delete env.NODE_TEST_CONTEXT;   // else a child node --test exits 0 and every mutant looks uncaught
  const r = spawnSync(process.execPath, ['--test', '--test-concurrency=1', path.join(dir, 'consonance', 'hooks', suite)], { encoding: 'utf8', env, timeout: 180 * 1000, windowsHide: true });
  const o = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, ''), n = (k) => Number((o.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')) || [])[1]);
  return { pass: n('pass'), fail: n('fail'), hung: r.status === null || !Number.isFinite(n('pass')) };
}

const src = fs.readFileSync(path.join(REPO, SRC), 'utf8').replace(/\r\n/g, '\n');
for (const suite of SUITES) {
  const d = tree(); let c; try { c = run(d, suite); } finally { fs.rmSync(d, { recursive: true, force: true }); }
  console.log(`control (unmutated copy) ${suite.padEnd(24)} pass ${c.pass} fail ${c.fail}`);
  if (!(c.fail === 0 && c.pass > 0)) { console.log('CONTROL NOT GREEN'); process.exit(1); }
}
let applied = 0, caught = 0, notApplied = 0;
MUTANTS.forEach(([label, from, to], i) => {
  const hits = src.split(from).length - 1;
  if (hits !== 1) { notApplied++; console.log(`#${i + 1} ${label}: NOT APPLIED (anchor found ${hits} times)`); return; }
  applied++;
  const d = tree();
  try {
    fs.writeFileSync(path.join(d, SRC), src.replace(from, () => to));
    const rs = SUITES.map((s) => run(d, s)), ok = rs.some((r) => r.fail > 0 || r.hung);
    if (ok) caught++;
    console.log(`#${i + 1} ${label}: ${ok ? 'caught' : 'SURVIVED'} (${rs.map((r, k) => `${SUITES[k]} ${r.pass}/${r.fail}${r.hung ? ' hung' : ''}`).join(', ')})`);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
console.log(`\napplied ${applied} / caught ${caught} / NOT APPLIED ${notApplied}   (${applied - caught} survived)`);
process.exitCode = applied - caught > 0 || notApplied > 0 ? 1 : 0;
