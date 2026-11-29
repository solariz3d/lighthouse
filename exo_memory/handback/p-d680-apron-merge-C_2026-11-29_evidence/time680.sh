#!/bin/sh
# time680.sh: pane C, D680 merge. The preview's edge job with the lane's self-check off (before: fix at 5a0f5d6) and on (after: wt at 2269b4d, the librarian's
# ruling of 14:38Z), alternated, two of each, on t02 (a copy) and ELYSIUM (the committed fixture), on an otherwise idle tree. Then, on the final tip,
# O's harness (it mutates edgejob.js) and the guard, with TAP.
C=C:/consonance-scratch/c-d680
T="node --max-old-space-size=4096 $C/time680.js"
for i in 1 2; do
  for f in t02:$C/t02/t02.t180track ely:$C/wt/test/fixtures/elysium-2026-10-22.t180track; do
    n=${f%%:*}; p=${f#*:}
    $T $C/fix $p "$n before $i"
    $T $C/wt  $p "$n after $i"
  done
done > $C/ev/time680.out 2>&1
cd $C/wt
node --test --test-reporter=tap app/test/edge-preview_mutation.test.js > $C/ev/edge-preview_mutation_final.tap 2>&1
node --test --test-reporter=tap app/test/export-selfcheck.test.js > $C/ev/export-selfcheck_final.tap 2>&1
