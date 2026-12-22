#!/usr/bin/env bash
# chain2.sh: in ONE slot, the tree left alone meanwhile:
#  1. build + the whole cargo test set with per-test times (after4)
#  2. the packet's plain command, timed (final-plain)
#  3. two deliberate breaks, their rows (reds expected), then the two files put back byte for byte, and a rebuild
set -u
E=/c/consonance-scratch/a-l398-evidence
WT=/c/consonance-scratch/a-l398-rustsuite
SRC=$WT/consonance/src-tauri/src
echo "== 1. timed full run"
bash $E/timed-run.sh $WT $E after4
echo "build exit $(cat $E/after4-build.exit) run exit $(cat $E/after4-run.exit)"
echo "== 2. plain command"
bash $E/plain-run.sh final-plain
echo "== 3. two breaks"
mkdir -p $E/work/keep && cp $SRC/main.rs $SRC/test_scratch.rs $E/work/keep/
sum0=$(cat $SRC/main.rs $SRC/test_scratch.rs | sha1sum)
node $E/work/mut5.js $SRC
bash $E/named.sh mut5 --bin consonance -- a_child_past_its_limit ending_in_a_zero a_child_the_test_feeds a_child_that_finishes -Z unstable-options --report-time
cp $E/work/keep/main.rs $E/work/keep/test_scratch.rs $SRC/
sum1=$(cat $SRC/main.rs $SRC/test_scratch.rs | sha1sum)
[ "$sum0" = "$sum1" ] && echo "tree put back byte for byte" || echo "TREE NOT RESTORED"
export CARGO_TARGET_DIR="C:/consonance-scratch/a-l398-target"
cd $WT/consonance/src-tauri && "$HOME/.cargo/bin/cargo.exe" test --no-run > $E/final-build.txt 2>&1; echo "final build exit $?"
