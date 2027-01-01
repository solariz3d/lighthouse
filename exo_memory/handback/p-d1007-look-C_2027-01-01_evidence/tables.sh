#!/bin/bash
# tables.sh: the hub's three tables measured on c-d1007-join, one hidden hub after the other, through the queue and the guard. Takes up where it stopped. Settings as Alpha's of D988
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core; R=C:/Users/nname/Desktop/lighthouse/consonance; W=C:/consonance-scratch/c-d988; O=Z:/consonance/c-d1007/look/tables; G=G:/SteamLibrary/steamapps/common/assettocorsa; B=$R/benches/world/frame-times; mkdir -p $O; cd $W
go() { n=$1; out=$2; shift 2; [ -s $O/$out ] && { echo "$n: there already"; return 0; }
 node $R/tools/heavy-run.js --run --priority belownormal --on C:/consonance-scratch/one-hidden-hub --reads $W --gb 5 --cmd "C D1007 look: the hub's table of what shows ($n)" -- node C:/consonance-scratch/a-d862-out/guard.cjs node "$@" > $O/$n.log 2>&1; x=$?; echo "$(date +%T) $n exit $x"; tail -2 $O/$n.log | cut -c1-250; return $x; }
go seen room.json $B/landhides.js --hub $W --out $O --name room --cars-from $G || exit 1
node --no-warnings tools/hub-seen.cjs $O/room.json || exit 1
node --no-warnings tools/shows.cjs --eyes $O/eyes_places.json || exit 1
go shots shots_table.json $B/shotsees.js --hub $W --out $O --name shots --cars-from $G --table yes --steps 40 --minutes 16 --window 2880x1440 --wide 1.04 || exit 1
node --no-warnings tools/shot-sees.cjs $O/shots_table.json || exit 1
go places places.json $B/shotsees.js --hub $W --out $O --name places --cars-from $G --eyes $O/eyes_places.json --hides all --window 2880x1440 --minutes 14 --table yes || exit 1
node --no-warnings tools/shows.cjs $O/shots.json $O/places.json || exit 1
for t in hub-seen shot-sees shows; do node --no-warnings tools/$t.cjs --check || exit 1; done
