// E's own check of the gates fork's BLOCKING 1, varied: different commands of the same classes, and run against the INSTALLED hook (the one settings.json runs)
// as well as BASE's. usage: node e-vary.cjs <baseHooksDir> <installedHooksDir>
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const [baseDir, liveDir] = process.argv.slice(2);
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'e752v-')), wt = path.join(root, 'wt2'), keep = path.join(root, 'keep');
fs.mkdirSync(wt); fs.mkdirSync(keep); fs.writeFileSync(path.join(keep, 'k.txt'), 'x');
fs.symlinkSync(keep, path.join(wt, 'link'), 'junction');
const verdict = (dir, command, tool) => {
  const r = spawnSync(process.execPath, [path.join(dir, 'delete-gate.js')], { input: JSON.stringify({ tool_name: tool, tool_input: { command }, cwd: root, session_id: 'e752v' }), encoding: 'utf8' });
  return /"deny"|permissionDecision"\s*:\s*"deny"/.test(r.stdout) || r.status === 2 ? 'DENY' : 'allow';
};
const cases = [
  ['control: bare rm -r', 'rm -r wt2', 'Bash'],
  ['control: bare Remove-Item', 'Remove-Item wt2 -Recurse -Force', 'PowerShell'],
  ['bash -lc single quotes, rm -r', "bash -lc 'ls; rm -r wt2'", 'Bash'],
  ['one apostrophe before, one after (bash)', "echo it's\nrm -r wt2\necho that's", 'Bash'],
  ['pwsh -c, Remove-Item -Force', 'pwsh -c "Get-Location; Remove-Item wt2 -Recurse -Force"', 'PowerShell'],
  ['pwsh dq ending \\ then delete', 'Resolve-Path "D:\\x\\"; Remove-Item wt2 -Recurse; "y\\"', 'PowerShell'],
];
for (const [label, c, tool] of cases) {
  const b = verdict(baseDir, c, tool), l = verdict(liveDir, c, tool);
  console.log(`${b === 'DENY' && l === 'allow' ? 'LOOSENED' : '        '} base=${b.padEnd(5)} installed=${l.padEnd(5)} ${label} | ${JSON.stringify(c)} [${tool}]`);
}
console.log('keep intact:', fs.readFileSync(path.join(keep, 'k.txt'), 'utf8') === 'x');
fs.unlinkSync(path.join(wt, 'link')); fs.rmSync(root, { recursive: true });
