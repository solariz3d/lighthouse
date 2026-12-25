#!/bin/bash
# the pictures of my tree and the base's, pixel for pixel: still.sh <far|near>
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
O=C:/consonance-scratch/p-d809-out; cd C:/consonance-scratch/p-d809-memory-rec/consonance/benches || exit 9
node C:/consonance-scratch/main-day/pcwatch.cjs --once
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "map stills same, p-d809-memory $1" -- bash -c "timeout -k 5 420 node bench.js use world/map-stills --checkout C:/consonance-scratch/p-d809-memory --same C:/consonance-scratch/p-d809-base --eyes $O/eyes-$1.json --lights noon,night --out $O/same-$1 --seat P"
echo "exit $?"
