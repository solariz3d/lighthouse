#!/bin/sh
# the size arms' benches, one after another (pane B, D706 section 13.3)
cd /c/consonance-scratch/b-d706 || exit 2
if [ -e /c/Consonance/data/heavy-run.hold ]; then echo "HOLD present; nothing run"; exit 3; fi
TH="$(cat zone/thprof.path)"; HS="$(cat port/pin23.local.path)"
B="node wt/driver/car23e/bench23e.js"
for a in 055:0.55 070:0.70 085:0.85; do n=${a%%:*}; s=${a#*:}
  $B run23e/cars/car23e-$n run23b/cars/car23b run23/cars/car23 "$TH" "$HS" wt/harness/tools/luarun.ps1 wt/driver/car23c/c23b_rows.lua $s > run23e/bench23e_$n.out 2>&1; echo "arm $n exit $?"
done
$B run23e/cars/car23e-085 run23b/cars/car23b run23/cars/car23 "$TH" "$HS" wt/harness/tools/luarun.ps1 wt/driver/car23c/c23b_rows.lua 0.70 > run23e/bench23e_cross.out 2>&1; echo "cross red exit $?"
$B run23d/cars/car23d-000 run23b/cars/car23b run23/cars/car23 "$TH" "$HS" wt/harness/tools/luarun.ps1 wt/driver/car23c/c23b_rows.lua 0.70 > run23e/bench23e_tree.out 2>&1; echo "tree red exit $?"
for n in 055 070 085; do
  node wt/driver/car23/bench23.js run23e/cars/car23e-$n run22c2/cars/car22c-r2 "$TH" "$HS" wt/harness/tools/luarun.ps1 > run23e/bench23_on23e_$n.out 2>&1; echo "R0 $n exit $?"
done
echo DONE
