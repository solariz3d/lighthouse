#!/bin/bash
# build.sh: practise and laps without this laptop's paths in them -> day/exe
[ -f /c/Consonance/data/heavy-run.hold ] && exit 9; set -e; O=/c/consonance-scratch/b-l421-out/day
export NO_COLOR=1 CARGO_TARGET_DIR=C:/consonance-scratch/b-l421-out/day/target RUSTFLAGS='--remap-path-prefix=C:\Users\zackn=home --remap-path-prefix=C:\consonance-scratch=src -Clink-arg=/PDBALTPATH:%_PDB%'
cd /c/consonance-scratch/b-l420/driver/brain/net/lesson && nice -n 15 cargo build --release -j 6 --bin practise --bin laps 2>&1 | tail -3; mkdir -p $O/exe; cp $O/target/release/practise.exe $O/target/release/laps.exe $O/exe/
