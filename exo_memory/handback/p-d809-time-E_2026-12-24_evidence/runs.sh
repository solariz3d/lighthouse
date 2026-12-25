#!/bin/bash
# D809 time: main's land f388a1b9 (A) beside the same with the join merged (B), each opening its own exclusive hold, each ending itself. bash runs.sh day1-A day2-B road1-B ...
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
O=C:/consonance-scratch/e-d809-out; AC=G:/SteamLibrary/steamapps/common/assettocorsa
HR=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js; cd /c/consonance-scratch/e-d809-time-rec/consonance/benches || exit 1
PAST=past:old_race,past:cinema,past:dishes,past:old_planes,past:mine,past:garden,past:cable_ferry,past:north_arch,past:breakers,past:sand_fence
# gate runs: C is the join without the rock (03ce63a0), D the map as D806 read it at 2.5 (3f53ce20), put into tree A once A's own runs are done
for n in "$@"; do s=${n##*-}; H=C:/consonance-scratch/e-d806-gate-$s; K=no
 [ $s = C ] && H=C:/consonance-scratch/e-d809-time
 [ $s = D ] && { H=C:/consonance-scratch/e-d806-gate-A; git -C $H checkout -q --detach 3f53ce20 || exit 1; }
 case $n in day*) P=hub,gate,drive,town,circuit,hub,gate,drive,town,circuit L=;; road*) P=hub,gate L=road,road K=yes;; gate*) P=gate,hub,gate L= K=yes;; past*) P= L=$PAST;; *) exit 2;; esac
 node C:/consonance-scratch/main-day/pcwatch.cjs --once || exit 1
 node $HR --run --exclusive --timing --priority belownormal --cmd "D809 time: $n" -- node world/frame-times/tour.js --hub $H --list $K --out $O --cars-from $AC --name $n --places "$P" --lines "$L" > $O/$n.log 2>&1
 echo "$n exit $? $(date +%T)"; done
node C:/consonance-scratch/main-day/pcwatch.cjs --once
node world/frame-times/tours.js $O
