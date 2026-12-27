#!/bin/bash
# when-free.sh <which>: asks for the machine alone only in a moment when no run holds a slot, so nobody is held up by a hold that waits
H=C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js
for i in $(seq 1 1400); do s=$(node $H --status 2>/dev/null); if echo "$s" | grep -q "EXCLUSIVE HOLD: none" && ! echo "$s" | grep -qE "slot [0-9]+: held"; then exec bash C:/consonance-scratch/e-d982-out/go.sh $1 --exclusive; fi; sleep 5; done
echo "no free moment in two hours"; exit 6
