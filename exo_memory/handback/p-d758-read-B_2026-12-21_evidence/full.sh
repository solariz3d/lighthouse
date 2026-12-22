#!/bin/bash
cd C:/consonance-scratch/b-d758-read-m/consonance/src-tauri || exit 9
export CARGO_TARGET_DIR=C:/consonance-scratch/b-d739-target
node ../tools/heavy-run.js --run --priority belownormal --cmd "B D758 read: full cargo test on A's cut f08995786" -- %USERPROFILE%/.cargo/bin/cargo.exe test --bin consonance --no-fail-fast > C:/consonance-scratch/b-d758-read-ev/rust-full.txt 2>&1
echo "rc=$?" >> C:/consonance-scratch/b-d758-read-ev/rust-full.txt
