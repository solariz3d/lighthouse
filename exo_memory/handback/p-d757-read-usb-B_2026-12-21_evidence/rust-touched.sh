#!/bin/bash
cd C:/consonance-scratch/b-d757-read-usb-a/consonance/src-tauri || exit 9
export CARGO_TARGET_DIR=C:/consonance-scratch/b-d739-target
node ../tools/heavy-run.js --run --priority belownormal --cmd "B D757 read: cargo test touched modules on A's branch" -- C:/Users/nname/.cargo/bin/cargo.exe test --bin consonance -- usb_mode_removed config_merge api_credit_switch stick_wiring leave_wiring no_console jev_shadow_start sync_launch
echo "rc=$?"
