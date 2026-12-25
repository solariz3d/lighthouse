#!/bin/bash
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
O=C:/consonance-scratch/e-d799-top-out; cd /c/consonance-scratch/e-d799-top-rec/consonance/benches || exit 1
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --exclusive --timing --priority belownormal --cmd "D799 top: the gate, each new part hidden in turn (the last hold)" -- node world/frame-times/tour.js --hub C:/consonance-scratch/e-d799-top --out $O/list --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --name gateoff --places gate --lines "" --off "$(cat $O/list/off.txt)" > $O/list/gateoff.log 2>&1
echo "exit $? $(date +%T)"; grep -v -i "warning\|reparsing\|trace-warn" $O/list/gateoff.log | sed -E 's/\^\(desert-land[^)]*\)/NEW LAND TILES/g' | cut -c1-420
