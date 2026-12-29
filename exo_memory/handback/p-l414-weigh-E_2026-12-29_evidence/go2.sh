#!/bin/bash
[ -f /c/Consonance/data/heavy-run.hold ] && { echo "a hold is up"; exit 3; }
tasklist | grep -iE '^(acs|AssettoCorsa|Content Manager|t180-track-builder)\.exe' && { echo "open already"; exit 3; }
cd /c/consonance-scratch/e-l405-rec && exec node consonance/tools/heavy-run.js --run --exclusive --timing --cmd "E L414: the map weighed in his game, round two, single openings" -- bash C:/consonance-scratch/e-l414-out/inside2.sh "$@"
