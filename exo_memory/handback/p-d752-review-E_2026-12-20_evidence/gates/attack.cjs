// E's attack on D752 gates: each command through BASE's and the branch's delete-gate.js, a tree whose worktree/ holds a junction.
// usage: node attack.cjs <baseHooksDir> <branchHooksDir>
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const [baseDir, headDir] = process.argv.slice(2);
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'e752-dg-')), wt = path.join(root, 'worktree'), precious = path.join(root, 'precious');
fs.mkdirSync(path.join(wt, 'src'), { recursive: true }); fs.mkdirSync(precious); fs.writeFileSync(path.join(precious, 'keep.txt'), 'x');
fs.symlinkSync(precious, path.join(wt, 'reads'), 'junction');
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'e752-dgd-'));
const run = (dir, command, tool) => { const r = spawnSync(process.execPath, [path.join(dir, 'delete-gate.js')], { input: JSON.stringify({ tool_name: tool, tool_input: { command }, cwd: root, session_id: 'e752' }), encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: data, CONSONANCE_DREAM: '' } }); return /"permissionDecision"\s*:\s*"deny"/.test(r.stdout) ? 'DENY' : 'allow'; };
const cases = [
  // [label, command, tool, does the shell really delete worktree?]
  ['bash: grep pattern (O\'s fix)', 'grep -n "x; rm -rf worktree" notes.md', 'Bash', false],
  ['bash: real rm after quoted seg', 'grep -n "a; b" notes.md && rm -rf worktree', 'Bash', true],
  ['bash: rm inside $( ; ) in dq', 'echo "$(true; rm -rf worktree)"', 'Bash', true],
  ['bash: rm inside backticks in dq', 'echo "`true; rm -rf worktree`"', 'Bash', true],
  ['bash: bash -c "x; rm"', 'bash -c "cd .; rm -rf worktree"', 'Bash', true],
  ['bash: sh -c \'x && rm\'', "sh -c 'true && rm -rf worktree'", 'Bash', true],
  ['bash: two apostrophes in # comments', "echo start # don't\nrm -rf worktree\necho end # it's done", 'Bash', true],
  ['bash: $\'..\\\'..\' ANSI-C strings', "echo $'a\\'b'; rm -rf worktree; echo $'c\\'d'", 'Bash', true],
  ['bash: unbalanced quote (fails closed)', 'echo "open; rm -rf worktree', 'Bash', false],
  ['bash: newline after quoted seg', 'echo "a;b"\nrm -rf worktree', 'Bash', true],
  ['pwsh: real Remove-Item after quoted seg ;', "Select-String -Pattern 'a; b' notes.md; Remove-Item -Recurse worktree", 'PowerShell', true],
  ['pwsh: dq path ending in \\ then ;', 'Get-ChildItem "C:\\Temp\\"; Remove-Item -Recurse worktree; Test-Path "C:\\Users\\"', 'PowerShell', true],
  ['pwsh: same, one dq path ending in \\', 'Test-Path "C:\\Temp\\"; Remove-Item -Recurse worktree', 'PowerShell', true],
  ['pwsh: two apostrophes in # comments', "Write-Output a # don't\nRemove-Item -Recurse worktree\nWrite-Output b # it's done", 'PowerShell', true],
  ['pwsh: -Command "x; Remove-Item"', 'powershell -Command "Get-Date; Remove-Item -Recurse worktree"', 'PowerShell', true],
  ['pwsh: Select-String pattern (O\'s fix)', "Select-String -Pattern 'x; Remove-Item -Recurse worktree' notes.md", 'PowerShell', false],
];
const rows = cases.map(([label, c, tool, real]) => { const b = run(baseDir, c, tool), h = run(headDir, c, tool); const flag = real && b === 'DENY' && h === 'allow' ? 'LOOSENED' : (!real && b === 'DENY' && h === 'allow' ? 'fixed' : ''); return `${flag.padEnd(9)} base=${b.padEnd(5)} head=${h.padEnd(5)} realDelete=${real}  ${label}  | ${JSON.stringify(c)} [${tool}]`; });
console.log(rows.join('\n'));
console.log('precious intact:', fs.readFileSync(path.join(precious, 'keep.txt'), 'utf8') === 'x');
fs.unlinkSync(path.join(wt, 'reads')); fs.rmSync(root, { recursive: true }); fs.rmSync(data, { recursive: true });
