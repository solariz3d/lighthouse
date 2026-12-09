#!/bin/bash
# D707 (P): the 6 files that went red in the whole set, rerun one at a time on a quiet machine (exclusive timing hold).
cd /c/consonance-scratch/p-d707/wt || exit 9
[ "$(git rev-parse --short=9 HEAD)" = "da8901bfa" ] || exit 8
O=/c/consonance-scratch/p-d707
echo "alone start $(date -u +%FT%TZ) acs=$(tasklist | grep -ci acs.exe) builder=$(tasklist | grep -ci t180-track-builder) node=$(tasklist | grep -ci '^node.exe')" > $O/alone.times
for f in app/test/drag-frame.test.js app/test/release-frame.test.js app/test/core-extra-bank-drag-cost.test.js app/test/leftcolumn-page.test.js app/test/markwindow-page.test.js test/geom_mesh_handlekey.test.js; do
  b=$(basename $f .test.js)
  node --test --test-concurrency=1 "$f" > $O/alone.$b.out 2>&1
  echo "$f rc=$? end $(date -u +%FT%TZ)" >> $O/alone.times
done
echo done >> $O/alone.times
