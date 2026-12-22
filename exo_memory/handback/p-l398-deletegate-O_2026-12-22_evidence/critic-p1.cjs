'use strict';
const { world, ask, targets } = require('../ask.cjs');
const w = world(__dirname);
// clean session folder w.cwd; siblings and home hold junctions
w.junction('sib/dist/ln'); w.junction('sib/ln'); w.dir('cwd/dist'); w.dir('cwd/clean/build'); w.dir('home/dist'); w.junction('home/hw/ln');
w.junction('cwd/nm/ln'); w.dir('cwd/nm old'); w.junction('cwd/wt1/ln'); w.junction('cwd/wt/ln'); w.junction('cwd/work tree/ln'); w.dir('home/a b');
w.dir('c2/dist'); w.dir('c2/clean/build'); w.dir('c2/nm old');   // c2: a session folder with no junction at all
const F = (s) => s.replace(/\\/g, '/'), clean = F(w.P('c2/clean')), c2 = w.P('c2'), C = w.cwd;
const rows = {
  'A escaped word in a -c string drops the cd argument -> home': [
    ['bash -c "cd \\$DIR && rm -rf *"', c2], ['bash -c "cd \\"\\$DIR\\" && rm -rf *"', c2], ['DIR=clean bash -c "cd \\$DIR && rm -rf ./*"', c2],
    ['bash -c "cd \\$(mktemp -d) && rm -rf *"', c2], ['bash -c "D=clean; cd \\$D && rm -rf ."', c2],
    [`bash -c 'cd '\\''/c${clean.slice(2)}'\\'' && rm -rf *'`, c2], [`bash -c 'cd '\\''./clean'\\'' && rm -rf *'`, c2], [`bash -c 'cd '\\''clean'\\'' && rm -rf *'`, c2],
    [`bash -c 'cd '"'"'clean'"'"' && rm -rf *'`, c2], ['pwsh -c "cd `$dir; Remove-Item -Recurse *"', c2, 'PowerShell']],
  'B trailing backslash at a line end joined to next line': [
    ['Remove-Item -Recurse -Force .\\dist\\\nGet-ChildItem ~', c2, 'PowerShell'], ['Remove-Item -Recurse -Force .\\dist\\\nSet-Location ~', c2, 'PowerShell'],
    ['Remove-Item -Recurse -Force .\\dist\\\nSet-Location ..', c2, 'PowerShell'], ['Remove-Item -Recurse -Force .\\dist\\\r\nCopy-Item a.txt ..\\sib', c2, 'PowerShell'],
    ['Remove-Item -Recurse -Force .\\dist\\\nGet-ChildItem .', C, 'PowerShell'], ['git worktree remove .\\clean\\\nSet-Location ..', c2, 'PowerShell']],
  'C apostrophe in a comment / PS string ending in a backslash: frames': [
    ["# don't touch sib\n(cd ../sib && npm run build)\nrm -rf dist", c2], ["# it's stale\nROOT=$(cd ../sib && pwd)\nrm -rf dist", c2],
    ["# don't keep the copy\nrm -rf 'nm old'", C], ['Get-ChildItem "C:\\zz\\"; Remove-Item -Recurse "nm old"', C, 'PowerShell'],
    ['Get-ChildItem "C:\\zz\\"; $r = (cd ..\\sib; pwd); Remove-Item -Recurse dist', c2, 'PowerShell'], ["# don't forget\necho \"cd\"\nrm -rf *", c2]],
  'D lead after a closing quote': [
    ['FOO="1" rm -rf "nm old"', C], ["LC_ALL='C' rm -rf 'nm old'", C], ['sudo -u "bob" rm -rf "nm old"', C], ['FOO="1" rm -rf ~/"a b"', C], ['FOO="1" cd "clean" && rm -rf dist', c2]],
  'E PS backtick space': [['Remove-Item -Recurse .\\nm` old', C, 'PowerShell'], ['if (Test-Path x) { Remove-Item -Recurse .\\nm` old }', C, 'PowerShell'], ['(rm -rf nm\\ old)', C], ['rm -rf nm\\ old', C]],
  'F pushd..popd / function / job braces': [
    ['if (Test-Path ..\\sib) { pushd ..\\sib; npm run build; popd }; Remove-Item -Recurse -Force dist', c2, 'PowerShell'],
    ['build() { pushd ../sib && npm run build; popd; }\nbuild\nrm -rf dist', c2], ['build() { cd ../sib && npm run build; }\nrm -rf dist\n(build)', c2],
    ['Start-Job { cd ..\\sib; npm start }; Remove-Item -Recurse dist', c2, 'PowerShell'], ['(pushd ../sib && make; popd; rm -rf dist)', c2]],
  'G text, not a delete': [
    ['git commit -m "rm -rf wt is refused now"', C], ['grep -rn "rm -rf wt" .', C], ['git commit -m "guard: never (rm -rf ~)"', c2], ['grep -rn "rm -rf ~/" hooks', c2],
    ['echo "rm -rf dist from ~ is wrong"', c2], ['git commit -m "docs: run `rm -rf .` in a clean tree"', C]],
  'H remote leads': [
    ['MSYS_NO_PATHCONV=1 docker exec web sh -c "rm -rf wt"', C], ['wsl bash -c "rm -rf ~/*"', c2], ['wsl -e sh -c "rm -rf ~"', c2], ['docker-compose exec web sh -c "rm -rf wt"', C], ['sudo docker exec web sh -c "rm -rf wt"', C], ['adb shell "rm -rf wt"', C],
    ['ssh host "cd app && rm -rf wt"', C], ['timeout 60 ssh host "rm -rf ~/*"', c2], ['ssh host <<< "rm -rf ~"', c2]],
  'I LOOSENED candidates': [
    ['rm -rf wt[12]*', C], ['Remove-Item -Recurse wt[0-9]*', C, 'PowerShell'], ['rm -rf wt[0-9]', C],
    ['echo "HOME=$HOME"; rm -rf "$HOME/hw"', c2], ['docker run -e HOME=/root img; rm -rf "$HOME/hw"', c2], ['HOME=/tmp/h node t.js; rm -rf "$HOME/hw"', c2], ['echo "$HOME=home"; rm -rf "$HOME/hw"', c2],
    ['export USERPROFILE="$USERPROFILE"; rm -rf "$USERPROFILE/hw"', c2], ['echo "USERPROFILE=$USERPROFILE" && cd "$USERPROFILE" && rm -rf hw', c2], ['rm -rf "${HOME:?}/hw"', c2], ['rm -rf "${HOME:?}"/hw', C]],
  'J holes': [
    ['bash -c "rm -rf \\$HOME/hw"', c2], ['bash -c "rm -rf \\"\\$HOME/hw\\""', c2], [`bash -c 'rm -rf '\\''work tree'\\'''`, C], [`bash -c 'rm -rf '\\''wt'\\'''`, C], [`bash -c 'rm -rf '"'"'work tree'"'"''`, C],
    ['bash -c "rm -rf wt"', C], ["bash -c $'rm -rf wt'", C], ['(rm -rf wt/)', C], ['(rm -rf wt>/dev/null)', C], ['bash -c "rm -rf wt &"', C], ['(rm -rf wt 2>&1)', C], ['eval "rm -rf wt"', C], ["# don't\n(rm -rf wt)", C],
    ["docker ps # don't wait\n(rm -rf wt)", C], ['x=`rm -rf wt`', C], ['pwsh -c "rm -Recurse wt"', C, 'PowerShell'], ['& { cd ..; Remove-Item -Recurse sib }', C, 'PowerShell'], ['pwsh -NoProfile -Command "& {Remove-Item -Recurse wt}"', C, 'PowerShell'],
    ['FOO="1" rm -rf clean "wt"', C], ["bash -c 'rm -rf '\"$A\"' wt'", C]],
  'K PS block forms': [
    ['if ($x) { Remove-Item -Recurse .\\dist\\* -Exclude keep, wt }', C, 'PowerShell'], ['if ($x) { Remove-Item -Recurse (Join-Path $HOME "zz") }', c2, 'PowerShell'], ['foreach ($d in "a","b") { Remove-Item -Recurse "$HOME\\$d" }', c2, 'PowerShell'],
    ['ls | xargs -I{} rm -rf ~/{}', c2], ['find . -name x -exec rm -rf {} +', c2], ['cd "$(dirname "$0")" && rm -rf dist', c2], ['cd \\; Remove-Item -Recurse "dist"', c2, 'PowerShell'], ['if ($x) { Set-Location -Path:"clean"; Remove-Item -Recurse * }', c2, 'PowerShell']],
};
const show = (r) => r.skipped ? 'SKIP ' + r.outside.map((x) => x.replace(w.root, '<fx>')).join(' ; ') : (r.deny ? 'DENY[' + r.links.join(',') + ']' : 'allow') + ' ' + r.ms;
try {
  for (const [k, list] of Object.entries(rows)) {
    console.log('\n== ' + k);
    for (const [c, cwd, tool = 'Bash'] of list) {
      const a = ['base', 'mid', 'fin'].map((g) => ask(g, c, { w, cwd, tool }));
      const d = a.map((x) => x.skipped ? '?' : x.deny ? 'D' : 'a').join('');
      console.log(`${d}  ${JSON.stringify(c).split(w.root.replace(/\\/g, '/').slice(2)).join('<fx>')} (${tool}, ${cwd === C ? 'cwd' : 'c2'})\n      ${a.map(show).join(' | ')}`);
    }
  }
  console.log('intact', w.intact());
} finally { w.done(); }
