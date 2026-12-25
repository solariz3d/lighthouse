#!/bin/bash
# D806 gate: main (A) beside main with the mended map (B); one opening each, its own exclusive hold. bash runs.sh A1 B2
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
O=C:/consonance-scratch/e-d806-gate-out; AC=G:/SteamLibrary/steamapps/common/assettocorsa
HR=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js; cd /c/consonance-scratch/e-d806-gate-rec/consonance/benches || exit 1
for r in "$@"; do s=${r:0:1}; n=day${r:1}-$s
 node C:/consonance-scratch/main-day/pcwatch.cjs --once
 node $HR --run --exclusive --timing --priority belownormal --cmd "D806 gate: $n" -- node world/frame-times/tour.js --hub C:/consonance-scratch/e-d806-gate-$s --out $O --cars-from $AC --name $n --places hub,gate,drive,hub,gate,drive --lines "" > $O/$n.log 2>&1
 echo "$n exit $? $(date +%T)"; done
node C:/consonance-scratch/main-day/pcwatch.cjs --once
node C:/consonance-scratch/e-d799-top-rec/consonance/benches/world/frame-times/tours.js $O day
