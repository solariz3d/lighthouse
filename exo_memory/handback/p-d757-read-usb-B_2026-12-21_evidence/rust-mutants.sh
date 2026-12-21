#!/bin/bash
cd C:/consonance-scratch/b-d757-read-usb-a/consonance/src-tauri || exit 9
export CARGO_TARGET_DIR=C:/consonance-scratch/b-d739-target
date -u +start=%H:%M:%SZ
node ../tools/heavy-run.js --run --priority belownormal --cmd "B D757 read: full bin with 4 mutants on A's branch" -- C:/Users/nname/.cargo/bin/cargo.exe test --bin consonance --no-fail-fast
echo "rc=$?"
date -u +end=%H:%M:%SZ
