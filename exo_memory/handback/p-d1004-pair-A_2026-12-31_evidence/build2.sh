#!/bin/bash
# build.sh <out>: Clean = the fast level, Aggressive = the top level, both with the very feet, line and setting that came round in the game; the rest from my checkout
S=C:/consonance-scratch/a-l420/driver; F=C:/consonance-scratch/d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2/from; id=thunderhead_raceway__no_dogbowls; O=$1; mkdir -p $O
one() { local c=$1 L=$2 lev=$3; shift 3; local T=Z:/consonance/a-d1004/tree_$lev/driver; [ -d $T ] || { mkdir -p $T; cp -r $S/. $T/; }; cp $S/real/*.lua $S/real/*.js $T/real/; cp $L/cars/*/data/t180_feet.lua $T/real/
 node $T/real/build.js $F/ohyeah2389_t180_mach6 $O --name a_d904_${lev}_$c --setup $L/read/setup.ini --file $L/line/t180_profile_$id.csv --file $L/line/t180_up_$id.csv --file $L/line/t180_speeds_$id.csv --file $F/t180_car.txt --file Z:/consonance/a-d1004/$lev/t180_room_$id.csv --character $c --set share=1 --set THROW=1 "$@" 2>&1 | head -1 | cut -c1-160
 for f in $(ls $L/cars/*/data); do cmp -s $L/cars/*/data/$f $O/a_d904_${lev}_$c/data/$f || echo "  $lev: not as in the car that came round: $f"; done; }
mkdir -p Z:/consonance/a-d1004/{fast,m10}; for l in fast m10; do cp Z:/consonance/a-d1004/room_$l.csv Z:/consonance/a-d1004/$l/t180_room_$id.csv; done
one clean Z:/consonance/e-d1003/five/fast2 fast --set FLICK_S=0 --set STOP_NOSE=12
one aggressive Z:/consonance/a-d1004/lev/one/th/m10 m10 --set STOP_NOSE=10
k=a_d904_m10_aggressive; cp -r $O/$k/skins/default $O/$k/skins/dark; cp Z:/consonance/a-d1003/two/blue_body.dds $O/$k/skins/dark/Mach6_Body_Diffuse.dds; (cd $O && sha256sum --binary ./$k/skins/dark/* >> $k.sha)
