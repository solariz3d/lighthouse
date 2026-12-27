#!/bin/bash
# the same six spots out of the older world and the new one, whole but for the plants and what is hit; then how many dots differ
S=C:/consonance-scratch/p-d924-out; Z=Z:/consonance/p-d924/after; export NODE_OPTIONS="-r $S/low.cjs"
set_(){ W=$1; d=$Z/$2; mkdir -p $d/extension; : > $d/models.ini; i=0; for p in $W/*.kn5; do f=$(basename $p); case $f in land_*|hub.kn5|roads.kn5|roadside_*|place_farms.kn5|place_dam.kn5|place_circuit.kn5|place_grandstand.kn5|place_cliffs.kn5|place_solarfarm.kn5|place_town_streets.kn5|place_lines.kn5|fx_water.kn5|fx_air.kn5) ;; *) continue;; esac; ln -f $p $d/$f; printf '[MODEL_%d]\r\nFILE=%s\r\nPOSITION=0,0,0\r\nROTATION=0,0,0\r\n\r\n' $i $f >> $d/models.ini; i=$((i+1)); done; cp $W/extension/*.ini $d/extension/; ln -f $W/models.vao-patch $d/; }
set_ Z:/consonance/p-d920/w1/t180b_world_look old; set_ Z:/consonance/p-d924/w1/t180b_world_look new
one(){ node --max-old-space-size=14000 C:/consonance-scratch/p-d912-out/pic.cjs C:/consonance-scratch/p-d907-out/bb2 $Z/$1 $S/stops-after.json $2 $Z/p$1 2>&1 | tail -1 | cut -c1-120; }
one new dam,dam-out,worst,farms; one old dam,dam-out,worst,farms
