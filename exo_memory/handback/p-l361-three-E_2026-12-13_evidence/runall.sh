#!/bin/bash
# e-l361-three: the whole-load trace (trace.cjs, the whole lap's, + STILL stills of the Showroom and the Reflection Point settled), before = builder main
# 354fda8b2 (../../e-l361-switch/main60), after = the patch (../wt). Cold x2 each (fresh profile; stills from these), then a kept profile each: fill, warm.
# Each launch under its own exclusive timing hold, so a pane waiting on the GPU gets in between launches; the lock check before each.
cd C:/consonance-scratch/e-l361-three/ev
HR=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js
B=C:/consonance-scratch/e-l361-switch/main60; A=C:/consonance-scratch/e-l361-three/wt
one() { local name=$1 tree=$2; shift 2; [ -s abort-three.out ] && { echo "ABORTED before $name: $(cat abort-three.out)"; exit 1; }
  while grep -qi '"timing":true' C:/Consonance/data/heavy-run.lock 2>/dev/null || [ -e C:/Consonance/data/heavy-run.hold ]; do sleep 20; done
  env "$@" node $HR --run --exclusive --timing --cmd "E L361 three: whole-load trace $name (1 launch)" -- node trace.cjs $tree $name.json > $name.out 2>&1
  echo "$name exit $? $(date -u +%H:%M:%S)"; }
one before-cold1 $B STILL=s-before1
one after-cold1  $A STILL=s-after1
one before-cold2 $B STILL=s-before2
one after-cold2  $A STILL=s-after2
one before-fill  $B PROFILE=C:/consonance-scratch/e-l361-three/prof-before
one after-fill   $A PROFILE=C:/consonance-scratch/e-l361-three/prof-after
one before-warm  $B PROFILE=C:/consonance-scratch/e-l361-three/prof-before
one after-warm   $A PROFILE=C:/consonance-scratch/e-l361-three/prof-after
