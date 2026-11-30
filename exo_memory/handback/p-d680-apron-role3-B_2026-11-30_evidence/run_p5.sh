#!/bin/sh
# D680 role-4 re-read: t02 on the real page at 37ddc15 (PART=5), then post5.js; proxies counted before and after
EV=C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d680-apron-role3-B_2026-11-30_evidence/local5
B=C:/consonance-scratch/b-d680
mkdir -p $EV
node C:/Users/nname/Desktop/lighthouse/consonance/tools/leftovers.js --json > $EV/leftovers-before.json 2>&1
PART=5 node $B/page680r.js $B/wt2 $B/wt2 $EV $B/his/t02.t180track $B/his/t21.t180track $B/wt2/test/fixtures/level-end-2026-11-09.t180track > $B/page680e.out 2> $B/page680e.err
node C:/Users/nname/Desktop/lighthouse/consonance/tools/leftovers.js --json > $EV/leftovers-after.json 2>&1
node --max-old-space-size=8192 $B/post5.js $B/wt2 $EV/page680.json $B/pagekn5 $B/his/t02.t180track > $B/post5.out 2> $B/post5.err
echo done
