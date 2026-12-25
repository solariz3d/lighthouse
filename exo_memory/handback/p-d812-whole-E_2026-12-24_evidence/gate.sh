#!/bin/bash
# The gate, the hub's camera and the drive, twice in an opening: M main c7184853, J the four with main 7ea42ff1. bash gate.sh g1-M g2-J ...
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
O=C:/consonance-scratch/e-d812-out/gate; mkdir -p $O; cd /c/consonance-scratch/e-d812-whole-rec/consonance/benches || exit 1
for n in "$@"; do case ${n##*-} in M) H=C:/consonance-scratch/e-d809-time W=c7184853;; J) H=C:/consonance-scratch/e-d812-whole W=7ea42ff1;; *) exit 2;; esac
 case $(git -C $H rev-parse HEAD) in $W*) ;; *) echo "$H is not at $W"; exit 3;; esac
 if tasklist | grep -iE 't180-track-builder|T-180 hub preview|acs\.exe'; then echo "his program is open: stopped"; exit 4; fi
 node C:/consonance-scratch/main-day/pcwatch.cjs --once || exit 1
 node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --exclusive --timing --priority belownormal --cmd "D812 gate: $n" -- node world/frame-times/tour.js --hub $H --list yes --out $O --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --name $n --places hub,gate,drive,hub,gate,drive --lines "" > $O/$n.log 2>&1
 echo "$n exit $? $(date +%T)"; done
node world/frame-times/tours.js $O
