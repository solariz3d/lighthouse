#!/bin/bash
# E's exact F1 batch (third_place_return_tests send_to_pane_tests, 13 tests), GUARDED on the land tree x8, with a timeout each.
EV=C:/consonance-scratch/r-l397-d-ev/run3; mkdir -p "$EV"
export CARGO_TARGET_DIR='C:\consonance-scratch\.build\R'
cd C:/consonance-scratch/r-l397-land2 || exit 1; echo "tree: $(git rev-parse HEAD)"
for i in 1 2 3 4 5 6 7 8; do timeout 300 /c/Users/nname/.cargo/bin/cargo.exe test --manifest-path consonance/src-tauri/Cargo.toml --bin consonance -- third_place_return_tests send_to_pane_tests > "$EV/e-guarded-$i.log" 2>&1; echo "e-guarded-$i rc $? $(grep '^test result' $EV/e-guarded-$i.log)"; done
