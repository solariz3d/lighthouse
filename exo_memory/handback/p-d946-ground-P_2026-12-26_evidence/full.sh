#!/bin/bash
# the whole world written once with what flows laid in, and read back
S=C:/consonance-scratch/p-d941-out; CO=C:/consonance-scratch/p-d799-dress; Z=Z:/consonance/p-d940; P=Z:/consonance/p-d920/paint; W=$Z/w1/t180b_world_look
[ -e $W ] && { echo "$W is there already"; exit 1; }
cd $CO; date +%T; git log --oneline -1
node --no-warnings --max-old-space-size=6000 tools/world-fx.cjs --out $Z/fx > $S/w_fx.txt 2>&1 & F=$!
node --no-warnings --max-old-space-size=14000 tools/world-ac.cjs --world --look $P --out $W > $S/w_write.txt 2>&1 || { echo "WRITE RED"; grep -vE "^(   |[a-z_0-9]+\.kn5)" $S/w_write.txt | tail -8; exit 1; }
grep -E "NOT BUILT|WOULD FALL|the settings" $S/w_write.txt | cut -c1-300; date +%T; wait $F || { echo "FX RED"; tail -5 $S/w_fx.txt; }
node $S/folder.js $CO $W "All of the world" || exit 1
node --max-old-space-size=9000 $S/shut.cjs $W/ground.kn5 > $S/w_shut.txt 2>&1 & A=$!
node --no-warnings tools/world-fx.cjs --lay $W --from $Z/fx || echo "LAY RED"
node --no-warnings --max-old-space-size=8000 tools/world-ac.cjs --read $W > $S/w_read.txt 2>&1 & D=$!
node --no-warnings --max-old-space-size=8000 $S/after.cjs $W > $S/w_after.txt 2>&1 & B=$!
wait $A || echo "FLOOD RED"; wait $D || echo "READ RED"; wait $B || echo "AFTER RED"
cat $S/w_after.txt; grep -E "land meshes|else that|degrees|lane" $S/w_shut.txt | cut -c1-400; grep -E "^(ALL|from (the hub|worst))" $S/w_read.txt; date +%T
