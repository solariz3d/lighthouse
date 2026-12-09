#!/bin/bash
# L315 addendum 1 (fold): the release build, then the JS set alone; each under heavy-run at BelowNormal, on the landing worktree at da8901b.
cd /c/consonance-scratch/p-l315/wt || exit 9
O=/c/consonance-scratch/p-l315/fold
H=/c/Consonance/lighthouse/consonance/tools/heavy-run.js
S=$(git rev-parse --short=9 HEAD)
echo "sha $(git rev-parse HEAD) start $(date -u +%FT%TZ) acs=$(tasklist | grep -ci acs.exe) builder=$(tasklist | grep -ci t180-track-builder)" > $O/times.txt
CARGO_TARGET_DIR=C:/build/p-l315-target node $H --run --priority belownormal --cmd "P L315 fold release build of builder $S" -- node $O/build.js $O/build.json > $O/build.log 2>&1
echo "build end $(date -u +%FT%TZ) rc=$?" >> $O/times.txt
node $H --run --priority belownormal --cmd "P L315 fold JS set on builder $S" -- node --test --test-concurrency=4 "test/!(*mutation).test.js" "app/test/!(*mutation).test.js" > $O/js.out 2>&1
echo "js end $(date -u +%FT%TZ) rc=$? acs=$(tasklist | grep -ci acs.exe)" >> $O/times.txt
echo done >> $O/times.txt
