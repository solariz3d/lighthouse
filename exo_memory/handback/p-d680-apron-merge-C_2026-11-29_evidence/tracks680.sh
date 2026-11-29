#!/bin/sh
# tracks680.sh: pane C, D680 merge. His tracks (copies, numbered) and F1/F2, by node: base 0ba1da9 against the merge tip, as saved and with today's values written,
# and two red controls on the tip (an underside 0.1 mm thinner, a slope 0.01° steeper) that must differ. Counts only.
set -e
C=C:/consonance-scratch/c-d680
N="node --max-old-space-size=4096 $C/nodes680.js"
mkdir -p $C/bytes
$N $C/base0 $C/copies none    $C/bytes/base_none.json
$N $C/wt    $C/copies none    $C/bytes/tip_none.json
$N $C/wt    $C/copies today   $C/bytes/tip_today.json
$N $C/wt    $C/copies thinner $C/bytes/tip_thinner.json
$N $C/wt    $C/copies steeper $C/bytes/tip_steeper.json
for v in none today thinner steeper; do node $C/cmp680.js $C/bytes/base_none.json $C/bytes/tip_$v.json "base ~ tip $v"; done
