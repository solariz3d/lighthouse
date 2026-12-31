#!/bin/bash
# one car by the one command, from the joined branch:  bash car.sh <short> <track> <layout or ''> <share> [more for track_car.js]
cd /z/consonance/e-d999/whole; A=G:/SteamLibrary/steamapps/common/assettocorsa/content; W=C:/consonance-scratch/e-d994; N=$1 T=$2 Y=$3 P=$4; shift 4
node $W/driver/real/track_car.js $A/tracks/$T "$Y" Z:/consonance/e-d999/whole/$N --tree Z:/consonance/p-d987/builder --can Z:/consonance/a-d997/can/t180_car.txt --car $A/cars/ohyeah2389_t180_mach6 --name e_d999_$N --setup Z:/consonance/a-d992/his_lap_1230.ini --share $P --stab -3 "$@" > $N.build.txt 2>&1
echo "$N exit $? from $(git -C $W log -1 --format=%h) dirty: $(git -C $W status --porcelain | wc -l)" >> $N.build.txt
