#!/bin/bash
# go.sh <walls|open|places>: one list inside one hold, never begun after 6:55
[ -f /c/Consonance/data/heavy-run.hold ] && { echo "a hold is up"; exit 3; }
[ "$(date +%H%M)" -ge 0652 ] && { echo "too late for a hold"; exit 3; }
tasklist | grep -iE '^(acs|AssettoCorsa|Content Manager|t180-track-builder)\.exe' && { echo "open already"; exit 3; }
cd /c/consonance-scratch/e-l405-rec && exec node consonance/tools/heavy-run.js --run --exclusive --timing --cmd "E L415 stream: the map's files streamed, $1" -- node --no-warnings ${BENCH:-consonance/benches/bench.js} use world/in-assetto --list C:/consonance-scratch/e-l415-out/list_$1.json --visit-limit ${2:-20} --least-free 2 --tries 1 --stop-file C:/consonance-scratch/e-l415-out/STOP --documents "C:/Users/zackn/OneDrive/Documents/Assetto Corsa" --seat E --out C:/consonance-scratch/e-l415-out/run_$1
