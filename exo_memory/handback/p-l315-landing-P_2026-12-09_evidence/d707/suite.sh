#!/bin/bash
# D707 (P): the whole JS set on builder p-l315-land da8901b, under heavy-run at BelowNormal; my own worktree.
cd /c/consonance-scratch/p-d707/wt || exit 9
O=/c/consonance-scratch/p-d707
H=$LIGHTHOUSE/consonance/tools/heavy-run.js
S=$(git rev-parse --short=9 HEAD)
[ "$S" = "da8901bfa" ] || { echo "wrong HEAD $S" > $O/times.txt; exit 8; }
echo "sha $(git rev-parse HEAD) queued $(date -u +%FT%TZ) acs=$(tasklist | grep -ci acs.exe) builder=$(tasklist | grep -ci t180-track-builder)" > $O/times.txt
node $H --run --priority belownormal --cmd "P D707 JS set on builder $S" -- node --test --test-concurrency=4 "test/!(*mutation).test.js" "app/test/!(*mutation).test.js" > $O/js.out 2>&1
rc=$?
echo "js end $(date -u +%FT%TZ) rc=$rc acs=$(tasklist | grep -ci acs.exe) builder=$(tasklist | grep -ci t180-track-builder)" >> $O/times.txt
node $H --status >> $O/times.txt 2>&1
echo done >> $O/times.txt
