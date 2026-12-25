#!/bin/bash
# The builder's drag. off-J, off-M: app/test/drag-frame.test.js, the world off, on the joined tree and on main. on-J: the same drag with the world on, all places in.
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core
O=C:/consonance-scratch/e-d812-out/drag; mkdir -p $O; HR=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js
for n in "$@"; do case ${n##*-} in M) H=C:/consonance-scratch/e-d809-time W=c7184853;; J) H=C:/consonance-scratch/e-d812-whole W=7ea42ff1;; *) exit 2;; esac
 case $(git -C $H rev-parse HEAD) in $W*) ;; *) echo "$H is not at $W"; exit 3;; esac
 if tasklist | grep -iE 't180-track-builder|T-180 hub preview|acs\.exe'; then echo "his program is open: stopped"; exit 4; fi
 node C:/consonance-scratch/main-day/pcwatch.cjs --once || exit 1
 cd $H
 case $n in
  off*) node $HR --run --exclusive --timing --priority belownormal --cmd "D812 drag: $n" -- timeout 350 node --test --test-reporter=tap app/test/drag-frame.test.js > $O/$n.log 2>&1;;
  on*) node $HR --run --exclusive --timing --priority belownormal --cmd "D812 drag: $n" -- timeout 350 node C:/consonance-scratch/e-d812-whole-rec/consonance/benches/bench.js use frame-times --checkouts $H --page builder --quiet yes --rate paced --seat E --out $O/$n > $O/$n.log 2>&1;;
 esac
 echo "$n exit $? $(date +%T)"; done
