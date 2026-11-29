#!/bin/bash
# run_harness.sh: the generator's harness (dev/mutation/mutate-gen-consumer.js, 26 mutants) in chunks of four, each under its own
# heavy-run slot at BelowNormal, cwd in the worktree. Run directly (no `start //B`), so ending this bash ends the chain.
W=G:/consonance-scratch/lh-d679-c; S=G:/consonance-scratch/c-d679
cd "$W" || exit 9
for r in "0 4 --control" "4 8" "8 12" "12 16" "16 20" "20 24" "24 26"; do
  set -- $r; f=$1; t=$2
  echo "== chunk $f-$((t-1)) start $(date -u +%H:%M:%SZ)"
  node consonance/tools/heavy-run.js --run --priority belownormal --cmd "C D679: mutate-gen-consumer.js mutants $f-$((t-1))" -- node $S/gc_chunk.js "$W" $f $t $3 > $S/harness_$f-$((t-1)).txt 2>&1
  echo "== chunk $f-$((t-1)) exit $? end $(date -u +%H:%M:%SZ): $(grep -E '^applied|green file after' $S/harness_$f-$((t-1)).txt | tr '\n' ' ')"
done
echo "== ALL DONE $(date -u +%H:%M:%SZ)"
