#!/bin/bash
# shoot.sh <out> <lights>: the plates with the installed cars
[ -e /c/Consonance/data/heavy-run.hold ] && grep -q timing /c/Consonance/data/heavy-run.hold && { echo HOLD; exit 7; }
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core CONSONANCE_HEAVY_WAIT_MS=3000000; [ -f $CONSONANCE_PUPPETEER/package.json ] || exit 9
cd C:/consonance-scratch/e-d803-farcars
node C:/consonance-scratch/e-d918-out/go.cjs $1 --checkout C:/consonance-scratch/e-d803-farcars --installed G:/SteamLibrary/steamapps/common/assettocorsa --areas protos --lights "$2" --eyes "${3:-C:/consonance-scratch/e-d918-out/eyes.json}" > C:/consonance-scratch/e-d918-out/$1.log 2>&1
echo "$1 exit $?"; tail -12 C:/consonance-scratch/e-d918-out/$1.log | cut -c1-400
