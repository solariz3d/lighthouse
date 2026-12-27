#!/bin/bash
# <name> <eyes> <light>: one picture run in the hub, hidden; it waits in the line
E="$2"; [ -f "$E" ] && E="$(tr -d "\r\n" < "$E")"   # the bench takes the eyes themselves, not a file
H=C:/consonance-scratch/r-d927-land/consonance/tools/heavy-run.js; S=C:/consonance-scratch; T=$S/p-d805-yard; O=$S/p-d941-out/$1; L=C:/Users/nname/Desktop/lighthouse; cd $S/p-d769-small-rec
node $H --run ${BUG:+--bug "$BUG"} --on $T --on C:/consonance-scratch/one-hidden-hub --priority belownormal --cmd "P D941 $1, 4 min" -- node $L/consonance/benches/bench.js use map-stills --seat p --checkout $T --lights ${3:-noon} --areas near --out $O --eyes "$E" > $S/p-d941-out/$1.txt 2>&1
echo "exit $?"; grep -v waiting $S/p-d941-out/$1.txt | tail -4 | cut -c1-300; ls $O
