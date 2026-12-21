// E review3: does a target resolve at the session cwd itself when every cd in the command goes elsewhere? Enumerated, not sampled:
// cd forms (quoted, cut, unquoted) x separators x relative targets that name the folder itself (. and *) x wrappers. Every cd names `d`, never
// the cwd, so a target AT the cwd (C:/fixture/cwd or C:/fixture/cwd/*) is a folder the command never deletes. usage: node cwd-prop.cjs <tree>...
'use strict';
delete process.env.CONSONANCE_DREAM;
const path = require('path'), CWD = 'C:\\fixture\\cwd';
const cds = [['"', 'cd "d"'], ['"', "cd 'd'"], ['"', 'Set-Location "d"'], ['"', "Set-Location -Path 'd'"], ['"', 'pushd "d"'], ['"', 'sl "d"'], ['"', 'chdir "d"'], ['"', 'cd C:/fixture/"d"'], ['u', 'cd d'], ['u', 'Set-Location -Path d']];
const seps = [' && ', '; ', '\n'];
const dels = ['rm -rf .', 'rm -rf *', 'Remove-Item -Recurse -Force .', 'rm -rf ./*'];
const swap = (s, q) => s.replace(/["']/g, q);
const wraps = [['top', (s) => s], ['( )', (s) => `(${s})`], ['{ }', (s) => `{ ${s}; }`], ['$( )', (s) => `echo "$(${s})"`], ['bash -c "', (s) => `bash -c "${swap(s, "'")}"`], ["pwsh -c '", (s) => `pwsh -c '${swap(s, '"')}'`], ['backticks', (s) => `echo \`${s}\``], ['& { }', (s) => `& { ${s} }`]];
for (const tree of process.argv.slice(2)) {
  const G = require(path.resolve(tree, 'hooks/delete-gate.js'));
  let n = 0; const at = {}, ex = [];
  for (const [kind, cd] of cds) for (const sep of seps) for (const del of dels) for (const [wn, w] of wraps) {
    const c = w(cd + sep + del); n++;
    const bad = G.deleteTargets(c, 'C:/fixture/cwd').map((t) => path.resolve(t.base, t.target)).filter((p) => p === CWD || p === CWD + '\\*' || p === CWD + '\\.');
    if (bad.length) { const k = `${wn}/${kind === 'u' ? 'unquoted' : 'quoted'}`; at[k] = (at[k] || 0) + 1; if (ex.length < 3) ex.push(JSON.stringify(c)); }
  }
  const total = Object.values(at).reduce((a, b) => a + b, 0);
  console.log(`${tree}: commands ${n} · a target AT the cwd in ${total} · by wrapper/cd: ${JSON.stringify(at)}`);
  for (const e of ex) console.log('    e.g. ' + e);
  delete require.cache[require.resolve(path.resolve(tree, 'hooks/delete-gate.js'))];
}
