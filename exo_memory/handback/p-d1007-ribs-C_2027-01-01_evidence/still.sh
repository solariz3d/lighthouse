#!/bin/bash
# still.sh <name> [eyes.json]: the noon pictures of c-d988 as it stands now, one hidden hub, through the queue. Keeps nothing of an older run of the same name
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core; R=C:/Users/nname/Desktop/lighthouse/consonance; W=C:/consonance-scratch/c-d988; O=Z:/consonance/c-d1007/ribs/$1; E=${2:-Z:/consonance/c-d1007/look/eyes.json}
[ -d $O ] && { echo "$O is there already"; exit 3; }
tasklist //NH | grep -qiE "^(acs|acs_x86)\.exe" && { echo "the game is open"; exit 8; }
cd C:/Users/nname/Desktop/lighthouse
node $R/tools/heavy-run.js --run --priority belownormal --on C:/consonance-scratch/one-hidden-hub --reads $W --gb 5 --cmd "C D1007 ribs: noon pictures ($1), one hidden hub, 3 min" -- node C:/consonance-scratch/a-d862-out/guard.cjs node $R/benches/bench.js use map-stills --checkout $W --eyes $E --lights noon --areas near --stand yes --minutes 10 --out $O > $O.log 2>&1; x=$?
echo "$(date +%T) $1 exit $x, $(ls $O 2>/dev/null | grep -c '^noon_') pictures"; tail -2 $O.log; exit $x
