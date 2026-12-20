#!/bin/bash
# D751 slots (O): compile the test binaries once, untimed, so neither timed run pays the dependency build.
EV=C:/consonance-scratch/o-d751-slots-ev/warm; mkdir -p "$EV"; rm -f "$EV"/*.rc
. C:/consonance-scratch/o-d751-slots-ev/common.sh
T0=$(date +%s)
step cargo-no-run "$CARGO" test --manifest-path consonance/src-tauri/Cargo.toml --no-run
finish
