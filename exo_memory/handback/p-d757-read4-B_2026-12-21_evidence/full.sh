#!/bin/bash
cd C:/consonance-scratch/b-d757-read4-m/consonance/src-tauri || exit 9
export CARGO_TARGET_DIR=C:/consonance-scratch/b-d739-target
node ../tools/heavy-run.js --run --priority belownormal --cmd "B D757 read4: full cargo test on merged A+O+wake" -- %USERPROFILE%/.cargo/bin/cargo.exe test --bin consonance --no-fail-fast > C:/consonance-scratch/b-d757-read4-ev/rust-full.txt 2>&1
echo "rc=$?" >> C:/consonance-scratch/b-d757-read4-ev/rust-full.txt
