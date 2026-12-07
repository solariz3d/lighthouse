#!/bin/sh
# the arms' benches, one after another (pane B, D706 section 11.3)
cd /c/consonance-scratch/b-d706 || exit 2
if [ -e /c/Consonance/data/heavy-run.hold ]; then echo "HOLD present; nothing run"; exit 3; fi
TH="$(cat zone/thprof.path)"; HS="$(cat port/pin23.local.path)"
B="node wt/driver/car23d/bench23d.js"
for a in 000:0 010:0.10 020:0.20; do n=${a%%:*}; t=${a#*:}
  $B run23d/cars/car23d-$n run23b/cars/car23b run23/cars/car23 "$TH" "$HS" wt/harness/tools/luarun.ps1 wt/driver/car23c/c23b_rows.lua $t > run23d/bench23d_$n.out 2>&1; echo "arm $n exit $?"
done
$B run23d/cars/car23d-020 run23b/cars/car23b run23/cars/car23 "$TH" "$HS" wt/harness/tools/luarun.ps1 wt/driver/car23c/c23b_rows.lua 0.10 > run23d/bench23d_cross.out 2>&1; echo "cross red exit $?"
$B run23b/cars/car23b run23b/cars/car23b run23/cars/car23 "$TH" "$HS" wt/harness/tools/luarun.ps1 wt/driver/car23c/c23b_rows.lua 0.10 > run23d/bench23d_tree.out 2>&1; echo "tree red exit $?"
for n in 000 010 020; do
  node wt/driver/car23/bench23.js run23d/cars/car23d-$n run22c2/cars/car22c-r2 "$TH" "$HS" wt/harness/tools/luarun.ps1 > run23d/bench23_on23d_$n.out 2>&1; echo "R0 $n exit $?"
done
echo DONE
