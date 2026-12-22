#!/bin/bash
# L398 landing (Harmonia): the lap's ONE full check. Test binaries built first and timed apart, then the two halves side by side,
# all under one heavy-run lock (the pair form of p-d751-slots-O). Own target folder: this seat's env names the live app's.
EV=C:/consonance-scratch/r-l398-ev/run1; rm -f "$EV"/*.rc
TREE=C:/consonance-scratch/r-l398-land
CARGO=/c/Users/zackn/.cargo/bin/cargo.exe
export CARGO_TARGET_DIR='C:\consonance-scratch\.build\R'
cd "$TREE" || exit 1
echo "tree: $(git rev-parse HEAD) dirty=$(git status --porcelain --untracked-files=no | wc -l)"
echo "CARGO_TARGET_DIR=$CARGO_TARGET_DIR"
step() { local name=$1; shift; local s=$(date +%s); "$@" > "$EV/$name.log" 2>&1; local rc=$?; local d=$(( $(date +%s) - s )); echo "$rc $d" > "$EV/$name.rc"; echo "STEP $name RC $rc SECS $d ($(date +%H:%M:%S))"; }
echo "start $(date +%H:%M:%S)"
step cargo-no-run timeout 1500 "$CARGO" test --manifest-path consonance/src-tauri/Cargo.toml --no-run
[ "$(cut -d' ' -f1 "$EV/cargo-no-run.rc")" = 0 ] || { echo "BUILD FAILED, halves not started"; exit 1; }
js()    { step js-suite timeout 1800 node consonance/tools/js-suite.js --times "$EV/js-times.tsv"; }
cargo() { step cargo-test timeout 1800 "$CARGO" test --manifest-path consonance/src-tauri/Cargo.toml --no-fail-fast; }
T0=$(date +%s); echo "halves start $(date +%H:%M:%S)"
js & cargo & wait
echo "WALL $(( $(date +%s) - T0 ))s (halves only)"; echo "tree after: dirty=$(git status --porcelain --untracked-files=no | wc -l)"
worst=0; for f in "$EV"/*.rc; do r=$(cut -d' ' -f1 "$f"); [ "$r" -gt "$worst" ] && worst=$r; done; echo "WORST $worst"; exit $worst
