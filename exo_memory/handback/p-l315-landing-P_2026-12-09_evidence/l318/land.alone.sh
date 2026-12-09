#!/bin/bash
# D707 L318 landing (P): the two timing reds of the merged set, each file run alone, under an exclusive timing hold.
cd /c/consonance-scratch/p-d707/land || exit 9
O=/c/consonance-scratch/p-d707
echo "start $(date -u +%FT%TZ) sha $(git rev-parse --short=9 HEAD) acs=$(tasklist | grep -ci acs.exe) node=$(tasklist | grep -ci node.exe)" > $O/land.alone.times
for f in app/test/core-extra-bank-drag-cost.test.js app/test/drag-frame.test.js; do
  b=$(basename $f .test.js)
  node --test --test-concurrency=1 "$f" > $O/land.alone.$b.out 2>&1
  echo "$b end $(date -u +%FT%TZ) rc=$?" >> $O/land.alone.times
done
