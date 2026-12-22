#!/bin/bash
# L369 coremanifest: the generator rows at head+fix, TAP, one file per output.
cd C:/consonance-scratch/c-l369/cm || exit 9
for f in gen-consumer.test.js gen-consumer.build.test.js gen-consumer.fixture-scope.test.js consumer-fork-wiring.test.js identity-diff.test.js; do
  node --test --test-reporter=tap consonance/tools/$f > C:/consonance-scratch/c-l369/out-$f.tap 2>&1
  echo "$f exit $?" >> C:/consonance-scratch/c-l369/out-summary.txt
done
