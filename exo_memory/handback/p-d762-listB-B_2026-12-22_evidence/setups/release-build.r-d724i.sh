#!/bin/bash
# D724 install (R, D): release build of t180 main 4c023bd in my landing worktree, into my own target, under heavy-run at BelowNormal.
O=/c/consonance-scratch/r-d724i; L=$O/build.times
cd $O/wt || exit 9
H=/c/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js
[ "$(git rev-parse HEAD)" = "4c023bd7ff93a11995753271f057aed847840a8c" ] || { echo "wrong HEAD" > $L; exit 8; }
[ -z "$(git status --short)" ] || { echo "tree not clean" > $L; exit 7; }
echo "queued $(date -u +%FT%TZ) head $(git rev-parse HEAD)" > $L
PATH="$HOME/.cargo/bin:$PATH" CARGO_TARGET_DIR=$O/target node $H --run --priority belownormal --cmd "R D724: release build of t180 main 4c023bd for D's install" -- node src-tauri/release.cjs > $O/build.out 2>&1; rc=$?
echo "build end $(date -u +%FT%TZ) rc=$rc" >> $L
git diff --ignore-cr-at-eol --quiet -- src-tauri/Cargo.toml && git checkout -q -- src-tauri/Cargo.toml; echo "status after: [$(git status --short)]" >> $L
[ $rc = 0 ] || exit 6
B=$O/target/release/t180-track-builder.exe
echo "built sha256 $(sha256sum $B | cut -c1-64) len $(stat -c %s $B)" >> $L
echo "grep -ac consonance-scratch $(grep -ac consonance-scratch $B) .cargo/registry $(grep -ac '.cargo/registry' $B) nname $(grep -aci nname $B)" >> $L
echo "rustc $(PATH="$HOME/.cargo/bin:$PATH" rustc -V)" >> $L
echo done >> $L
