#!/bin/bash
# tm.sh <name> <turns...>: alone and hidden: the five dearest idle shots, base and new by turns; "list": all the new build's shots once
[ -n "$CONSONANCE_HEAVY_RUN_TOKEN" ] || { echo "no hold"; exit 1; }
S=C:/consonance-scratch; O=$S/e-d897-out/$1; shift; mkdir -p $O; export CONSONANCE_PUPPETEER=$S/.tools/node_modules/puppeteer-core NO_COLOR=1; k=0; bad=0
FIVE="the green on its rings;the gate, from far down the road;the steps of the farms;the reactors behind the hub;the cliff homes over the hub"
sleep 8; for t in "$@"; do k=$((k+1)); H=$S/e-d897-out/${NEW:-n1}; [ $t = base ] && H=$S/r-d889-t180; A=(--only "$FIVE" --end 88); [ $t = list ] && A=(--end 420)
  node $S/r-d864-out/quiet.cjs --ask > /dev/null || { echo "his program is open"; exit 3; }
  node $S/a-d862-out/guard.cjs node C:/Users/nname/Desktop/lighthouse/consonance/benches/world/frame-times/shots.js --hub $H --out $O --name ${k}_$t --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --fast 4 --plant 0 --behind 60 --stop-for "ROB RUN.exe;acs_pro.exe;acs_x86.exe;AssettoCorsa.exe" "${A[@]}" > $O/${k}_$t.log 2>&1; rc=$?; [ $rc = 0 ] || bad=1; echo "$k $t $(basename $H) rc $rc $(date +%T)"; grep -E "open in|^ +[0-9.]+ ms" $O/${k}_$t.log | cut -c1-210 | head -9; done; exit $bad
