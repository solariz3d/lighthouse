// Runs the four touched JS test files from the worktree; one summary line per file, the failing names, written to js-<label>.txt.
const { spawnSync } = require('child_process');
const fs = require('fs');
const wt = 'C:/consonance-scratch/c-l370/wt/consonance/';
const files = ['tools/lap-row.test.js', 'ui/chain-indicator.test.js', 'tools/chain-status.test.js', 'tools/boundary-check.test.js'];
const label = process.argv[2] || 'run';
let out = '';
for (const f of files) {
  const r = spawnSync(process.execPath, [wt + f], { cwd: 'C:/consonance-scratch/c-l370/wt', encoding: 'utf8', windowsHide: true, timeout: 600000 });
  const all = (r.stdout || '') + (r.stderr || '');
  const fails = all.split('\n').filter(l => /^not ok|^\s*FAIL|^  FAIL|✖/.test(l)).slice(0, 30);
  const sum = all.split('\n').filter(l => /^# (pass|fail) |passed, \d+ failed/.test(l)).join(' | ');
  out += `${f} exit=${r.status} ${sum}\n` + fails.map(l => '   ' + l.trim()).join('\n') + (fails.length ? '\n' : '');
}
fs.writeFileSync(`C:/consonance-scratch/c-l370/js-${label}.txt`, out);
console.log(out);
