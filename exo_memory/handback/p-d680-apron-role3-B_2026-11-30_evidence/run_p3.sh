#!/bin/sh
EV=C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d680-apron-role3-B_2026-11-30_evidence/local3
B=C:/consonance-scratch/b-d680
mkdir -p $EV
node C:/Users/nname/Desktop/lighthouse/consonance/tools/leftovers.js --json > $EV/leftovers-before.json 2>&1
PART=3 KN5DIR=$B/pagekn5 node $B/page680.js $B/wt $B/base $EV $B/his/t02.t180track $B/his/t21.t180track $B/wt/test/fixtures/level-end-2026-11-09.t180track > $B/page680c.out 2> $B/page680c.err
node C:/Users/nname/Desktop/lighthouse/consonance/tools/leftovers.js --json > $EV/leftovers-after.json 2>&1
node --max-old-space-size=8192 $B/cmpkn5.js $B/wt $B/pagekn5 $B/his/t02.t180track > $B/cmpkn5.out 2> $B/cmpkn5.err
echo done
