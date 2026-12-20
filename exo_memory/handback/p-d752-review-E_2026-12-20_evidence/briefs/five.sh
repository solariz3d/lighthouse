#!/bin/sh
# the five touched JS files B did not run, at BASE and on the branch, TAP totals and failing test names
for d in e-d752-review e-d752-chk-briefs; do
  cd C:/consonance-scratch/$d || exit 1
  echo "== $d $(git rev-parse --short HEAD)"
  for t in consumer-relabel gen-consumer identity-diff lap-row whats-live; do
    printf '%s: ' $t
    node --test --test-reporter=tap consonance/tools/$t.test.js 2>&1 | grep -E '^# (pass|fail)' | tr '\n' ' '
    echo
    node --test --test-reporter=tap consonance/tools/$t.test.js 2>&1 | grep -E '^ *not ok' | sed 's/^/    /'
  done
done
