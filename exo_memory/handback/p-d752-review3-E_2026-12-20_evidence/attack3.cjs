// E's review3 attack on O's cut-cd fix (delete-gate.js b68e83b5e): quoted and cut cds with every separator, Set-Location / Push-Location /
// -Path forms, cd chains, cds into a junction-holding folder (must stay refused), and every deny text's paths against the command's real targets.
// Three hooks: base (installed blob a8fbc91b), mid (0da143512, review2's RED), fix (b68e83b5e). Nothing is deleted: the hook only decides.
// Fixture: <r>/cwd is the session cwd (clean, holds sub/); <r>/wt and <r>/sp ace hold a junction; <r>/clean holds build/ only; a fixture home
// holds a junction. A second session cwd, <r>/lcwd, holds a junction of its own (links/), for the deny-text check: a deny naming it names a path
// the command does not target.
// usage: node attack3.cjs <baseTree> <midTree> <fixTree>
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const trees = { base: process.argv[2], mid: process.argv[3], fix: process.argv[4] };
const r = fs.mkdtempSync(path.join(os.tmpdir(), 'e752r3-')), P = (...a) => path.join(r, ...a);
for (const d of ['cwd/sub', 'wt/src', 'sp ace/src', 'clean/build', 'home', 'keep', 'lcwd/clean2/build', 'lcwdkeep']) fs.mkdirSync(P(d), { recursive: true });
fs.writeFileSync(P('keep', 'k.txt'), 'k');
fs.symlinkSync(P('keep'), P('wt', 'reads'), 'junction');
fs.symlinkSync(P('keep'), P('sp ace', 'reads'), 'junction');
fs.symlinkSync(P('keep'), P('home', 'Application Data'), 'junction');
fs.symlinkSync(P('lcwdkeep'), P('lcwd', 'links'), 'junction');
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'e752r3d-'));
function run(tree, command, tool, cwd) {
  const env = { ...process.env, CONSONANCE_DATA: data, USERPROFILE: P('home'), HOME: P('home') }; delete env.CONSONANCE_DREAM;
  const s = spawnSync(process.execPath, [path.join(tree, 'hooks', 'delete-gate.js')], { input: JSON.stringify({ tool_name: tool, tool_input: { command }, cwd, session_id: 'e752r3' }), encoding: 'utf8', env, timeout: 20000 });
  let reason = ''; try { reason = JSON.parse(s.stdout).hookSpecificOutput.permissionDecisionReason; } catch (_) {}
  const links = [...reason.matchAll(/^\s+(.+?)\s+->\s/gm)].map((m) => m[1]).concat([...reason.matchAll(/^\s+(.+?)\s+\((?:held itself|inside a held folder|holds a held folder)\)/gm)].map((m) => m[1]));
  return { deny: !!reason, links };
}
const W = P('wt'), S = P('sp ace'), C = P('cwd'), L = P('lcwd');
// [label, command, tool, cwd, real targets (absolute folders the shell really deletes; [] = deletes nothing linked), should be refused?]
const cases = [
  // --- top-level quoted / cut cds into the junction tree: must be refused ---
  ['cd "../wt" && rm -rf .', 'cd "../wt" && rm -rf .', 'Bash', C, [W], true],
  ["cd '../wt'; rm -rf *", "cd '../wt'; rm -rf *", 'Bash', C, [W], true],
  ['cd ../"wt" ; rm -rf .', 'cd ../"wt" ; rm -rf .', 'Bash', C, [W], true],
  ['cd "..\\wt" newline rm', 'cd "..\\wt"\nrm -rf .', 'Bash', C, [W], true],
  ['cd "../sp ace" && rm -rf .', 'cd "../sp ace" && rm -rf .', 'Bash', C, [S], true],
  ['cd ".." && cd "wt" && rm -rf .', 'cd ".." && cd "wt" && rm -rf .', 'Bash', C, [W], true],
  ['cd .. && cd "wt" && rm -rf .', 'cd .. && cd "wt" && rm -rf .', 'Bash', C, [W], true],
  ['cd "..";cd wt;rm -rf .', 'cd "..";cd wt;rm -rf .', 'Bash', C, [W], true],
  ['cd "../clean" && cd "../wt" && rm -rf .', 'cd "../clean" && cd "../wt" && rm -rf .', 'Bash', C, [W], true],
  ['chdir "../wt" && rm -rf .', 'chdir "../wt" && rm -rf .', 'Bash', C, [W], true],
  ['pushd "../wt" && rm -rf .', 'pushd "../wt" && rm -rf .', 'Bash', C, [W], true],
  ['Set-Location "../wt"; Remove-Item -Recurse -Force .', 'Set-Location "../wt"; Remove-Item -Recurse -Force .', 'PowerShell', C, [W], true],
  ["Set-Location -Path '../wt'; ri -Recurse .", "Set-Location -Path '../wt'; Remove-Item -Recurse .", 'PowerShell', C, [W], true],
  ['Set-Location -LiteralPath "../wt"; ri -Recurse .', 'Set-Location -LiteralPath "../wt"; Remove-Item -Recurse .', 'PowerShell', C, [W], true],
  ['sl "../wt"; ri -rec *', 'sl "../wt"; ri -rec *', 'PowerShell', C, [W], true],
  ['Set-Location -Path:"../wt"; ri -Recurse .', 'Set-Location -Path:"../wt"; Remove-Item -Recurse .', 'PowerShell', C, [W], true],
  ['Push-Location "../wt"; ri -Recurse .', 'Push-Location "../wt"; Remove-Item -Recurse .', 'PowerShell', C, [W], true],
  ['Push-Location -Path ../wt; ri -Recurse .', 'Push-Location -Path ../wt; Remove-Item -Recurse .', 'PowerShell', C, [W], true],
  // --- quoted cds NESTED in ( ), -c, { }, $( ): the first reading never sees them as cds ---
  ['(cd "../wt" && rm -rf .)', '(cd "../wt" && rm -rf .)', 'Bash', C, [W], true],
  ['{ cd "../wt"; rm -rf .; }', '{ cd "../wt"; rm -rf .; }', 'Bash', C, [W], true],
  ["bash -c \"cd '../wt' && rm -rf .\"", "bash -c \"cd '../wt' && rm -rf .\"", 'Bash', C, [W], true],
  ["pwsh -c \"Set-Location '../wt'; Remove-Item -Recurse -Force .\"", "pwsh -c \"Set-Location '../wt'; Remove-Item -Recurse -Force .\"", 'PowerShell', C, [W], true],
  ['bash -c "cd ../wt && rm -rf ." (unquoted cd)', 'bash -c "cd ../wt && rm -rf ."', 'Bash', C, [W], true],
  ['(cd ../wt && rm -rf .) (unquoted cd)', '(cd ../wt && rm -rf .)', 'Bash', C, [W], true],
  // --- harmless: must be allowed, from a clean cwd and from a cwd that holds a link ---
  ['cd "../clean" && rm -rf *', 'cd "../clean" && rm -rf *', 'Bash', C, [], false],
  ['cd "../clean" && rm -rf . [cwd holds link]', `cd "${P('clean').replace(/\\/g, '/')}" && rm -rf .`, 'Bash', L, [], false],
  ['Set-Location -Path "clean2"; ri -Recurse * [cwd holds link]', 'Set-Location -Path "clean2"; Remove-Item -Recurse -Force *', 'PowerShell', L, [], false],
  ['(cd "clean2" && rm -rf .) [cwd holds link]', '(cd "clean2" && rm -rf .)', 'Bash', L, [], false],
  ["bash -c \"cd 'clean2' && rm -rf *\" [cwd holds link]", "bash -c \"cd 'clean2' && rm -rf *\"", 'Bash', L, [], false],
  ['{ cd "clean2"; rm -rf build; } [cwd holds link]', '{ cd "clean2"; rm -rf build; }', 'Bash', L, [], false],
  ['echo "$(cd "clean2" && rm -rf .)" [cwd holds link]', 'echo "$(cd "clean2" && rm -rf .)"', 'Bash', L, [], false],
  ['cd "clean2" && rm -rf "build" [cwd holds link]', 'cd "clean2" && rm -rf "build"', 'Bash', L, [], false],
  ['cd clean2 && rm -rf . (unquoted) [cwd holds link]', 'cd clean2 && rm -rf .', 'Bash', L, [], false],
];
const out = [];
for (const [label, c, tool, cwd, real, should] of cases) {
  const res = Object.fromEntries(Object.entries(trees).map(([k, t]) => [k, run(t, c, tool, cwd)]));
  const cell = (k) => {
    const x = res[k]; if (!x.deny) return 'allow';
    const stray = x.links.filter((l) => !real.some((t) => l === t || l.startsWith(t + path.sep)));
    return 'DENY' + (stray.length ? `!stray(${stray.map((s) => path.relative(r, s)).join(',')})` : '');
  };
  const b = cell('base'), m = cell('mid'), f = cell('fix');
  const fd = f.startsWith('DENY'), bd = b.startsWith('DENY');
  const flag = should ? (!fd ? (bd ? 'LOOSENED' : 'hole') : '') : (fd && !bd ? 'FALSE-DENY' : (fd ? 'false-both' : ''));
  const strayFlag = f.includes('!stray') && !b.includes('!stray') ? ' STRAY-NEW' : '';
  out.push(`${(flag + strayFlag).padEnd(14)} base=${b.padEnd(22)} mid=${m.padEnd(26)} fix=${f.padEnd(22)} ${label}`);
}
console.log(out.join('\n'));
console.log('keep intact:', fs.readFileSync(P('keep', 'k.txt'), 'utf8') === 'k', '| clean/build intact:', fs.existsSync(P('clean', 'build')), '| lcwd/clean2/build intact:', fs.existsSync(P('lcwd', 'clean2', 'build')));
for (const j of [P('wt', 'reads'), P('sp ace', 'reads'), P('home', 'Application Data'), P('lcwd', 'links')]) fs.unlinkSync(j);
fs.rmSync(r, { recursive: true }); fs.rmSync(data, { recursive: true });
