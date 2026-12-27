#!/bin/bash
# views.sh <written folder> <out>: near views drawn from the files, each from the files that stand near it, five at once
W=$1; O=$2; S=C:/consonance-scratch/p-d920-out; B=C:/consonance-scratch/p-d907-out/bb2; mkdir -p $O
SIDE="roads roadside_stone roadside_concrete roadside_steel roadside_land"
view(){ st=$1; n=$2; shift 2; d=$O/set-$n; mkdir -p $d/extension; : > $d/models.ini; i=0; for f in "$@" $SIDE; do if [ -f $W/$f.kn5 ]; then ln -f $W/$f.kn5 $d/$f.kn5; printf '[MODEL_%d]\r\nFILE=%s.kn5\r\nPOSITION=0,0,0\r\nROTATION=0,0,0\r\n\r\n' $i $f >> $d/models.ini; i=$((i+1)); else echo "$n: no $f"; fi; done
  cp $W/extension/*.ini $d/extension/; ln -f $W/models.vao-patch $d/models.vao-patch; node --max-old-space-size=6000 C:/consonance-scratch/p-d912-out/pic.cjs $B $d $st $n $O > $O/$n.txt 2>&1; tail -n 1 $O/$n.txt | cut -c1-200; }
view $S/stops_close.json cliffs-mouth land_4 land_5 place_cliffs place_farms & view $S/stops_close.json well land_0 land_1 place_well & view $S/stops_close.json kerbs land_0 land_1 place_circuit &
view C:/consonance-scratch/p-d912-out/stops9.json dam land_5 land_7 place_dam fx_water fx_air fx_wires & view C:/consonance-scratch/p-d912-out/stops9.json ring land_4 land_5 hub ring fx_water fx_air & wait
