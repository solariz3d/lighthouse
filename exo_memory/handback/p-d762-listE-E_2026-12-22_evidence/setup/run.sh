#!/bin/bash
# L374 (pane P): red at 1e5e639d1, then green at the branch tip; JS that reads term.js or main.rs on base and tip.
set -u
OUT=C:/consonance-scratch/p-l374-out
CARGO=C:/Users/nname/.cargo/bin/cargo.exe
export CARGO_TARGET_DIR=C:/consonance-scratch/p-l369/target
cd C:/consonance-scratch/p-l374
[ -d C:/consonance-scratch/p-l374-red ] || git worktree add -q --detach C:/consonance-scratch/p-l374-red 1e5e639d1
[ -d C:/consonance-scratch/p-l374-base ] || git worktree add -q --detach C:/consonance-scratch/p-l374-base 4eb1052af
echo "red start $(date -u +%FT%TZ)" > $OUT/times.txt
(cd C:/consonance-scratch/p-l374-red/consonance/src-tauri && $CARGO test --bin consonance -- retire:: l374_seat_close_tests the_watch_decides_by_the_tick > $OUT/red-cargo.out 2>&1); echo "red cargo exit $?" >> $OUT/times.txt
(cd C:/consonance-scratch/p-l374-red/consonance/ui && node pane-reopen.test.js > $OUT/red-ui.out 2>&1); echo "red ui exit $?" >> $OUT/times.txt
echo "green start $(date -u +%FT%TZ)" >> $OUT/times.txt
(cd C:/consonance-scratch/p-l374/consonance/src-tauri && $CARGO test --bin consonance > $OUT/green-cargo.out 2>&1); echo "green cargo exit $?" >> $OUT/times.txt
FILES="ui/chain-indicator.test.js ui/gate-card-routing.test.js ui/harmonia-tab.test.js ui/inject-submit.test.js ui/leave.test.js ui/librarian-wiring.test.js ui/pane-letter.test.js ui/pane-reopen.test.js ui/scripts-load.test.js ui/stick.test.js ui/third-place-wiring.test.js ui/wake-at-launch.test.js tools/attached.test.js tools/portable-paths.test.js $(cd C:/consonance-scratch/p-l374/consonance && grep -l 'retire.rs\|src/main.rs' tools/*.test.js ui/*.test.js | tr '\n' ' ')"
for side in base tip; do
  root=C:/consonance-scratch/p-l374; [ $side = base ] && root=C:/consonance-scratch/p-l374-base
  : > $OUT/js-$side.tsv
  for f in $(echo $FILES | tr ' ' '\n' | sort -u); do
    (cd $root/consonance/$(dirname $f) && timeout 600 node $(basename $f) > $OUT/js-$side-$(basename $f).out 2>&1); echo -e "$f\t$?" >> $OUT/js-$side.tsv
  done
done
echo "done $(date -u +%FT%TZ)" >> $OUT/times.txt
