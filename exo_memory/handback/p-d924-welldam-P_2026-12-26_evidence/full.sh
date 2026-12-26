#!/bin/bash
# the whole world written once, and what is laid into it found again at the same time; then folder, lighter twin; what flows laid into both. Every step that needs no other runs beside it
S=C:/consonance-scratch/p-d924-out; CO=C:/consonance-scratch/p-d769-small; Z=Z:/consonance/p-d924; P=Z:/consonance/p-d920/paint; W=$Z/w1/t180b_world_look; T=$Z/w1/t180b_world_light; EV=C:/consonance-scratch/p-d769-small-rec/exo_memory/handback/p-d907-dressed-P_2026-12-26_evidence
cd $CO; date +%T
node --no-warnings --max-old-space-size=6000 tools/world-fx.cjs --out $Z/fx > $S/fx.txt 2>&1 & F=$!
node --no-warnings --max-old-space-size=14000 tools/world-ac.cjs --world --look $P --out $W > $S/write.txt 2>&1 || { grep -vE "^(   |[a-z_0-9]+\.kn5)" $S/write.txt | tail -8; exit 1; }
grep -E "NOT BUILT|OVER|GREY|the settings" $S/write.txt; date +%T; wait $F || { echo "FX RED"; tail -5 $S/fx.txt; }
node $EV/folder.js $CO $W "All of the world" || exit 1
node --max-old-space-size=6000 $S/shut.cjs $W/ground.kn5 > $S/shut-file.txt 2>&1 & A=$!
node --no-warnings --max-old-space-size=12000 tools/world-ac.cjs --lighter $W --out $T 2>&1 | tail -5; date +%T
node --no-warnings tools/world-fx.cjs --lay $W --from $Z/fx & B=$!; node --no-warnings tools/world-fx.cjs --lay $T --from $Z/fx & C=$!; wait $B || echo "LAY LOOK RED"; wait $C || echo "LAY LIGHT RED"; date +%T
node --no-warnings --max-old-space-size=8000 tools/world-ac.cjs --read $W > $S/read.txt 2>&1 & D=$!
node --no-warnings $EV/inrock.js $CO $T C:/consonance-scratch/a-d919-out/stops_all.json > $S/inrock.txt 2>&1 & E=$!
wait $A || echo "FLOOD RED"; wait $D || echo "READ RED"; wait $E || echo "INROCK RED"; grep -E "land meshes|else that|degrees|lane" $S/shut-file.txt | cut -c1-400; grep -E "^(ALL|from (the hub|worst))" $S/read.txt; tail -4 $S/inrock.txt; date +%T
