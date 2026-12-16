#!/usr/bin/env node
'use strict';
// stop.mutants.js (D729, pane P; evidence, not tracked) - run with: node stop.mutants.js <worktree>
// Modelled on consonance/tools/install-holds.mutants.js. The worktree's sources are never written: a temp tree mirrors what
// dev/shell/hooks/stop.test.js reads (dev/shell with lib, hooks, agents; consonance/hooks; consonance/tools/scratch.js; every single file an
// install.ps1 row copies), one mutant is applied to the copy, the copy's stop.test.js runs, the tree is removed. A row whose anchor is not
// found exactly once is NOT APPLIED, never counted as caught.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(process.argv[2] || '.');
const SUITE = 'dev/shell/hooks/stop.test.js';
const STOP = 'dev/shell/hooks/stop.js', INST = 'dev/shell/install.ps1';
const LIVEON = "LiveOn = @('D', 'L');";

const MUTANTS = [
  ['the null guard removed (null stdin throws again)', STOP, "  if (meta === null) { process.stdout.write('{}'); return; }\n", ''],
  ['the null guard returns without printing {}', STOP, "if (meta === null) { process.stdout.write('{}'); return; }", 'if (meta === null) { return; }'],
  ['the null guard tests undefined, not null', STOP, 'if (meta === null)', 'if (meta === undefined)'],
  ['the null guard does not return (falls through to the write)', STOP, "if (meta === null) { process.stdout.write('{}'); return; }", "if (meta === null) { process.stdout.write('{}'); }"],
  ['safeParseJSON maps null to {} (the guard never fires; a null payload writes a row)', STOP, '  try { return JSON.parse(s); }', '  try { return JSON.parse(s) || {}; }'],
  ['LiveOn names D only (L reads EXCLUDED BUT LIVE again)', INST, LIVEON, "LiveOn = @('D');"],
  ['LiveOn names L only', INST, LIVEON, "LiveOn = @('L');"],
  ['LiveOn removed from the stop.js row (the pre-D729 row)', INST, LIVEON + " LiveOnWhy = 'keeper 2026-12-16 07:3x - the day digest back in; registered on L (L391) and D (D726)' }", "}"],
  ['Excluded dropped from the stop.js row (every bare run registers it)', INST, "     Excluded = 'keeper 2026-09-06 06:55 - ready pair only (librarian/2026-09-06.md:603)';\n     LiveOn", '     LiveOn'],
];

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) if (e.isFile()) fs.copyFileSync(path.join(from, e.name), path.join(to, e.name));
}
function tree() {
  const dir = fs.mkdtempSync(path.join(process.env.STOP_MUT_TMP || os.tmpdir(), 'stop-mut-'));
  for (const rel of ['dev/shell', 'dev/shell/lib', 'dev/shell/hooks', 'dev/shell/agents', 'consonance/hooks']) copyDir(path.join(ROOT, ...rel.split('/')), path.join(dir, ...rel.split('/')));
  fs.mkdirSync(path.join(dir, 'consonance', 'tools'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'consonance', 'tools', 'scratch.js'), path.join(dir, 'consonance', 'tools', 'scratch.js'));
  const body = fs.readFileSync(path.join(ROOT, ...INST.split('/')), 'utf8');
  for (const m of body.matchAll(/^\s*@\{\s*From\s*=\s*'([^']+)'/gm)) {
    const rel = m[1].split('\\').join(path.sep), from = path.join(ROOT, rel), to = path.join(dir, rel);
    if (!fs.existsSync(to) && fs.existsSync(from)) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); }
  }
  return dir;
}
function run(dir) {
  const env = { ...process.env }; for (const k of Object.keys(env)) if (/^CONSONANCE_/.test(k)) delete env[k];
  const r = spawnSync(process.execPath, ['--test', '--test-concurrency=1', path.join(dir, ...SUITE.split('/'))], { encoding: 'utf8', env, timeout: 20 * 60 * 1000, windowsHide: true });
  const o = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, ''), n = (k) => Number((o.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')) || [])[1]);
  return { pass: n('pass'), fail: n('fail'), red: o.split('\n').filter((l) => /^✖ /.test(l) && !/failing tests/.test(l)).map((l) => l.replace(/ \(\d.*$/, '')) };
}
const read = (f) => fs.readFileSync(path.join(ROOT, ...f.split('/')), 'utf8');

const control = (() => { const d = tree(); try { return run(d); } finally { fs.rmSync(d, { recursive: true, force: true }); } })();
console.log(`control (unmutated copy)  pass ${control.pass} fail ${control.fail}`);
if (!(control.fail === 0 && control.pass > 0)) { console.log('CONTROL NOT GREEN - no mutant result means anything'); process.exit(1); }
let applied = 0, caught = 0, notApplied = 0;
MUTANTS.forEach(([name, file, anchor, repl], i) => {
  const src = read(file), hits = src.split(anchor).length - 1, label = `${String(i + 1).padStart(2)} ${name}`.padEnd(80);
  if (hits !== 1) { notApplied++; console.log(`${label} NOT APPLIED (anchor found ${hits} times)`); return; }
  applied++;
  const d = tree();
  try {
    fs.writeFileSync(path.join(d, ...file.split('/')), src.replace(anchor, repl));
    const r = run(d);
    if (r.fail > 0) { caught++; console.log(`${label} CAUGHT (${r.fail} red: ${r.red.join(' | ')})`); }
    else console.log(`${label} SURVIVED (pass ${r.pass})`);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
console.log(`\nscore: ${caught}/${applied} caught, ${notApplied} not applied`);
process.exit(caught === applied && notApplied === 0 ? 0 : 1);
