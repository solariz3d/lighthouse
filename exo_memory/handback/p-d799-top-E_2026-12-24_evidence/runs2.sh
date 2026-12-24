#!/bin/bash
# D799 top, the short list: day A B B A (the first opening was taken again), then the drift track once. bash runs2.sh day drift | drive
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
O=C:/consonance-scratch/e-d799-top-out; A=C:/consonance-scratch/e-d798-again; B=C:/consonance-scratch/e-d799-top; AC=G:/SteamLibrary/steamapps/common/assettocorsa
HR=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js; cd /c/consonance-scratch/e-d799-top-rec/consonance/benches || exit 1
tour(){ local side=$1 n=$2 hub; shift 2; [ $side = A ] && hub=$A || hub=$B
 node $HR --run --exclusive --timing --priority belownormal --cmd "D799 top: $n $side" -- node world/frame-times/tour.js --hub $hub --out $O --cars-from $AC --name $n "$@" > $O/$n.log 2>&1; echo "$n $side exit $? $(date +%T)"; }
node C:/consonance-scratch/main-day/pcwatch.cjs --once
for g in "$@"; do case $g in
 day) k=1; for s in A B B A; do k=$((k+1)); tour $s day$k-$s --places hub,gate,drive,town,circuit,needle,hub --lines ""; done;;
 drift) tour B drift1-B --places hub,drift,hall --lines drift,drift;;
 drive) k=0; for s in A B; do k=$((k+1)); tour $s drive$k-$s --places hub --lines road,road; done;;
esac; node C:/consonance-scratch/main-day/pcwatch.cjs --once; done
