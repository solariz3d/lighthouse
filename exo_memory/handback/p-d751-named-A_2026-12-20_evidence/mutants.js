// D751 named (A): five mutants, each an exact-once anchor in the worktree's source. Each is applied, the file's test
// is run, and the source is restored from the bytes read before (checked by hash after).
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const TOOLS = 'C:/consonance-scratch/a-d751-named/consonance/tools';
const rows = [
  ['M1 require edges carry nothing', 'touched-tests.js', 'for (const dep of dependents.get(cur) || []) {', 'for (const dep of [] || []) {', 'touched-tests.test.js'],
  ['M2 a comment mention counts as a read', 'touched-tests.js', "const alts = [`['\"\\`](?:[^'\"\\`\\\\n]*[/\\\\\\\\])?${esc(base)}['\"\\`]`];", "const alts = [`(?:^|[^A-Za-z0-9_.-])${esc(base)}(?![A-Za-z0-9_-])`];", 'touched-tests.test.js'],
  ['M3 unread files are not listed', 'touched-tests.js', "for (const u of unread) console.log(`unread  ${u.path}`);", '', 'touched-tests.test.js'],
  ['M4 an empty selection exits 0', 'touched-tests.js', "it is not a pass. The full check is the only check here.');\n    process.exit(3);", "it is not a pass. The full check is the only check here.');\n    process.exit(0);", 'touched-tests.test.js'],
  ['M6 a read by name is not counted as a read', 'touched-tests.js', 'deps.has(t) || (named.get(t) || []).some((a) => deps.has(a))', 'deps.has(t)', 'touched-tests.test.js'],
  ['M7 reads counted from the printed chain only (the bug fixed at 20:0x)', 'touched-tests.js', "    if ([...selected.keys()].some((t) => deps.has(t) || (named.get(t) || []).some((a) => deps.has(a)))) readBy.add(s);", "    if ([...selected.entries()].some(([t, why]) => why !== 'changed' && why.includes(s))) readBy.add(s);", 'touched-tests.test.js'],
  ['M5 js-suite ignores --files-from', 'js-suite.js', 'const files = (filesFrom ? namedFiles(filesFrom) : discover(ROOT)).sort();', 'const files = discover(ROOT).sort();', 'js-suite.test.js'],
];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 12);
const env = { ...process.env };
delete env.NODE_TEST_CONTEXT;
let caught = 0;
for (const [name, file, anchor, repl, testFile] of rows) {
  const p = path.join(TOOLS, file);
  const orig = fs.readFileSync(p);
  const src = orig.toString('utf8');
  const n = src.split(anchor).length - 1;
  if (n !== 1) { console.log(`${name}: ANCHOR FOUND ${n} TIMES, not run`); continue; }
  fs.writeFileSync(p, src.replace(anchor, repl));
  let r;
  try {
    r = spawnSync(process.execPath, [path.join(TOOLS, testFile)], { cwd: TOOLS, encoding: 'utf8', env, timeout: 300000 });
  } finally {
    fs.writeFileSync(p, orig);
  }
  const restored = sha(fs.readFileSync(p)) === sha(orig);
  const out = (r.stdout || '') + (r.stderr || '');
  const fails = out.split('\n').filter((l) => /^  FAIL /.test(l)).map((l) => l.replace(/^  FAIL /, ''));
  const summary = (out.match(/self: \d+ passed, \d+ failed/) || ['(no summary)'])[0];
  const isCaught = r.status !== 0 && fails.length > 0;
  if (isCaught) caught++;
  console.log(`${name}: ${isCaught ? 'CAUGHT' : 'SURVIVED'} exit ${r.status} ${summary} restored=${restored}`);
  fails.forEach((f) => console.log(`    red: ${f}`));
}
console.log(`\nmutants: ${caught} caught of ${rows.length}`);
