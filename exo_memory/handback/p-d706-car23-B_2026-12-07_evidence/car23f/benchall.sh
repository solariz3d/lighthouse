#!/bin/sh
# car23f's benches, one after another (pane B, D706 section 15.3)
cd /c/consonance-scratch/b-d706 || exit 2
if [ -e /c/Consonance/data/heavy-run.hold ]; then echo "HOLD present; nothing run"; exit 3; fi
TH="$(cat zone/thprof.path)"; HS="$(cat port/pin23.local.path)"
B="node wt/driver/car23f/bench23f.js"
for a in a:none b:rate; do n=${a%%:*}; s=${a#*:}
  $B run23f/cars/car23f-$n run23b/cars/car23b run23/cars/car23 "$TH" "$HS" wt/harness/tools/luarun.ps1 wt/driver/car23c/c23b_rows.lua $s > run23f/bench23f_$n.out 2>&1; echo "arm $n exit $?"
done
$B run23f/cars/car23f-a run23b/cars/car23b run23/cars/car23 "$TH" "$HS" wt/harness/tools/luarun.ps1 wt/driver/car23c/c23b_rows.lua rate > run23f/bench23f_cross.out 2>&1; echo "cross red exit $?"
$B run23e/cars/car23e-070 run23b/cars/car23b run23/cars/car23 "$TH" "$HS" wt/harness/tools/luarun.ps1 wt/driver/car23c/c23b_rows.lua none > run23f/bench23f_tree.out 2>&1; echo "tree red exit $?"
for n in a b; do
  node wt/driver/car23/bench23.js run23f/cars/car23f-$n run22c2/cars/car22c-r2 "$TH" "$HS" wt/harness/tools/luarun.ps1 > run23f/bench23_on23f_$n.out 2>&1; echo "R0 $n exit $?"
done
echo DONE
