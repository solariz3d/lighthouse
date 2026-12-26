#!/bin/bash
# shot.sh <name> <eyes file or names>: HALO in the hub, hidden, short lane; the long one if that is not enough
H=C:/consonance-scratch/r-d927-land/consonance/tools/heavy-run.js; S=C:/consonance-scratch; T=$S/p-d805-yard; O=$S/p-d933-out/$1; L=C:/Users/nname/Desktop/lighthouse; cd $S/p-d769-small-rec
B="node $L/consonance/benches/bench.js use map-stills --seat p --checkout $T --lights ${3:-noon} --areas near --out $O"
node $H --run --short --on $T --priority belownormal --cmd "P D933 HALO, $1" -- $B --eyes "$2" > $S/p-d933-$1.txt 2>&1; echo "short exit $?"; if ! ls $O/*_his.jpg >/dev/null 2>&1; then rm -rf $O; node $H --run --on $T --priority belownormal --cmd "P D933 HALO, $1, 3 min" -- $B --eyes "$2" > $S/p-d933-$1.txt 2>&1; echo "long exit $?"; fi; grep -v waiting $S/p-d933-$1.txt | tail -3 | cut -c1-250; ls $O
