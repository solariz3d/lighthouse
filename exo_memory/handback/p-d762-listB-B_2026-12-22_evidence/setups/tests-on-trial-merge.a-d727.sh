#!/bin/sh
# A's D727 review: every Rust node's named filter, once, on the detached merge of the four branches.
export PATH="/c/Users/nname/.cargo/bin:$PATH"
command -v cargo >/dev/null || { echo "NO CARGO"; exit 3; }
export CARGO_TARGET_DIR='C:\consonance-scratch\a-d727\target'
cd /c/consonance-scratch/a-d727/merge/consonance/src-tauri || exit 4
cargo test --bin consonance -- retire:: l370_fixed_seat_retire_tests every_reopen_tells_the_ui l391_core_source_tests shelf_stamp_tests graph --test-threads=1
