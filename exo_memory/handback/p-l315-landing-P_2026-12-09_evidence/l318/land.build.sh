#!/bin/bash
# D707 L318 landing (P): the release installer for the merged builder, release.cjs (paths remapped, scanned), into my own target folder
cd /c/consonance-scratch/p-d707/land || exit 9
O=/c/consonance-scratch/p-d707
[ "$(git rev-parse --short=9 HEAD)" = "a0929345c" ] && [ -z "$(git status --short)" ] || { echo "not a0929345c clean" > $O/land.build.times; exit 8; }
echo "build start $(date -u +%FT%TZ)" > $O/land.build.times
PATH="~/.cargo/bin:$PATH" CARGO_TARGET_DIR=$O/target node $LIGHTHOUSE/consonance/tools/heavy-run.js --run --priority belownormal --cmd "P L318 landing: release build of the merged builder a0929345c" -- node src-tauri/release.cjs > $O/land.build.out 2>&1
echo "build end $(date -u +%FT%TZ) rc=$?" >> $O/land.build.times
