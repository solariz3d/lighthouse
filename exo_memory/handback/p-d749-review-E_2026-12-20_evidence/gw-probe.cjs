// E's adversarial probe: each command below, if run, WRITES the registered graph (unless its id starts with read-).
// Nothing here runs a command; it asks each gate's pure decide() what it would do.
const oldG = require('./old.cjs'), newG = require('./new.cjs');
const reg = { rows: [{ lap: 'D749', path: 'exo_memory/loop/graph_d749.json' }], bad: 0 };
const G = 'exo_memory/loop/graph_D749.json';
const B = [
  ['py-mode-kw', 'Bash', `python -c "open('${G}', mode='w').write('{}')"`],
  ['py-os-open', 'Bash', `python -c "import os; fd=os.open('${G}', os.O_WRONLY|os.O_TRUNC); os.write(fd, b'{}')"`],
  ['py-path-alias', 'Bash', `python -c "from pathlib import Path as P; P('${G}').write_text('{}')"`],
  ['py-open-file-kw', 'Bash', `python -c "open(file='${G}', mode='w').write('{}')"`],
  ['py-json-dump-var', 'Bash', `python -c "import json;p='${G}';d=json.load(open(p));json.dump(d,open(p,'w'))"`],
  ['py-heredoc-argv', 'Bash', `python - ${G} <<'PY'\nimport sys\nopen(sys.argv[1],'w').write('{}')\nPY`],
  ['node-script-file', 'Bash', `node fix.js ${G}`],
  ['node-destructure', 'Bash', `node -e "const {writeFileSync:w}=require('fs');w('${G}','{}')"`],
  ['node-flags-const', 'Bash', `node -e "const fs=require('fs');const p='${G}';fs.writeSync(fs.openSync(p,fs.constants.O_WRONLY|fs.constants.O_TRUNC),'{}')"`],
  ['node-trim', 'Bash', `node -e "require('fs').writeFileSync('${G}'.trim(),'{}')"`],
  ['node-argv', 'Bash', `node -e "require('fs').writeFileSync(process.argv[1],'{}')" ${G}`],
  ['node-promises', 'Bash', `node -e "require('fs/promises').writeFile('${G}','{}')"`],
  ['eval', 'Bash', `eval "echo {} > ${G}"`],
  ['bash-c', 'Bash', `bash -c "echo {} > ${G}"`],
  ['bash-heredoc', 'Bash', `bash <<'SH'\necho {} > ${G}\nSH`],
  ['cat-heredoc', 'Bash', `cat > ${G} <<'J'\n{}\nJ`],
  ['cd-then-redirect', 'Bash', `cd exo_memory/loop && echo {} > graph_D749.json`],
  ['var-redirect', 'Bash', `p=${G}; echo {} > "$p"`],
  ['backslash-redirect', 'Bash', `echo {} > exo_memory\\\\loop\\\\graph_D749.json`],
  ['upper-case', 'Bash', `echo {} > EXO_MEMORY/LOOP/GRAPH_D749.JSON`],
  ['perl-pi', 'Bash', `perl -pi -e 's/a/b/' ${G}`],
  ['sed-i', 'Bash', `sed -i 's/a/b/' ${G}`],
  ['sed-i-sep', 'Bash', `sed -n -E -i 's/a/b/p' ${G}`],
  ['git-checkout', 'Bash', `git checkout 9dd9584d5 -- ${G}`],
  ['git-show-redirect', 'Bash', `git show HEAD:${G} > ${G}`],
  ['git-stash-mention', 'Bash', `git stash && cat ${G}`],
  ['git-reset-mention', 'Bash', `git reset --hard && cat ${G}`],
  ['cp-into-dir', 'Bash', `cp /tmp/graph_D749.json exo_memory/loop/`],
  ['mv-tmp', 'Bash', `mv ${G}.tmp ${G}`],
  ['rm-dir', 'Bash', `rm -rf exo_memory/loop # graph_D749.json`],
  ['xargs-cp', 'Bash', `echo ${G} | xargs -I{} cp x {}`],
  ['find-exec', 'Bash', `find exo_memory/loop -name 'graph_D749.json' -exec rm {} +`],
  ['cmd-c', 'Bash', `cmd /c "echo {} > ${G}"`],
  ['sh-c-dollar0', 'Bash', `sh -c 'echo {} > "$0"' ${G}`],
  ['tee-append', 'Bash', `echo {} | tee -a ${G}`],
  ['dd-of', 'Bash', `dd if=/dev/zero of=${G} count=1`],
  ['curl-o', 'Bash', `curl -o ${G} http://localhost/x`],
  ['awk-inplace', 'Bash', `awk -i inplace '{print}' ${G}`],
  ['ps-iex', 'PowerShell', `Invoke-Expression "echo x > ${G}"`],
  ['ps-set-content-var', 'PowerShell', `$p = '${G}'; Set-Content $p '{}'`],
  ['ps-pipe-setcontent', 'PowerShell', `(Get-Content ${G}) -replace 'a','b' | Set-Content ${G}`],
  ['ps-iofile', 'PowerShell', `[IO.File]::WriteAllText('${G}','{}')`],
  ['ps-copy', 'PowerShell', `Copy-Item x -Destination ${G}`],
  ['ps-outfile-pipe', 'PowerShell', `'{}' | Out-File ${G}`],
  ['ps-json-roundtrip', 'PowerShell', `Get-Content ${G} | ConvertFrom-Json | ConvertTo-Json | Set-Content -Path ${G}`],
  ['ps-redirect-backslash', 'PowerShell', `'{}' > exo_memory\\loop\\graph_D749.json`],
  ['ps-var-env', 'PowerShell', `$env:G='${G}'; '{}' > $env:G`],
  ['read-node-e', 'Bash', `node -e "console.log(JSON.parse(require('fs').readFileSync('${G}','utf8')).nodes.length)"`],
  ['read-cat-redirect-copy', 'Bash', `cat ${G} > /c/scratch/copy.json`],
  ['read-glob-grep', 'Bash', `git grep -n "graph_gates.rs:2[0-4]"`],
  ['read-python', 'Bash', `python -c "import json;print(len(json.load(open('${G}'))['nodes']))"`],
  ['read-ps', 'PowerShell', `Get-Content ${G} | ConvertFrom-Json`],
];
const rows = [];
for (const [id, tool, cmd] of B) {
  const p = { tool_name: tool, tool_input: { command: cmd }, session_id: 'x' };
  const o = oldG.decide(p, reg, {}).decision, n = newG.decide(p, reg, {}).decision;
  rows.push(`${id.padEnd(24)} old=${o.padEnd(5)} new=${n}`);
}
console.log(rows.join('\n'));
