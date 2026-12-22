#!/bin/sh
export CARGO_TARGET_DIR=C:/consonance-scratch/a-d739-target
C=$USERPROFILE/.cargo/bin/cargo.exe
cd C:/consonance-scratch/a-d758-cut/consonance/src-tauri
"$C" check --bin consonance --message-format short > C:/consonance-scratch/a-d758-cut-ev/check-final.txt 2>&1; echo "bin rc $?"
"$C" check --tests --bin consonance --message-format short > C:/consonance-scratch/a-d758-cut-ev/check-final-tests.txt 2>&1; echo "tests rc $?"
