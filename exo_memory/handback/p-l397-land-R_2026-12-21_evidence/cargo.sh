#!/bin/bash
# L397 part 2 on D (Harmonia), step 4 of the order, the landing HELD on a named red (portable-paths): the packet's cargo rows
# once on the land tree, then the F1 batch (shelf row + send_to_pane_tests) GUARDED on the land tree and UNGUARDED on a
# control tree at dac111ace, same machine, same batch. Every cargo call has a timeout: a mutant hung 15 min on L.
EV=C:/consonance-scratch/r-l397-d-ev/run2; mkdir -p "$EV"; rm -f "$EV"/*.rc
TREE=C:/consonance-scratch/r-l397-land2
CTL=C:/consonance-scratch/r-l397-ctl
CARGO=/c/Users/nname/.cargo/bin/cargo.exe
export CARGO_TARGET_DIR='C:\consonance-scratch\.build\R'
REPS=8
cd "$TREE" || exit 1
echo "tree: $(git rev-parse HEAD) dirty=$(git status --porcelain --untracked-files=no | wc -l)"
echo "ctl:  $(git -C "$CTL" rev-parse HEAD) dirty=$(git -C "$CTL" status --porcelain --untracked-files=no | wc -l)"
echo "CARGO_TARGET_DIR=$CARGO_TARGET_DIR"
# a test exe left behind by a timeout (timeout ends cargo, not always its child): end only exes under this seat's target dir
sweep() { powershell -NoProfile -Command "Get-Process | Where-Object { \$_.Path -like 'C:\consonance-scratch\.build\R\*' } | ForEach-Object { 'swept ' + \$_.Id + ' ' + \$_.Path; Stop-Process -Id \$_.Id -Force }"; }
step() { local name=$1; shift; local s=$(date +%s); "$@" > "$EV/$name.log" 2>&1; local rc=$?; local d=$(( $(date +%s) - s )); [ $rc -eq 124 ] && sweep >> "$EV/$name.log" 2>&1; echo "$rc $d" > "$EV/$name.rc"; echo "STEP $name RC $rc SECS $d ($(date +%H:%M:%S))"; }
SHELF=third_place_return_tests::the_librarian_shelf_carries_the_newest_third_place_entry
T0=$(date +%s); echo "start $(date +%H:%M:%S)"
step cargo-named timeout 1800 "$CARGO" test --manifest-path consonance/src-tauri/Cargo.toml --bin consonance -- address_table_tests:: harmonia_row_tests:: usb_mode_tests:: pane_verb_row_tests:: api_credit_switch_tests:: held_by_tests:: send_to_pane_tests:: third_place_mount_tests:: third_place_return_tests::
for i in $(seq 1 $REPS); do step "f1-guarded-$i" timeout 300 "$CARGO" test --manifest-path consonance/src-tauri/Cargo.toml --bin consonance -- "$SHELF" send_to_pane_tests::; done
for i in $(seq 1 $REPS); do step "f1-unguarded-$i" timeout 1800 "$CARGO" test --manifest-path "$CTL/consonance/src-tauri/Cargo.toml" --bin consonance -- "$SHELF" send_to_pane_tests::; done
echo "WALL $(( $(date +%s) - T0 ))s"; echo "tree after: dirty=$(git status --porcelain --untracked-files=no | wc -l)"
