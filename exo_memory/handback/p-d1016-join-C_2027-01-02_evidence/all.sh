#!/bin/bash
export PRIO="--priority belownormal"; J=Z:/consonance/c-d1016/join; W=C:/consonance-scratch/c-d988; G=G:/SteamLibrary/steamapps/common/assettocorsa; B=C:/Users/nname/Desktop/lighthouse/consonance/benches
go() { echo "run $J/to_$1.js; run $J/live1.js; "; }
for l in low night; do bash $J/one.sh look_$l node $J/look.cjs $W $J/look $l || exit 1; done
FAULT="the car on the stage could not be reached or started on foot, its rounds were too high to walk up" bash $J/one.sh walk node $B/bench.js use app-page --seat C --checkout $W --page 'app/home/index.html?demo=ok' --game $G --cars 't180|proto|s125' --sizes 1280x720 --out $J/walk --steps "gone .intro; wait 500; press 640,300; run $J/live0.js; run $J/fly.js; run $J/on.js; $(go bridge)$(go hall)$(go stage)shot stage; run $J/rev.js; $(go down)$(go speaker)shot speaker; $(go back)shot back; run $J/live9.js" || exit 1
bash Z:/consonance/c-d1016/join/cost.sh
