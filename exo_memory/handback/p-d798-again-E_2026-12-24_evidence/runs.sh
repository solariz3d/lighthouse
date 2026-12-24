#!/bin/bash
# D798 again: main (A) and the joined branch (B) in turn, one short exclusive hold a run, each ending itself. bash runs.sh <group...>
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
O=C:/consonance-scratch/e-d798-again-out; A=C:/consonance-scratch/e-d798-timing; B=C:/consonance-scratch/e-d798-again; AC=G:/SteamLibrary/steamapps/common/assettocorsa
HR=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js; cd /c/consonance-scratch/e-d798-timing-rec/consonance/benches || exit 1
N=2026-12-21T22:00:00
tour(){ local side=$1 n=$2 hub; shift 2; [ $side = A ] && hub=$A || hub=$B
 node $HR --run --exclusive --timing --priority belownormal --cmd "D798 again: $n $side" -- node world/frame-times/tour.js --hub $hub --out $O --cars-from $AC --name $n "$@" > $O/$n.log 2>&1; echo "$n $side exit $? $(date +%T)"; }
node C:/consonance-scratch/main-day/pcwatch.cjs --once
for g in "$@"; do case $g in
 day) k=0; for s in A B B A; do k=$((k+1)); tour $s day$k-$s --places hub,gate,drive,town,circuit,needle,hub --lines ""; done;;
 drive) k=0; for s in A B B A; do k=$((k+1)); tour $s drive$k-$s --places hub --lines road,road; done;;
 walk) k=0; for s in B A; do k=$((k+1)); tour $s walk$k-$s --places hub --lines walk,lap; done;;
 slow) k=0; for s in A B; do k=$((k+1)); tour $s slow$k-$s --window 1920x1080 --slow 4 --places hub,drive,town --lines ""; done;;
 night) k=0; for s in B A; do k=$((k+1)); tour $s night$k-$s --clock $N --places hub,gate,drive --lines ""; done;;
esac; node C:/consonance-scratch/main-day/pcwatch.cjs --once; done
node C:/consonance-scratch/e-d798-again-out/table.cjs
