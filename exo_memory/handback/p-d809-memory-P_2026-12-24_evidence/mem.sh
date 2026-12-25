#!/bin/bash
# what an open hub holds, one checkout: mem.sh <checkout> <name>. Ends itself at 6 minutes.
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
O=C:/consonance-scratch/p-d809-out/$2; mkdir -p $O; cd C:/consonance-scratch/p-d809-memory-rec/consonance/benches || exit 9
node C:/consonance-scratch/main-day/pcwatch.cjs --once
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "what the open hub holds: $2" -- bash -c "timeout -k 5 360 node bench.js use frame-times --checkouts $1 --memory yes --memory-places none --settle-seconds 260 --memory-top 60 --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --cars 14 --window 2560x1440 --out $O"
echo "exit $?"; node C:/consonance-scratch/main-day/pcwatch.cjs --once
