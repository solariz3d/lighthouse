// counts.js (pane B, D684 review): the README's line counts at a commit, by P's reconstruction of the 0.4.29 method: tracked files at the commit,
// tests = every .js under test/ and app/test/; program = .js .cjs .rs .ps1 .css .html under src/, app/ (not app/test/), src-tauri/src/, scripts/. Lines = newline count.
'use strict';
const { execFileSync } = require('child_process'), [G, rev] = process.argv.slice(2);
const files = execFileSync('git', ['-C', G, 'ls-tree', '-r', '--name-only', rev], { maxBuffer: 1 << 28 }).toString().split('\n').filter(Boolean);
const lines = (f) => { const b = execFileSync('git', ['-C', G, 'cat-file', 'blob', `${rev}:${f}`], { maxBuffer: 1 << 28 }); let n = 0; for (const c of b) if (c === 10) n++; return n; };
const test = files.filter((f) => /^(test|app\/test)\//.test(f) && /\.js$/.test(f));
const prog = files.filter((f) => /^(src|app|src-tauri\/src|scripts)\//.test(f) && !/^app\/test\//.test(f) && /\.(js|cjs|rs|ps1|css|html)$/.test(f));
const sum = (l) => l.reduce((a, f) => a + lines(f), 0);
const by = {}; for (const f of prog) { const k = f.startsWith('src-tauri/') ? 'src-tauri/src' : f.split('/')[0]; by[k] = (by[k] || 0) + lines(f); }
console.log(rev, 'tests', sum(test), 'in', test.length, 'files; program', sum(prog), JSON.stringify(by));
