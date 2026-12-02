#!/bin/sh
# run275c.sh (pane B, L275 Q4 read, C5): Q4b's two touched test files run whole at 8db0817 and at f5a97b0 in my detached worktree (TAP counts per file),
# Chrome leftovers counted before and after (export-isolated-page drives headless Chrome through soundrender.js, --mute-audio, titled zz-headless-test);
# then the acorn check over 8db0817..f5a97b0. Under heavy-run, BelowNormal.
R=<downloads>/t180-track-builder; W=<downloads>/t180-b-l275; Q=<scratch>; LH=/c/Consonance/lighthouse
node --expose-internals $Q/b_tok.js $R 98ff3b0 8db0817 $Q/tok_q4_bigint.json app/test/preview-speed.test.js > $Q/tok_q4_bigint.log 2>&1; echo "tok bigint exit $?"
node $LH/consonance/tools/leftovers.js > $Q/leftovers-before.txt 2>&1; echo "leftovers before exit $?"
for c in 8db0817 f5a97b0; do
  git -C $W checkout -q --detach $c && echo "at $(git -C $W rev-parse --short HEAD)"
  for f in app/test/core-pieces-ui.test.js app/test/export-isolated-page.test.js; do
    b=$(basename $f .test.js); (cd $W && node --test --test-reporter=tap $f > $Q/q4b_${c}_$b.tap 2>&1); echo "$c $b exit $? $(grep -E '^# (tests|pass|fail|skipped|cancelled|todo) ' $Q/q4b_${c}_$b.tap | tr '\n' ' ')"
  done
done
git -C $W checkout -q --detach 8db0817; echo "back at $(git -C $W rev-parse --short HEAD), status lines $(git -C $W status --short | wc -l)"
node $LH/consonance/tools/leftovers.js > $Q/leftovers-after.txt 2>&1; echo "leftovers after exit $?"
node --expose-internals $Q/b_tok.js $R 8db0817 f5a97b0 $Q/tok_q4b.json > $Q/tok_q4b.log 2>&1; echo "tok q4b exit $?"
