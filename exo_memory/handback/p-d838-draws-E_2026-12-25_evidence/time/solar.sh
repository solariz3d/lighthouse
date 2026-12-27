#!/bin/bash
# solar.sh: the last run of all.sh by itself: the solar places and the roof panels, hidden and shown by turns. About 4 minutes
# Each side opens in a browser that has kept nothing, so side 3 is also the proof that the hub opens from cold with look 3 worn from the start: <side>.jpg shows it, and a hub that
# does not open, or says an error as it does, ends the queue.
# Each run holds the machine alone and ends itself. The first that is refused or cut (his hub or his game opened) ends the queue: no figure is kept from it, exit 1.
R=C:/consonance-scratch; cd $R/e-d838-out/time2; L=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js; B=$R/e-d797-seams-rec/consonance/benches/world/frame-times; A=G:/SteamLibrary/steamapps/common/assettocorsa
stop() { echo "STOPPED: $1"; exit 1; }
quiet() { tasklist //NH //FO CSV | grep -qiE '"(acs|t180-track-builder|t-180 hub preview)\.exe"' && stop "his hub or his game is open"; }
quiet; node $L --status > .status; [ $(grep -cE 'slot [12]: free' .status) = 2 ] && grep -q 'HOLD: none' .status || { cat .status; stop "something of ours still runs"; }
while read d sha; do [ "$(git -C $R/$d rev-parse --short=8 HEAD)" = $sha ] && [ -z "$(git -C $R/$d status --porcelain)" ] || stop "$d is not clean on $sha"; done <<< "e-d809-time 1e42c2bf
e-d801-dishes 47cc0542
e-d812-whole e754f92c
e-d803-farcars 47d59631"
mkdir -p old; rm -f solar.log
run() { quiet; for i in $(seq 12); do tasklist //NH //FO CSV | grep -qi robocopy || break; [ $i = 12 ] && stop "Robocopy has run for two minutes"; sleep 10; done
  n=$1; shift; node $L --run --exclusive --timing --priority belownormal --cmd "E D838 timing $n" -- node one.cjs $n -- "$@" --out $R/e-d838-out/time2 --name $n --cars-from $A; c=$?; echo "$n exit $c, $(date +%H:%M:%S)"; [ $c = 1 ] && [ -s $n.json ] && ! grep -E "^ *(FAULT|error|a car)|Error:" $n.log | grep -vE "not a file of the cars|status of 403" | grep -q . && { echo "  ($n: only the one car the bench may not read)"; c=0; }; [ $c = 0 ] || { mv -f $n.json $n.log old/ 2>/dev/null; stop "at $n (exit $c)"; }; }
run solar $B/tour.js --hub $R/e-d803-farcars --places hub --eyes "tower-shot: -1410,-3215,120 to -562,-1391,40" --lines none --tries $R/e-d838-out/time2/solar.json
node tab.cjs > tab.txt; sed -n "/the solar places/,/^$/p" tab.txt
