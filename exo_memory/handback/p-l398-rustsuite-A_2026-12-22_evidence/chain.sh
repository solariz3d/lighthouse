#!/usr/bin/env bash
# chain.sh: in ONE slot, with the tree left alone meanwhile:
#  1. the five deliberate breaks (already applied): build, run their rows (reds expected)
#  2. tree back to HEAD; the live check of the lock watch: build, run the one holder row
#  3. tree back to HEAD; build; the packet's plain command, timed
set -u
E=/c/consonance-scratch/a-l398-evidence
WT=/c/consonance-scratch/a-l398-rustsuite
SRC=consonance/src-tauri/src
pings() { powershell.exe -NoProfile -Command "@(Get-CimInstance Win32_Process -Filter \"Name='ping.exe'\" | Where-Object { \$_.CommandLine -like '*-n 120*' }).Count" | tr -d '\r'; }
echo "== 1. five breaks"
bash $E/named.sh mut3 --bin consonance -- ending_in_a_zero the_dialog_shows_the_pinned_message the_watch_counts_its_looks a_child_past_its_limit no_test_takes_the_serial_lock a_child_that_finishes a_hold_inside_the_limit -Z unstable-options --report-time
echo "== 2. live watch check"
git -C $WT checkout -- $SRC && git -C $WT status --short -- consonance | grep -v '^??' ; echo "tree restored: $(git -C $WT diff --stat -- consonance | wc -l) changed"
node $E/work/mut4.js $WT/$SRC/main.rs
echo "pings before: $(pings)"
bash $E/named.sh mut4 --bin consonance -- zz_a_holder_that_waits_for_good -Z unstable-options --report-time
sleep 2
echo "pings after: $(pings)"
grep -n 'TEST HUNG' $E/mut4-run.txt
echo "== 3. final build and the plain command"
git -C $WT checkout -- $SRC; echo "tree restored: $(git -C $WT diff --stat -- consonance | wc -l) changed; HEAD $(git -C $WT rev-parse --short HEAD)"
export CARGO_TARGET_DIR="C:/consonance-scratch/a-l398-target"
cd $WT/consonance/src-tauri && t0=$(date +%s.%N) && "$HOME/.cargo/bin/cargo.exe" test --no-run > $E/final-build.txt 2>&1; echo "build exit $?"; t1=$(date +%s.%N)
awk -v a="$t0" -v b="$t1" 'BEGIN{printf "FINAL_BUILD_WALL %.1f\n", b-a}' | tee $E/final-build-wall.txt
bash $E/plain-run.sh final-plain
