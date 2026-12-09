#!/bin/bash
# D707 L318 landing (P): D642's file alone, 3 more times, for its spread around its bar of 2 x
cd /c/consonance-scratch/p-d707/land || exit 9
O=/c/consonance-scratch/p-d707
for i in 1 2 3; do
  node --test --test-concurrency=1 app/test/core-extra-bank-drag-cost.test.js > $O/land.d642.$i.out 2>&1
  echo "run $i $(date -u +%FT%TZ) rc=$? $(sed 's/\x1b\[[0-9;]*m//g' $O/land.d642.$i.out | grep -m1 'rolling (first drag) p95')" >> $O/land.alone.times
done
