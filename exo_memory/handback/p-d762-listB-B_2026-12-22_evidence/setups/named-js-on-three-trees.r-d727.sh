#!/bin/bash
F="carrier-drift consumer-fork-wiring consumer-relabel forget-rate gen-brief-gate gen-consumer.fixture-scope gen-consumer identity-diff portable-paths scratch"
for tree in /c/consonance-scratch/r-d727/wt /c/consonance-scratch/r-d727/base /c/Users/nname/Desktop/lighthouse; do
  echo "== $tree $(git -C $tree rev-parse --short=9 HEAD)"
  for f in $F; do
    out=$(cd $tree && timeout 300 node consonance/tools/$f.test.js 2>&1); rc=$?
    echo "$f rc=$rc | $(echo "$out" | sed 's/\x1b\[[0-9;]*m//g' | grep -E '[0-9]+ passed|ℹ (pass|fail) ' | tr '\n' ' ' | cut -c1-120)"
  done
done
