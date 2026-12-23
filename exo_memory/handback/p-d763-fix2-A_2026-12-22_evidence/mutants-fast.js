'use strict';
// janitor.mutants.js as it is, in two steps a row: first the tests on the row's own subject, and only if none of them fails, the whole file.
// A failing test in the first step is a failing test of the whole file (the control is still the whole file, green), so "CAUGHT" means the same.
// A first step that hangs or matches nothing decides nothing: the whole file runs. "SURVIVED" is only ever said by the whole file.
const fs = require('fs'), Module = require('module');
const at = 'C:/consonance-scratch/a-d762-janitor/consonance/tools/janitor.mutants.js';
let src = fs.readFileSync(at, 'utf8').replace(/\r\n/g, '\n').replace(/^#!.*\n/, '');
const swap = (a, b) => { if (src.split(a).length !== 2) throw new Error('anchor: ' + a); src = src.replace(a, () => b); };
swap('async function run(dir) {', `function firstTests(name) {
  if (/unwatched|file watcher/.test(name)) return 'marked --|file watcher does not|over a megabyte|cannot be asked after|git cannot give';
  if (/git folder/.test(name)) return 'git folder|autostash|git am|normally has';
  if (/own history/.test(name)) return 'own history|only .* names|a commit|tag|reflog';
  if (/hold/.test(name)) return 'hold';
  if (/^ledger/.test(name)) return 'ledger';
  const c = [...name.matchAll(/\\(([a-g])\\)/g)].map((m) => m[1]);
  return c.length ? '\\\\((' + c.join('|') + ')\\\\)' : 'refus|dry|never';
}
async function run(dir, only) {`);
swap("['--test', '--test-concurrency=1', path", "['--test', '--test-concurrency=1', ...(only ? ['--test-name-pattern=' + only] : []), path");
swap('const r = await run(d), ok = r.fail > 0 || r.hung;', "let r = await run(d, firstTests(name)), step = 'own tests'; if (r.hung || !(r.fail > 0)) { r = await run(d); step = 'whole file'; } const ok = r.fail > 0 || r.hung;");
swap("'CAUGHT') : 'SURVIVED'}`", "'CAUGHT') : 'SURVIVED'}  [${step}]`");
swap('only !== i + 1', '![29, 100].includes(i + 1)'); swap('if (only != null && ', 'if (');
const m = new Module(at, null); m.filename = at; m.paths = Module._nodeModulePaths(require('path').dirname(at)); m._compile(src, at);
