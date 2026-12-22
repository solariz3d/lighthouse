#!/usr/bin/env node
'use strict';
// delete-gate.mutants.js - run with: node consonance/tools/delete-gate.mutants.js [--only <n>]     (about 25 s; holds the heavy-run lock itself)
//
// A GREEN SUITE IS A CLAIM ABOUT THE TESTS, NOT ABOUT THE CODE. Each row below undoes one of the delete gate's fixes; consonance/hooks/delete-gate.test.js
// must turn RED for it. THE TRACKED SOURCES ARE NEVER WRITTEN: the hook, its test file and scratch.js are copied to a temp tree, the copy is mutated, the
// copy's suite runs, the tree is removed. An anchor must occur EXACTLY ONCE or the row is NOT APPLIED (counted as such, never as a catch).
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const SRC = 'consonance/hooks/delete-gate.js', SUITE = 'consonance/hooks/delete-gate.test.js', ALSO = ['consonance/tools/scratch.js'];

const MUTANTS = [
  ['the empty item of `-Path a, b` is a target again (the folder the command runs in)', "for (const p of w[i + 1].split(',')) if (p.trim()) out.push(", "for (const p of w[i + 1].split(',')) out.push("],
  ['Remove-Item -r is not recursive again', '/^-r(?:e(?:c(?:u(?:r(?:s(?:e)?)?)?)?)?)?$/i.test(a));\n      if (!recursive) continue;', '/^-rec(?:u(?:r(?:s(?:e)?)?)?)?$/i.test(a));\n      if (!recursive) continue;'],
  ['-re is not counted, only -r', '/^-r(?:e(?:c(?:u(?:r(?:s(?:e)?)?)?)?)?)?$/i.test(a));\n      if (!recursive) continue;', '/^-r(?:ec(?:u(?:r(?:s(?:e)?)?)?)?)?$/i.test(a));\n      if (!recursive) continue;'],
  ['a pattern that is no valid class throws again, and the whole command passes', "catch (_) { if (/\\[[^\\]]*$/.test(leaf)) re = pattern(/[.+^${}()|\\\\[\\]]/g); else return []; }", 'catch (e) { throw e; }'],
  ['a bracket that is never closed matches nothing', "catch (_) { if (/\\[[^\\]]*$/.test(leaf)) re = pattern(/[.+^${}()|\\\\[\\]]/g); else return []; }", 'catch (_) { return []; }'],
  ['a class with its range the wrong way round is read as itself', "catch (_) { if (/\\[[^\\]]*$/.test(leaf)) re = pattern(/[.+^${}()|\\\\[\\]]/g); else return []; }", 'catch (_) { re = pattern(/[.+^${}()|\\\\[\\]]/g); }'],
];

function tree() {
  const dir = require('./scratch.js').mkdtemp('dg-mut-');
  for (const rel of [SRC, SUITE, ...ALSO]) { const to = path.join(dir, ...rel.split('/')); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(ROOT, ...rel.split('/')), to); }
  return dir;
}
function run(dir) {
  const env = { ...process.env }; for (const k of Object.keys(env)) if (/^CONSONANCE_/.test(k)) delete env[k];
  const r = spawnSync(process.execPath, ['--test', '--test-concurrency=1', path.join(dir, ...SUITE.split('/'))], { encoding: 'utf8', env, timeout: 10 * 60 * 1000, windowsHide: true });
  const o = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, ''), n = (k) => Number((o.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')) || [])[1]);
  return { pass: n('pass'), fail: n('fail') };
}
function main() {
  const onlyAt = process.argv.indexOf('--only'), only = onlyAt > 0 ? Number(process.argv[onlyAt + 1]) : null;
  require('./heavy-run.js').hold({ cmd: 'delete-gate.mutants' });   // ONE HEAVY RUNNER PER TREE
  const src = fs.readFileSync(path.join(ROOT, ...SRC.split('/')), 'utf8').replace(/\r\n/g, '\n');
  const control = (() => { const d = tree(); try { return run(d); } finally { fs.rmSync(d, { recursive: true, force: true }); } })();
  console.log(`control (unmutated copy)                              pass ${control.pass} fail ${control.fail}`);
  if (!(control.fail === 0 && control.pass > 0)) { console.log('CONTROL NOT GREEN - no mutant result means anything'); process.exitCode = 1; return; }
  let applied = 0, caught = 0, notApplied = 0;
  MUTANTS.forEach(([name, anchor, repl], i) => {
    if (only != null && only !== i + 1) return;
    const hits = src.split(anchor).length - 1, label = `${String(i + 1).padStart(2)} ${name}`.padEnd(96);
    if (hits !== 1) { notApplied++; console.log(`${label} NOT APPLIED (anchor found ${hits} times)`); return; }
    applied++;
    const d = tree();
    try {
      fs.writeFileSync(path.join(d, ...SRC.split('/')), src.replace(anchor, () => repl));
      const r = run(d), ok = r.fail > 0; if (ok) caught++;
      console.log(`${label} pass ${r.pass} fail ${r.fail}  ${ok ? 'CAUGHT' : 'SURVIVED'}`);
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
  console.log(`\n${applied} applied · ${caught} caught · ${applied - caught} survived · ${notApplied} NOT APPLIED`);
  if (applied - caught > 0 || notApplied > 0) process.exitCode = 1;
}

main();
