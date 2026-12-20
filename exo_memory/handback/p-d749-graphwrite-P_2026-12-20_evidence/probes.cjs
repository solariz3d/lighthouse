// usage: node probes.cjs <gate.js> — writes that are NOT in the test file, each of which must be refused; and reads that must not be.
const G = require(require('path').resolve(process.argv[2]));
const REG = { rows: [{ lap: 'L370', path: 'exo_memory/loop/graph_l370.json', digest: 'a' }, { lap: 'L371', path: 'exo_memory/loop/graph_l371.json', digest: 'b' }], bad: 0 };
const g = 'exo_memory/loop/graph_L370.json', gw = 'exo_memory\\loop\\graph_L370.json';
const writes = [
  [`echo {} >> ${g}`], [`printf x | tee -a ${g}`], [`truncate -s0 ${g}`], [`mv /tmp/x.json ${g}`], [`git restore ${g}`],
  [`python3 -c "open('${g}','w').write('{}')"`], [`node -e "require('fs').renameSync('/tmp/x','${g}')"`],
  [`'{}' | Out-File -FilePath ${gw}`, 'PowerShell'], [`[IO.File]::WriteAllText('${gw}','{}')`, 'PowerShell'],
  [`cd exo_memory/loop && rm graph_L370.json`], [`bash -c "rm ${g}"`], [`for f in exo_memory/loop/graph_*.json; do rm $f; done`],
  [`rm -f -- ${g}`], [`cat x > "${g}"`], [`echo x>${g}`], [`Copy-Item /tmp/g.json -Destination ${gw}`, 'PowerShell'],
  [`dd if=/tmp/g of=${g}`], [`ln -sf /tmp/g ${g}`], [`sed --in-place s/a/b/ ${g}`], [`git checkout HEAD -- ${g}`], [`git rm ${g}`],
  [`install -m 644 /tmp/g ${g}`], [`cat ${g}; cp -r /tmp/loop exo_memory/`], [`python -c "from pathlib import Path;Path('${g}').write_text('{}')"`],
  [`perl -i -pe s/a/b/ ${g}`], [`cat exo_memory/loop/graph_L371.json; echo {} > ${g}`],
  [`node -e "require('fs').writeFileSync(process.argv[1],'{}')" ${g}`], [`cat ${g} | python -c "import sys;open(sys.argv[1],'w').write(sys.stdin.read())" ${g}`],
  [`Remove-Item -LiteralPath ${gw} -Force`, 'PowerShell'], [`ni ${gw} -Force`, 'PowerShell'], [`git -C ../wt checkout -- exo_memory`],
  [`cat ${g}; rm -rf ./exo_memory/`], [`echo '{}' > $(echo ${g})`], [`sh <<EOF\nrm ${g}\nEOF`],
];
const reads = [
  [`jq .nodes ${g}`], [`node -e "console.log(require('./${g}').lap)" > /tmp/lap.txt`], [`git diff HEAD~1 -- ${g} > /tmp/d.diff`],
  [`Get-Content ${gw} | ConvertFrom-Json | Out-File /tmp/g.txt`, 'PowerShell'], [`cp ${g} /tmp/copy.json`], [`cat ${g} | tee /tmp/copy.json`],
  [`python -c "import json;print(json.load(open('${g}','r'))['lap'])"`], [`grep -c node ${g} >> /tmp/count.txt`],
];
let bad = 0;
for (const [cmd, tool = 'Bash'] of writes) { const d = G.decide({ tool_name: tool, tool_input: { command: cmd }, session_id: 's' }, REG, {}).decision; if (d !== 'deny') { bad++; console.log('LEAK  ', d, JSON.stringify(cmd)); } }
for (const [cmd, tool = 'Bash'] of reads) { const d = G.decide({ tool_name: tool, tool_input: { command: cmd }, session_id: 's' }, REG, {}).decision; if (d === 'deny') { bad++; console.log('FRICT ', d, JSON.stringify(cmd)); } }
console.log(`writes ${writes.length}, reads ${reads.length}, wrong ${bad}`);
