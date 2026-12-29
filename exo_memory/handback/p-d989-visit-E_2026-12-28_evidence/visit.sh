#!/usr/bin/env bash
# one list of the visit. bash visit.sh <visit1|visit2> <minutes> [yes|no]   (no: everything but the opening)
[ -f /c/Consonance/data/heavy-run.hold ] && { echo "a hold is up"; exit 3; }
cd C:/consonance-scratch/e-d988-rec || exit 1
exec node consonance/tools/heavy-run.js --run --exclusive --timing --cmd "E D989 $1: the map timed in his game, $2 min at most" -- node --no-warnings consonance/benches/bench.js use world/in-assetto --list Z:/consonance/e-d989/$1.json --visit-limit $2 --open ${3:-yes} --stop-file Z:/consonance/e-d989/STOP --out Z:/consonance/e-d989/$1${4:-}
