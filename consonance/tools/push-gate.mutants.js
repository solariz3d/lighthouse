#!/usr/bin/env node
'use strict';
// push-gate.mutants.js - run with: node consonance/tools/push-gate.mutants.js [--only <n>]     (holds the heavy-run lock itself)
// (about 25 s a row: each run builds real git repositories in a temp folder)
//
// A GREEN SUITE IS A CLAIM ABOUT THE TESTS, NOT ABOUT THE CODE. Each row below undoes or loosens one part of how the push gate finds a push in a command; consonance/hooks/push-gate.test.js
// must turn RED for it. THE TRACKED SOURCES ARE NEVER WRITTEN: the hook, its test file and scratch.js are copied to a temp tree, the copy is mutated, the
// copy's suite runs, the tree is removed. An anchor must occur EXACTLY ONCE or the row is NOT APPLIED (counted as such, never as a catch).
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const SRC = 'consonance/hooks/push-gate.js', SUITE = 'consonance/hooks/push-gate.test.js', ALSO = ['consonance/tools/scratch.js'];

const MUTANTS = [
  ['the command word must be the first again (timeout 60 git push goes unscanned)', 'const w = s.words, start = commandStart(w); let i = start;', 'const w = s.words, start = w.findIndex((x) => !ASSIGNMENT.test(x)) < 0 ? w.length : w.findIndex((x) => !ASSIGNMENT.test(x)); let i = start;'],
  ['a keyword or a bracket before the command hides the push again', " || /^(?:then|do|else|!|time|\\{|\\(|&)$/.test(x)) { i++; continue; }", ") { i++; continue; }"],
  ["PowerShell's if (...) { } is not read up to the brace", "i = brace > i ? brace + 1 : i + 1; continue; }", "i = i + 1; continue; }"],
  ["Bash's if / while without a brace hides the command", "i = brace > i ? brace + 1 : i + 1; continue; }", "i = brace > i ? brace + 1 : w.length; continue; }"],
  ['timeout is no longer read through', "if (/^(?:timeout|env|nohup)$/.test(x)) {", "if (/^(?:env|nohup)$/.test(x)) {"],
  ["a runner's own flags and numbers are not skipped", "i++; while (i < w.length && (/^-/.test(w[i]) || /^\\d+(?:\\.\\d+)?[smhd]?$/.test(w[i]) || ASSIGNMENT.test(w[i]))) i++; continue; }", "i++; continue; }"],
  ["a runner's arguments are skipped whatever they are (timeout 60 echo git push is read as a push)", "|| ASSIGNMENT.test(w[i]))) i++; continue; }", "|| ASSIGNMENT.test(w[i]) || w[i] === 'echo')) i++; continue; }"],
  ['git may stand at any word (man git push is read as a push)', "    return i;\n  }\n}", "    { const g = w.indexOf('git', i); return g > i ? g : i; }\n  }\n}"],
  ['the bracket that closes a block around the push is read as the remote', " && !(wrapped && /^[)}]+$/.test(w[k]))) rest.push(w[k]);", ") rest.push(w[k]);"],
  ['a closing bracket is dropped from a push that was read before (a ref named } is lost)', " && !(wrapped && /^[)}]+$/.test(w[k]))) rest.push(w[k]);", " && !/^[)}]+$/.test(w[k])) rest.push(w[k]);"],
  ["git's two-word options hide the push again (--git-dir d)", "else if ((w[i] === '-c' || TWO_WORD.test(w[i])) && w[i + 1]) i += 2;", "else if (w[i] === '-c' && w[i + 1]) i += 2;"],
  ["a command inside ( ) is not read (`(cd r && git push)`)", "    if (c === '(') { open(')', { ...fr.at }, fr.body); continue; }\n", ""],
  ["a command inside $( ) is not read", "    if (c === '$' && text[i + 1] === '(') { open(')', { ...fr.at }, fr.body); i++; continue; }\n", ""],
  ["a block glued to its brace is not read (`{git push}`)", "finish(fr); open('}', fr.at, body); continue;", "fr.cur += c; continue;"],
  ["a pair of backticks is not read", "if (inner && inner.pushes.length) {", "if (false) {"],
  ["a cd inside a subshell moves what stands after the bracket", "    if (c === '(') { open(')', { ...fr.at }, fr.body); continue; }", "    if (c === '(') { open(')', fr.at, fr.body); continue; }"],
  ["a cd inside a block is forgotten after it", "finish(fr); open('}', fr.at, body); continue;", "finish(fr); open('}', { ...fr.at }, body); continue;"],
  ["a function's body is read as run", "if (!w.length || fr.body) return;", "if (!w.length) return;"],
  ["text in '...' is read as commands", "fr.cur += text.slice(i, e + 1); i = e; continue; }\n    const fresh", "fr.cur += c; continue; }\n    const fresh"],
  ["a comment is read as commands", "if (c === '#' && fresh) {", "if (false) {"],
  ["a bracket left open still counts as a clean reading, which then stands alone", "  if (stack.length > 1) clean = false;\n", ""],
  ["a reading that lost a push stands alone", "if (b.clean && b.pushes.length >= plain.length) return b.pushes;", "return b.pushes;"],
  ["a file git takes as binary is not read", "'--text', ", ""],
  ["a UTF-16 file is not read", "|| (t.includes('\\u0000') ?", "|| (false ?"],
  ["an added line that starts with ++ is taken for a file name", "    if (left > 0 && l.startsWith('+')) {", "    if (left > 0 && l.startsWith('+') && !l.startsWith('+++ ')) {"],
  ["a file name outside ASCII is named wrong", "'latin1').toString('utf8')", "'latin1').toString('latin1')"],
];

function tree() {
  const dir = require('./scratch.js').mkdtemp('pg-mut-');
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
  require('./heavy-run.js').hold({ cmd: 'push-gate.mutants' });   // ONE HEAVY RUNNER PER TREE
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
