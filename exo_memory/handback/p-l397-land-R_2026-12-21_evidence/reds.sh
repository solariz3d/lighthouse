#!/bin/bash
# re-run the 4 named-test reds one by one on the landing tree, and gen-consumer on the base, for a row-by-row read
OUT=C:/consonance-scratch/r-l397-d-ev/reds; mkdir -p "$OUT"
for f in carrier-drift consumer-relabel gen-consumer portable-paths; do
  (cd C:/consonance-scratch/r-l397-land2 && timeout 600 node --test consonance/tools/$f.test.js > "$OUT/ours-$f.log" 2>&1; echo "ours $f exit $?")
done
(cd C:/consonance-scratch/r-l397-base && timeout 600 node --test consonance/tools/gen-consumer.test.js > "$OUT/base-gen-consumer.log" 2>&1; echo "base gen-consumer exit $?")
