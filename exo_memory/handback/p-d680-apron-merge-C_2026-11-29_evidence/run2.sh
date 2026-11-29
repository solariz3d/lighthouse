#!/bin/sh
# run2.sh: pane C, D680 merge. The two D680 harnesses on the merge (mine re-run after export_apron row 30 and core row 4's slope case; O's with E20 re-anchored),
# then his tracks by node (tracks680.sh). Each harness's TAP and time to ev/.
C=C:/consonance-scratch/c-d680
W=$C/wt
cd $W
for h in test/core_apron_tunable_mutation.test.js app/test/edge-preview_mutation.test.js; do
  b=$(basename $h .test.js); t0=$(date +%s)
  node --test --test-reporter=tap $h > $C/ev/$b.tap 2>&1 || true
  echo "$b $(( $(date +%s) - t0 ))s $(grep -E '^# (pass|fail)' $C/ev/$b.tap | tr '\n' ' ')" >> $C/ev/run2_times.txt
done
sh $C/tracks680.sh > $C/ev/tracks.out 2> $C/ev/tracks.err
