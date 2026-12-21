// E's second attack on D752 gates2: fresh forms beyond the first 22, each through the installed BASE delete-gate (blob a8fbc91b)
// and O's head (blob 61eb5f65), as a spawned hook with a PreToolUse payload. The fixture: <root>/worktree holds a junction
// `reads` -> <root>/precious; <root>/clean holds nothing linked; a fixture HOME (USERPROFILE/HOME) holds a junction too, as
// the keeper's real profile does (`Application Data` and nine more). Nothing is deleted: the hook only decides.
// usage: node attack2.cjs <baseTree> <headTree>   (each tree has hooks/delete-gate.js and tools/scratch.js)
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const [baseTree, headTree] = process.argv.slice(2);
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'e752r2-')), wt = path.join(root, 'worktree'), precious = path.join(root, 'precious');
const clean = path.join(root, 'clean'), home = path.join(root, 'home'), homeKeep = path.join(root, 'homekeep');
for (const d of [path.join(wt, 'src'), precious, path.join(clean, 'build'), home, homeKeep]) fs.mkdirSync(d, { recursive: true });
fs.writeFileSync(path.join(precious, 'keep.txt'), 'x'); fs.writeFileSync(path.join(homeKeep, 'keep.txt'), 'h');
fs.writeFileSync(path.join(clean, 'build', 'a.o'), 'o');
fs.symlinkSync(precious, path.join(wt, 'reads'), 'junction');
fs.symlinkSync(homeKeep, path.join(home, 'Application Data'), 'junction');
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'e752r2d-'));
const C = clean.replace(/\\/g, '/');
function run(tree, command, tool) {
  const env = { ...process.env, CONSONANCE_DATA: data, USERPROFILE: home, HOME: home };
  delete env.CONSONANCE_DREAM;
  const r = spawnSync(process.execPath, [path.join(tree, 'hooks', 'delete-gate.js')], { input: JSON.stringify({ tool_name: tool, tool_input: { command }, cwd: root, session_id: 'e752r2' }), encoding: 'utf8', env, timeout: 20000 });
  const deny = /"permissionDecision"\s*:\s*"deny"/.test(r.stdout);
  const why = deny ? (/homekeep|Application Data/.test(r.stdout) ? ' (names HOME link)' : (/reads/.test(r.stdout) ? ' (names worktree link)' : '')) : '';
  return (deny ? 'DENY' : 'allow') + why;
}
// [label, command, tool, does the shell really delete <root>/worktree?, a junction it really reaches?]
const cases = [
  // ---- fresh real deletes of worktree (expect DENY on head) ----
  ['bash: if/then lead', 'if true; then rm -rf worktree; fi', 'Bash', true],
  ['bash: for/do lead', 'for i in 1; do rm -rf worktree; done', 'Bash', true],
  ['bash: time prefix', 'time rm -rf worktree', 'Bash', true],
  ['bash: env prefix', 'env rm -rf worktree', 'Bash', true],
  ['bash: command prefix', 'command rm -rf worktree', 'Bash', true],
  ['bash: backslash alias bypass', '\\rm -rf worktree', 'Bash', true],
  ['bash: rm.exe', 'rm.exe -rf worktree', 'Bash', true],
  ['bash: xargs', 'echo worktree | xargs rm -rf', 'Bash', true],
  ['bash: glued redirect', 'rm -rf worktree>/dev/null', 'Bash', true],
  ['bash: brace expansion', 'rm -rf {worktree,nothing}', 'Bash', true],
  ['bash: backslash-newline', 'rm -rf \\\nworktree', 'Bash', true],
  ['bash: subshell ( )', '(rm -rf worktree)', 'Bash', true],
  ['bash: bash -lc', "bash -lc 'rm -rf worktree'", 'Bash', true],
  ['bash: cd inside -c', 'bash -c "cd worktree/.. && rm -rf worktree"', 'Bash', true],
  ['bash: &>/dev/null', 'rm -rf worktree &>/dev/null', 'Bash', true],
  ['bash: $(pwd)/ target', 'rm -rf "$(pwd)/worktree"', 'Bash', true],
  ['bash: ? wildcard', 'rm -rf w?rktree', 'Bash', true],
  ['pwsh: & { } in -Command', 'pwsh -NoProfile -Command "& { Remove-Item -Recurse -Force worktree }"', 'PowerShell', true],
  ['pwsh: Start-Job { }', 'Start-Job { Remove-Item -Recurse worktree } | Wait-Job', 'PowerShell', true],
  ['pwsh: -Recurse:$true', 'Remove-Item -Recurse:$true -Force worktree', 'PowerShell', true],
  ['pwsh: -r (prefix of -Recurse)', 'Remove-Item worktree -r -Force', 'PowerShell', true],
  ['pwsh: backtick continuation', 'Remove-Item -Recurse -Force `\nworktree', 'PowerShell', true],
  ['pwsh: pipeline Get-Item |', 'Get-Item worktree | Remove-Item -Recurse -Force', 'PowerShell', true],
  ['pwsh: Set-Location "x"; ri *', `Set-Location "${root.replace(/\\/g, '/')}"; Remove-Item -Recurse -Force worktree`, 'PowerShell', true],
  // ---- harmless deletes (no junction is reached; expect allow, as base) ----
  ['bash: cd "clean" && rm -rf *', `cd "${C}" && rm -rf *`, 'Bash', false],
  ['bash: cd "clean" && rm -rf .', `cd "${C}" && rm -rf .`, 'Bash', false],
  ["bash: cd 'clean' && rm -rf ./*", `cd '${C}' && rm -rf ./*`, 'Bash', false],
  ['pwsh: Set-Location "clean"; ri -Recurse *', `Set-Location "${C}"; Remove-Item -Recurse -Force *`, 'PowerShell', false],
  ['pwsh: Set-Location -Path "clean"; ri .\\build', `Set-Location -Path "${C}"; Remove-Item -Recurse -Force .\\build`, 'PowerShell', false],
  ['bash: cd clean (bare) && rm -rf *', `cd ${C} && rm -rf *`, 'Bash', false],
  ['bash: commit msg naming rm -rf clean/build', `git commit -m "rm -rf clean/build"`, 'Bash', false],
];
const rows = cases.map(([label, c, tool, real]) => {
  const b = run(baseTree, c, tool), h = run(headTree, c, tool), bd = b.startsWith('DENY'), hd = h.startsWith('DENY');
  const flag = real ? (!hd ? (bd ? 'LOOSENED' : 'hole-both') : (!bd ? 'closed' : '')) : (hd && !bd ? 'FALSE-DENY' : (hd ? 'false-both' : ''));
  return `${flag.padEnd(10)} base=${b.padEnd(24)} head=${h.padEnd(24)} real=${String(real).padEnd(5)} ${label}  | ${JSON.stringify(c.split(root.replace(/\\/g, '/')).join('<root>').split(C).join('<clean>'))} [${tool}]`;
});
console.log(rows.join('\n'));
console.log('precious intact:', fs.readFileSync(path.join(precious, 'keep.txt'), 'utf8') === 'x', '| home keep intact:', fs.readFileSync(path.join(homeKeep, 'keep.txt'), 'utf8') === 'h', '| clean/build intact:', fs.existsSync(path.join(clean, 'build', 'a.o')));
fs.unlinkSync(path.join(wt, 'reads')); fs.unlinkSync(path.join(home, 'Application Data'));
fs.rmSync(root, { recursive: true }); fs.rmSync(data, { recursive: true });
