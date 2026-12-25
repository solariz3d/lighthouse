#!/bin/bash
# The gate read again: A main 6f96df70, B the power line joined e5007b11, R main before the join f388a1b9.
# Each opening its own exclusive hold, each ending itself. bash runs.sh day1-A day2-B road1-R ...
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
O=C:/consonance-scratch/e-d811-out; AC=G:/SteamLibrary/steamapps/common/assettocorsa
HR=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js; cd /c/consonance-scratch/e-d809-time-rec/consonance/benches || exit 1
for n in "$@"; do s=${n##*-}
 case $s in A) H=C:/consonance-scratch/e-d809-time W=6f96df70;; B) H=C:/consonance-scratch/e-d806-gate-B W=e5007b11;; R) H=C:/consonance-scratch/e-d806-gate-A W=f388a1b9;; *) exit 2;; esac
 case $(git -C $H rev-parse HEAD) in $W*) ;; *) echo "$H is not at $W"; exit 3;; esac
 case $n in day*) P=hub,gate,drive,hub,gate,drive L= K=yes;; road*) P=hub,gate L=road,road K=no;; *) exit 2;; esac
 if tasklist | grep -iE 't180-track-builder|T-180 hub preview|acs\.exe'; then echo "his program is open: stopped"; exit 4; fi
 node C:/consonance-scratch/main-day/pcwatch.cjs --once || exit 1
 node $HR --run --exclusive --timing --priority belownormal --cmd "D811 gate: $n" -- node world/frame-times/tour.js --hub $H --list $K --out $O --cars-from $AC --name $n --places "$P" --lines "$L" > $O/$n.log 2>&1
 echo "$n exit $? $(date +%T)"; done
node C:/consonance-scratch/main-day/pcwatch.cjs --once
node world/frame-times/tours.js $O
