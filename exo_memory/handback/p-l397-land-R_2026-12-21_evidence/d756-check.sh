#!/bin/bash
# D756 re-land of L397 part 2 on D (Harmonia): the ONE full check the packet orders, side by side under one heavy-run lock
# (D751 O's pair form, as r-l397-d-ev/check.sh). JS half: js-suite (TAP inside). Cargo half: full cargo test --no-fail-fast,
# the packet's named rows once, the F1 batch (shelf row + send_to_pane_tests) repeated GUARDED, then the release build.
# Every cargo call has a timeout: a mutant hung 15 min on L. The unguarded control was read at part 2 (1 red of 8, dac111ace).
EV=C:/consonance-scratch/r-d756-reland-ev/run1; mkdir -p "$EV"; rm -f "$EV"/*.rc
TREE=C:/consonance-scratch/r-d756-reland
CARGO=/c/Users/nname/.cargo/bin/cargo.exe
export CARGO_TARGET_DIR='C:\consonance-scratch\.build\R'
REPS=8
cd "$TREE" || exit 1
echo "tree: $(git rev-parse HEAD) dirty=$(git status --porcelain --untracked-files=no | wc -l)"
echo "CARGO_TARGET_DIR=$CARGO_TARGET_DIR"
sweep() { powershell -NoProfile -Command "Get-Process | Where-Object { \$_.Path -like 'C:\consonance-scratch\.build\R\*' } | ForEach-Object { 'swept ' + \$_.Id + ' ' + \$_.Path; Stop-Process -Id \$_.Id -Force }"; }
step() { local name=$1; shift; local s=$(date +%s); "$@" > "$EV/$name.log" 2>&1; local rc=$?; local d=$(( $(date +%s) - s )); [ $rc -eq 124 ] && sweep >> "$EV/$name.log" 2>&1; echo "$rc $d" > "$EV/$name.rc"; echo "STEP $name RC $rc SECS $d ($(date +%H:%M:%S))"; }
SHELF=third_place_return_tests::the_librarian_shelf_carries_the_newest_third_place_entry
js()    { step js-suite node consonance/tools/js-suite.js; }
cargo() {
  step cargo-test timeout 3000 "$CARGO" test --manifest-path consonance/src-tauri/Cargo.toml --no-fail-fast
  step cargo-named timeout 900 "$CARGO" test --manifest-path consonance/src-tauri/Cargo.toml --bin consonance -- address_table_tests:: harmonia_row_tests:: usb_mode_tests:: pane_verb_row_tests:: api_credit_switch_tests:: held_by_tests:: send_to_pane_tests:: third_place_mount_tests:: third_place_return_tests::
  for i in $(seq 1 $REPS); do step "f1-guarded-$i" timeout 300 "$CARGO" test --manifest-path consonance/src-tauri/Cargo.toml --bin consonance -- "$SHELF" send_to_pane_tests::; done
  step cargo-build timeout 1800 "$CARGO" build --release --manifest-path consonance/src-tauri/Cargo.toml
}
T0=$(date +%s); echo "start $(date +%H:%M:%S)"
js & cargo & wait
echo "WALL $(( $(date +%s) - T0 ))s"; echo "tree after: dirty=$(git status --porcelain --untracked-files=no | wc -l)"
worst=0; for f in "$EV"/*.rc; do r=$(cut -d' ' -f1 "$f"); [ "$r" -gt "$worst" ] && worst=$r; done; echo "WORST $worst"; exit $worst
