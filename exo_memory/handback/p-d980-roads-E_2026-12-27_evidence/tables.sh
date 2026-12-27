#!/bin/bash
# tables.sh <checkout> <out> <seen|shots|places>: the hub's three tables measured on the land of <checkout>. One hidden hub; not while the game is open; ends itself when it opens. Afterwards the packing line it prints
[ -e C:/Consonance/data/heavy-run.hold ] && { echo HOLD; exit 9; }; tasklist //NH | grep -qiE "^(acs|acs_x86)\.exe" && { echo "the game is open"; exit 8; }
S=C:/consonance-scratch; export CONSONANCE_PUPPETEER=$S/.tools/node_modules/puppeteer-core; W=$1; O=$2; G=G:/SteamLibrary/steamapps/common/assettocorsa; B=C:/consonance-scratch/e-d797-seams-rec/consonance/benches/world/frame-times; mkdir -p $O
case $3 in
 seen) A="$B/landhides.js --hub $W --out $O --name room --cars-from $G"; P="node tools/hub-seen.cjs $O/room.json";;
 shots) A="$B/shotsees.js --hub $W --out $O --name shots --cars-from $G --table yes --steps 40 --minutes 16 --window 2880x1440 --wide 1.04"; P="node tools/shot-sees.cjs $O/shots_table.json";;
 places) node $W/tools/shows.cjs --eyes $O/eyes_places.json || exit 1; A="$B/shotsees.js --hub $W --out $O --name places --cars-from $G --eyes $O/eyes_places.json --hides all --window 2880x1440 --minutes 14 --table yes"; P="node tools/shows.cjs $O/shots.json $O/places.json";;
 *) echo "seen, shots or places"; exit 2;;
esac
node $S/a-d809-shade-rec/consonance/tools/heavy-run.js --run --priority belownormal --on $S/one-hidden-hub --reads $W --cmd "E D980 roads: the hub's table of what shows ($3)" -- node $S/a-d862-out/guard.cjs node $A > $O/$3.log 2>&1; echo "exit $?"; tail -4 $O/$3.log | cut -c1-300; echo "then in $W: $P"
