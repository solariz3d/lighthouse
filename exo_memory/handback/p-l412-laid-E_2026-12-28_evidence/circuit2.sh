#!/bin/bash
# after the writing: the two checks at once (some 4 GB each), then the picture and the count, at once too
set -o pipefail; L=C:/consonance-scratch/e-l412-out/laid; O=$L/circuit; W=C:/consonance-scratch/lib-world-1228/t180b_world_look
node $L/rows.js C:/consonance-scratch/c-l412-out/kinds $O
node --max-old-space-size=4000 $L/holes.js $O $W > $L/circuit_holes.txt 2>&1 & A=$!
( cd C:/consonance-scratch/e-l405-rec; exec node --max-old-space-size=5000 consonance/benches/bench.js use world/kn5-weight --seat E --kn5 $W,$O --stands put-back > $L/circuit_back.txt 2>&1 ) & B=$!
wait $A; echo "holes ended $?"; tail -3 $L/circuit_holes.txt | cut -c1-1500; wait $B; echo "put back ended $?"; grep -v "^$" $L/circuit_back.txt | tail -16 | cut -c1-420
node $L/drawn_circuit.js > $L/circuit_drawn.txt 2>&1 & C=$!; bash $L/tyre_pics.sh; wait $C; echo "count ended $?"; tail -4 $L/circuit_drawn.txt | cut -c1-500
