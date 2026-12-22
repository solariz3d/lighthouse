#!/bin/sh
export CARGO_TARGET_DIR=C:/consonance-scratch/a-d739-target
C=$USERPROFILE/.cargo/bin/cargo.exe
cd C:/consonance-scratch/a-d758-cut-mut/consonance/src-tauri && "$C" check --bin consonance --message-format short > C:/consonance-scratch/a-d758-cut-ev/check-base.txt 2>&1; echo "base rc $?"
cd C:/consonance-scratch/a-d758-cut/consonance/src-tauri && "$C" check --bin consonance --message-format short > C:/consonance-scratch/a-d758-cut-ev/check-4a.txt 2>&1; echo "4a rc $?"
