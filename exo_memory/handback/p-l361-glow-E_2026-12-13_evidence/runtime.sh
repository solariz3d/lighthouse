#!/bin/bash
# e-l361-glow: ONE timing row each, before and after: the GPU per pass by timestamp queries (my gpucost.cjs, MODE=time, nothing hidden), under an exclusive TIMING hold
cd C:/consonance-scratch/e-l361-gpucost/ev
w=0; while grep -qi timing C:/Consonance/data/heavy-run*.lock 2>/dev/null || [ -e C:/Consonance/data/heavy-run.hold ]; do sleep 10; w=$((w+10)); [ $w -ge 3600 ] && { echo "HOLD: an hour waiting"; exit 3; }; done
for side in before:C:/consonance-scratch/e-l361-glow/before/app after:C:/consonance-scratch/e-l361-glow/wt/app; do tag=glow_${side%%:*}; app=${side#*:}
  tasklist //FI "IMAGENAME eq t180*" //NH | grep -qi t180 && { echo "HOLD: his hub is running"; exit 3; }
  : > abort-$tag.out; node C:/consonance-scratch/e-l361-glow/ev/abort-t.cjs > abort-$tag.out 2>&1 & AB=$!
  env TAG=$tag MODE=time SETS=none ROUNDS=4 BLOCK=2 BENCH_APP=$app node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --exclusive --timing --cmd "E L361 glow: GPU timing row $tag (1 launch)" -- node gpucost.cjs > $tag.out 2>&1
  echo "$tag exit $? $(date -u +%H:%M:%S) abort: $(cat abort-$tag.out)"; kill $AB 2>/dev/null
done
