#!/bin/bash
# usage: cargo.sh <log> [test filters...]
log="$1"; shift
export PATH="/c/Users/nname/.cargo/bin:$PATH"
export CARGO_TARGET_DIR='C:\consonance-scratch\c-d737-target'
cargo test --manifest-path 'C:/consonance-scratch/c-d737-libfloor/consonance/src-tauri/Cargo.toml' --bin consonance "$@" > "$log" 2>&1
rc=$?; echo "rc=$rc" >> "$log"; exit $rc
