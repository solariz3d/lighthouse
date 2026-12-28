#!/bin/bash
# frames.sh [run]: the machine alone, under six minutes: the new build, his app's, the new build again, near a car, still and turning. Without "run" it waits for a free moment and asks for the hold
H=C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js; O=C:/consonance-scratch/e-d982-tables-out
if [ "$1" != run ]; then
 for i in $(seq 1 1400); do s=$(node $H --status 2>/dev/null); if echo "$s" | grep -q "EXCLUSIVE HOLD: none" && ! echo "$s" | grep -qE "slot [0-9]+: held"; then exec node $H --run --exclusive --timing --on C:/consonance-scratch/one-hidden-hub --priority belownormal --cmd "E D982 tables: frames close at a car, new build and his, one hidden hub, muted, 6 min at most" -- "C:/Program Files/Git/bin/bash.exe" $O/frames.sh run; fi; sleep 5; done; echo "no free moment in two hours"; exit 6; fi
B=C:/consonance-scratch/e-d797-seams-rec/consonance/benches/world/frame-times/close.js; NEW=C:/consonance-scratch/e-d797-seams; HIS=C:/consonance-scratch/lib-24h-now
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core NO_COLOR=1; unset FORCE_COLOR
tasklist | grep -iE '^(acs|t180-track-builder)\.exe' && { echo "his game or his builder is open: not run"; exit 3; }
git -C $HIS rev-parse HEAD; git -C $NEW rev-parse HEAD; r=0
for x in "new1 $NEW" "his $HIS" "new2 $NEW"; do set -- $x; node $B --hub $2 --out $O/rows --name $1 --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --settle 80 --most 118 --seconds 4 --fly no --views near || r=1; done; exit $r
