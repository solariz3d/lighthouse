#!/bin/bash
# D809: the gate on the joined branch with the whole power line hidden, then whole again, twice over in one opening
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
cd /c/consonance-scratch/e-d809-time-rec/consonance/benches || exit 1; O=C:/consonance-scratch/e-d809-out
L='(pole|tap|end|transformer|fence|lamp|breaker|gantry|pylon|pylon_corner)_far-|^wires'
node C:/consonance-scratch/main-day/pcwatch.cjs --once || exit 1
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --exclusive --timing --priority belownormal --cmd "D809 time: the power line hidden" -- node world/frame-times/tour.js --hub C:/consonance-scratch/e-d806-gate-B --out $O --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --name off7 --places gate --lines "" --off "$L;$L" > $O/off7.log 2>&1
echo "exit $? $(date +%T)"; cat $O/off7.txt; node C:/consonance-scratch/main-day/pcwatch.cjs --once
