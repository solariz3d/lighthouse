#!/bin/bash
# what was left of full.sh after the write: the folder made whole, what flows laid in, and the world read back three ways at once
S=C:/consonance-scratch/p-d941-out; CO=C:/consonance-scratch/p-d799-dress; Z=Z:/consonance/p-d940; W=$Z/w1/t180b_world_look
cd $CO; date +%T; git log --oneline -1
node $S/folder.js $CO $W "All of the world" || exit 1
node --no-warnings tools/world-fx.cjs --lay $W --from $Z/fx || { echo "LAY RED"; exit 1; }
node --max-old-space-size=9000 $S/shut.cjs $W/ground.kn5 > $S/w_shut.txt 2>&1 & A=$!
node --no-warnings --max-old-space-size=8000 tools/world-ac.cjs --read $W > $S/w_read.txt 2>&1 & D=$!
node --no-warnings --max-old-space-size=8000 $S/after.cjs $W > $S/w_after.txt 2>&1 & B=$!
wait $A || echo "FLOOD RED"; wait $D || echo "READ RED (32,770 points in a mesh are over our own margin: expected)"; wait $B || echo "AFTER RED"
cat $S/w_after.txt; grep -E "land meshes|else that|degrees|lane|Error" $S/w_shut.txt | cut -c1-400; grep -E "^(ALL|from (the hub|worst))|Error" $S/w_read.txt; date +%T
