#!/bin/sh
# D682 read: the HUD and the checker panel on the real page at ec5864a (PART=6), proxies counted before and after
EV=C:/consonance-scratch/b-d682/local6
B=C:/consonance-scratch/b-d682
mkdir -p $EV
node C:/Users/nname/Desktop/lighthouse/consonance/tools/leftovers.js --json > $EV/leftovers-before.json 2>&1
PART=6 node $B/page682.js $B/wt $B/wt $EV none none $B/wt/test/fixtures/level-end-2026-11-09.t180track > $B/page682.out 2> $B/page682.err
node C:/Users/nname/Desktop/lighthouse/consonance/tools/leftovers.js --json > $EV/leftovers-after.json 2>&1
echo done
