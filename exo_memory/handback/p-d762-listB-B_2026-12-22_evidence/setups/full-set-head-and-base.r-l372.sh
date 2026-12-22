#!/bin/bash
# D718 h0 (Harmonia): full JS and full cargo (no-fail-fast) at head 90bed32ba (landing + main b3d146d73).
O=C:/consonance-scratch/r-l372; HEADT=$O/wt; BASET=$O/base
HR=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js; CARGO=C:/Users/nname/.cargo/bin/cargo.exe
log() { echo "$(date -u +%H:%M:%SZ) $*" >> $O/chain5.log; }
dirty() { git -C $1 status --porcelain --untracked-files=all | wc -l; }
log "start head=$(git -C $HEADT rev-parse --short=9 HEAD) base=$(git -C $BASET rev-parse --short=9 HEAD) dirty head=$(dirty $HEADT) base=$(dirty $BASET)"
for side in head; do
  T=$HEADT; [ $side = base ] && T=$BASET
  (cd $T && node consonance/tools/js-suite.js --list | tr '\\' '/' > $O/js-list-$side-90b.txt && node $HR --run --priority belownormal --cmd "Harmonia D718 h0 full JS $side" -- node --test --test-reporter=tap $(cat $O/js-list-$side-90b.txt) > $O/full-js-$side-90b.tap 2>&1); log "js $side rc=$? dirty after=$(dirty $T)"
done
for side in head; do
  T=$HEADT; [ $side = base ] && T=$BASET
  (cd $T/consonance/src-tauri && CARGO_TARGET_DIR=$O/target node $HR --run --priority belownormal --cmd "Harmonia D718 h0 full cargo $side" -- $CARGO test --no-fail-fast > $O/full-cargo-$side-90b.out 2>&1); log "cargo $side rc=$? dirty after=$(dirty $T)"
done
log done
